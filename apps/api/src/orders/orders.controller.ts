import {
  AuthUser,
  OrderDetail,
  OrderView,
  Page,
  UserRole,
} from '@logistica/shared';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Authenticated } from '../auth/decorators/authenticated.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiErrors } from '../docs/api-errors.decorator';
import { AssignOrderDto } from './dto/assign-order.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { ListOrdersQuery } from './dto/list-orders.query';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrdersService } from './orders.service';
import {
  OrderDetailResponse,
  OrderPageResponse,
} from './responses/order.response';

const OrderId = () =>
  ApiParam({ name: 'id', format: 'uuid', description: 'Id del pedido.' });

@ApiTags('Pedidos')
@Authenticated()
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.Admin, UserRole.Operator)
  @ApiOperation({
    summary: 'Crear un pedido',
    description:
      'El pedido nace en estado CREADO, con un código PED-… y un token de seguimiento público.',
  })
  @ApiCreatedResponse({ type: OrderDetailResponse })
  @ApiErrors(400)
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateOrderDto,
  ): Promise<OrderDetail> {
    return this.ordersService.create(user, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar pedidos',
    description:
      'Paginado y del más reciente al más antiguo. Un repartidor solo ve los pedidos asignados a él.',
  })
  @ApiOkResponse({ type: OrderPageResponse })
  @ApiErrors(400)
  list(
    @CurrentUser() user: AuthUser,
    @Query() query: ListOrdersQuery,
  ): Promise<Page<OrderView>> {
    return this.ordersService.list(user, query);
  }

  @Get(':id')
  @OrderId()
  @ApiOperation({ summary: 'Ver un pedido con su historial' })
  @ApiOkResponse({ type: OrderDetailResponse })
  @ApiErrors(400, 404)
  findOne(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<OrderDetail> {
    return this.ordersService.findOne(user, id);
  }

  @Post(':id/assign')
  @HttpCode(200)
  @Roles(UserRole.Admin, UserRole.Operator)
  @OrderId()
  @ApiOperation({
    summary: 'Asignar o reasignar repartidor',
    description:
      'Solo mientras el pedido está CREADO o ASIGNADO. El repartidor tiene que ser de la misma organización y estar activo.',
  })
  @ApiOkResponse({ type: OrderDetailResponse })
  @ApiErrors(
    400,
    [404, 'El pedido o el repartidor no existen en tu organización.'],
    [409, 'El pedido ya no admite cambios de repartidor.'],
  )
  assign(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignOrderDto,
  ): Promise<OrderDetail> {
    return this.ordersService.assign(user, id, dto);
  }

  @Patch(':id/status')
  @OrderId()
  @ApiOperation({
    summary: 'Cambiar el estado',
    description: [
      'Recorrido normal: CREADO → ASIGNADO → RETIRADO → EN_CAMINO → ENTREGADO.',
      '',
      'Desde RETIRADO o EN_CAMINO se puede marcar FALLIDO, y se puede CANCELAR en cualquier momento antes de terminar.',
      'ENTREGADO, FALLIDO y CANCELADO son finales.',
      '',
      'Un repartidor solo puede mover sus propios pedidos y no puede cancelarlos.',
    ].join('\n'),
  })
  @ApiOkResponse({ type: OrderDetailResponse })
  @ApiErrors(400, 404, [
    409,
    'El estado actual del pedido o tu rol no permiten ese cambio. El mensaje indica a qué estados se puede pasar.',
  ])
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
  ): Promise<OrderDetail> {
    return this.ordersService.updateStatus(user, id, dto);
  }
}
