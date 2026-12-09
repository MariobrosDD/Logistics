import {
  OrderDetail,
  OrderEventView,
  OrderStatus,
  OrderView,
  Page,
  Place,
} from '@logistics/shared';
import { ApiProperty } from '@nestjs/swagger';
import { GeoPointResponse } from '../../common/responses/geo-point.response';
import { DriverSummaryResponse } from '../../drivers/responses/driver.response';

export class PlaceResponse implements Place {
  @ApiProperty({ example: 'Av. Corrientes 1500' })
  address: string;

  location: GeoPointResponse;
}

export class EventAuthorResponse {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Oscar Operator' })
  fullName: string;
}

export class OrderEventResponse implements OrderEventView {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status: OrderStatus;

  @ApiProperty({ description: 'Where the driver was, if reported.' })
  location: GeoPointResponse | null;

  createdBy: EventAuthorResponse | null;

  @ApiProperty({ format: 'date-time' })
  createdAt: string;
}

export class OrderResponse implements OrderView {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'ORD-6HKL2KCN' })
  code: string;

  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status: OrderStatus;

  @ApiProperty({ example: 'Valentina Ríos' })
  recipientName: string;

  @ApiProperty({ example: '+54 11 5555-0199' })
  recipientPhone: string;

  pickup: PlaceResponse;

  dropoff: PlaceResponse;

  @ApiProperty({ example: 'Leave with the doorman' })
  instructions: string | null;

  driver: DriverSummaryResponse | null;

  @ApiProperty({
    description: 'Token for the public tracking link.',
    example: 'q3Jx0Zr7c1mWbN2yPq8LkT4vA9sDfGh1',
  })
  trackingToken: string;

  @ApiProperty({ format: 'date-time' })
  createdAt: string;

  @ApiProperty({ format: 'date-time' })
  assignedAt: string | null;

  @ApiProperty({ format: 'date-time' })
  deliveredAt: string | null;
}

export class OrderDetailResponse extends OrderResponse implements OrderDetail {
  @ApiProperty({
    type: [OrderEventResponse],
    description: 'Change history, oldest first.',
  })
  events: OrderEventResponse[];
}

export class OrderPageResponse implements Page<OrderView> {
  @ApiProperty({ type: [OrderResponse] })
  items: OrderResponse[];

  @ApiProperty({ example: 42 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}
