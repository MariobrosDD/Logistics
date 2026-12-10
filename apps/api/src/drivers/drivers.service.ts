import { ACTIVE_ORDER_STATUSES, DriverView, GeoPoint } from '@logistics/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { toPoint } from '../common/geo';
import { Order } from '../orders/order.entity';
import { Driver } from './driver.entity';
import { toDriverView } from './driver-view';

const NO_DRIVER_PROFILE = 'There is no driver profile for this user';

@Injectable()
export class DriversService {
  constructor(
    @InjectRepository(Driver) private readonly drivers: Repository<Driver>,
    @InjectRepository(Order) private readonly orders: Repository<Order>,
  ) {}

  async list(organizationId: string): Promise<DriverView[]> {
    const drivers = await this.drivers.find({
      where: { organizationId, user: { isActive: true } },
      relations: { user: true },
      order: { user: { fullName: 'ASC' } },
    });
    const counts = await this.activeOrderCounts(drivers.map((d) => d.id));
    return drivers.map((driver) =>
      toDriverView(driver, counts.get(driver.id) ?? 0),
    );
  }

  async findForUser(userId: string): Promise<Driver> {
    const driver = await this.drivers.findOne({
      where: { userId },
      relations: { user: true },
    });
    if (!driver) {
      throw new NotFoundException(NO_DRIVER_PROFILE);
    }
    return driver;
  }

  async updateLocation(userId: string, location: GeoPoint): Promise<void> {
    const { affected } = await this.drivers.update(
      { userId },
      { lastLocation: toPoint(location), lastSeenAt: new Date() },
    );
    if (!affected) {
      throw new NotFoundException(NO_DRIVER_PROFILE);
    }
  }

  private async activeOrderCounts(
    driverIds: string[],
  ): Promise<Map<string, number>> {
    if (driverIds.length === 0) {
      return new Map();
    }
    const rows = await this.orders
      .createQueryBuilder('order')
      .select('order.driverId', 'driverId')
      .addSelect('COUNT(*)::int', 'count')
      .where({ driverId: In(driverIds), status: In(ACTIVE_ORDER_STATUSES) })
      .groupBy('order.driverId')
      .getRawMany<{ driverId: string; count: number }>();
    return new Map(rows.map((row) => [row.driverId, row.count]));
  }
}
