import { OrderStatus, TrackingView, VehicleType } from '@logistica/shared';
import { ApiProperty } from '@nestjs/swagger';
import { GeoPointResponse } from '../../common/responses/geo-point.response';

export class TrackingDriverResponse {
  @ApiProperty({ example: 'Luis' })
  firstName: string;

  @ApiProperty({ enum: VehicleType, enumName: 'VehicleType' })
  vehicleType: VehicleType;

  @ApiProperty({
    description: 'Solo se informa mientras el pedido está en curso.',
  })
  location: GeoPointResponse | null;
}

export class TrackingEventResponse {
  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status: OrderStatus;

  @ApiProperty({ format: 'date-time' })
  at: string;
}

export class TrackingResponse implements TrackingView {
  @ApiProperty({ example: 'PED-6HKL2KCN' })
  code: string;

  @ApiProperty({ enum: OrderStatus, enumName: 'OrderStatus' })
  status: OrderStatus;

  @ApiProperty({ example: 'Av. Pueyrredón 1200, Recoleta' })
  dropoffAddress: string;

  dropoffLocation: GeoPointResponse;

  driver: TrackingDriverResponse | null;

  @ApiProperty({ type: [TrackingEventResponse] })
  history: TrackingEventResponse[];

  @ApiProperty({ format: 'date-time' })
  createdAt: string;

  @ApiProperty({ format: 'date-time' })
  deliveredAt: string | null;
}
