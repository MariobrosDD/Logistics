import {
  AuthUser,
  OrderDetail,
  OrderView,
  Page,
  UserRole,
} from '@logistics/shared';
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
  ApiParam({ name: 'id', format: 'uuid', description: 'Order id.' });

@ApiTags('Orders')
@Authenticated()
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.Admin, UserRole.Operator)
  @ApiOperation({
    summary: 'Create an order',
    description:
      'The order starts in the CREATED state, with an ORD-… code and a public tracking token.',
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
    summary: 'List orders',
    description:
      'Paginated, newest first. A driver only sees the orders assigned to them.',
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
  @ApiOperation({ summary: 'Get an order with its history' })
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
    summary: 'Assign or reassign a driver',
    description:
      'Only while the order is CREATED or ASSIGNED. The driver must belong to the same organization and be active.',
  })
  @ApiOkResponse({ type: OrderDetailResponse })
  @ApiErrors(
    400,
    [404, 'The order or the driver does not exist in your organization.'],
    [409, 'The order no longer allows driver changes.'],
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
    summary: 'Change the status',
    description: [
      'Normal path: CREATED → ASSIGNED → PICKED_UP → ON_THE_WAY → DELIVERED.',
      '',
      'From PICKED_UP or ON_THE_WAY it can be marked FAILED, and it can be CANCELLED at any time before it ends.',
      'DELIVERED, FAILED and CANCELLED are final.',
      '',
      'A driver can only move their own orders and cannot cancel them.',
    ].join('\n'),
  })
  @ApiOkResponse({ type: OrderDetailResponse })
  @ApiErrors(400, 404, [
    409,
    'The current order status or your role does not allow that change. The message lists the allowed target states.',
  ])
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
  ): Promise<OrderDetail> {
    return this.ordersService.updateStatus(user, id, dto);
  }
}
