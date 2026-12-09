import {
  allowedTargetsFor,
  AuthUser,
  canAssign,
  OrderDetail,
  OrderStatus,
  OrderView,
  Page,
  TrackingView,
  UserRole,
} from '@logistica/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { toPoint } from '../common/geo';
import { isUniqueViolation } from '../common/unique-violation';
import { Driver } from '../drivers/driver.entity';
import { DriversService } from '../drivers/drivers.service';
import { AssignOrderDto } from './dto/assign-order.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { ListOrdersQuery } from './dto/list-orders.query';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { generateOrderCode, generateTrackingToken } from './order-codes';
import { OrderEvent } from './order-event.entity';
import { toOrderDetail, toOrderView, toTrackingView } from './order-view';
import { Order } from './order.entity';

const ORDER_NOT_FOUND = 'Pedido no encontrado';
const CODE_ATTEMPTS = 3;

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly orders: Repository<Order>,
    private readonly driversService: DriversService,
    private readonly dataSource: DataSource,
  ) {}

  async create(user: AuthUser, dto: CreateOrderDto): Promise<OrderDetail> {
    for (let attempt = 1; ; attempt++) {
      try {
        const orderId = await this.dataSource.transaction(async (manager) => {
          const order = await manager.getRepository(Order).save(
            manager.getRepository(Order).create({
              organizationId: user.organizationId,
              code: generateOrderCode(),
              trackingToken: generateTrackingToken(),
              recipientName: dto.recipientName,
              recipientPhone: dto.recipientPhone,
              pickupAddress: dto.pickup.address,
              pickupLocation: toPoint(dto.pickup),
              dropoffAddress: dto.dropoff.address,
              dropoffLocation: toPoint(dto.dropoff),
              instructions: dto.instructions?.trim() || null,
            }),
          );
          await this.recordEvent(manager, order, user.id);
          return order.id;
        });
        return this.findOne(user, orderId);
      } catch (error) {
        if (!isUniqueViolation(error) || attempt >= CODE_ATTEMPTS) {
          throw error;
        }
      }
    }
  }

  async list(user: AuthUser, query: ListOrdersQuery): Promise<Page<OrderView>> {
    const qb = this.orders
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.driver', 'driver')
      .leftJoinAndSelect('driver.user', 'driverUser')
      .where('order.organizationId = :organizationId', {
        organizationId: user.organizationId,
      })
      .orderBy('order.createdAt', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit);

    if (user.role === UserRole.Driver) {
      const driver = await this.driversService.findForUser(user.id);
      qb.andWhere('order.driverId = :driverId', { driverId: driver.id });
    }
    if (query.status) {
      qb.andWhere('order.status = :status', { status: query.status });
    }

    const [orders, total] = await qb.getManyAndCount();
    return {
      items: orders.map(toOrderView),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async findOne(user: AuthUser, id: string): Promise<OrderDetail> {
    const order = await this.orders.findOne({
      where: { id, organizationId: user.organizationId },
      relations: {
        driver: { user: true },
        events: { createdBy: true },
      },
    });
    if (!order || !(await this.isVisibleTo(user, order))) {
      throw new NotFoundException(ORDER_NOT_FOUND);
    }
    return toOrderDetail(order);
  }

  async assign(
    user: AuthUser,
    id: string,
    dto: AssignOrderDto,
  ): Promise<OrderDetail> {
    await this.dataSource.transaction(async (manager) => {
      const order = await this.lockOrder(manager, user, id);
      if (!canAssign(order.status)) {
        throw new ConflictException(
          `No se puede asignar un pedido en estado ${order.status}`,
        );
      }
      if (order.driverId === dto.driverId) {
        return;
      }

      const driver = await manager.getRepository(Driver).findOne({
        where: {
          id: dto.driverId,
          organizationId: user.organizationId,
          user: { isActive: true },
        },
        relations: { user: true },
      });
      if (!driver) {
        throw new BadRequestException(
          'El repartidor no existe en tu organización',
        );
      }

      order.driverId = driver.id;
      order.status = OrderStatus.Assigned;
      order.assignedAt = new Date();
      await manager.getRepository(Order).save(order);
      await this.recordEvent(manager, order, user.id);
    });
    return this.findOne(user, id);
  }

  async updateStatus(
    user: AuthUser,
    id: string,
    dto: UpdateOrderStatusDto,
  ): Promise<OrderDetail> {
    await this.dataSource.transaction(async (manager) => {
      const order = await this.lockOrder(manager, user, id);
      if (!(await this.isVisibleTo(user, order))) {
        throw new NotFoundException(ORDER_NOT_FOUND);
      }

      const allowed = allowedTargetsFor(user.role, order.status);
      if (!allowed.includes(dto.status)) {
        throw new ConflictException(
          allowed.length
            ? `Desde ${order.status} solo se puede pasar a: ${allowed.join(', ')}`
            : `El pedido está en estado final ${order.status}`,
        );
      }

      order.status = dto.status;
      if (dto.status === OrderStatus.Delivered) {
        order.deliveredAt = new Date();
      }
      await manager.getRepository(Order).save(order);
      await this.recordEvent(manager, order, user.id, dto.location);
    });
    return this.findOne(user, id);
  }

  async track(token: string): Promise<TrackingView> {
    const order = await this.orders.findOne({
      where: { trackingToken: token },
      relations: { driver: { user: true }, events: true },
    });
    if (!order) {
      throw new NotFoundException(ORDER_NOT_FOUND);
    }
    return toTrackingView(order);
  }

  private async lockOrder(
    manager: EntityManager,
    user: AuthUser,
    id: string,
  ): Promise<Order> {
    const order = await manager.getRepository(Order).findOne({
      where: { id, organizationId: user.organizationId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!order) {
      throw new NotFoundException(ORDER_NOT_FOUND);
    }
    return order;
  }

  private async isVisibleTo(user: AuthUser, order: Order): Promise<boolean> {
    if (user.role !== UserRole.Driver) {
      return true;
    }
    const driver = await this.driversService.findForUser(user.id);
    return order.driverId === driver.id;
  }

  private recordEvent(
    manager: EntityManager,
    order: Order,
    userId: string,
    location?: { lat: number; lng: number },
  ): Promise<OrderEvent> {
    const events = manager.getRepository(OrderEvent);
    return events.save(
      events.create({
        orderId: order.id,
        status: order.status,
        location: location ? toPoint(location) : null,
        createdById: userId,
      }),
    );
  }
}
