import {
  DriverStatus,
  DriverSummary,
  DriverView,
  VehicleType,
} from '@logistics/shared';
import { ApiProperty } from '@nestjs/swagger';
import { GeoPointResponse } from '../../common/responses/geo-point.response';

export class DriverSummaryResponse implements DriverSummary {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Luis Romero' })
  fullName: string;

  @ApiProperty({ example: '+54 11 5555-0102' })
  phone: string | null;

  @ApiProperty({ enum: VehicleType, enumName: 'VehicleType' })
  vehicleType: VehicleType;
}

export class DriverResponse
  extends DriverSummaryResponse
  implements DriverView
{
  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({ example: 'luis@demo.test' })
  email: string;

  @ApiProperty({ example: 'AB123CD' })
  licensePlate: string | null;

  @ApiProperty({ enum: DriverStatus, enumName: 'DriverStatus' })
  status: DriverStatus;

  @ApiProperty({
    description: 'Last position reported by the driver app.',
  })
  lastLocation: GeoPointResponse | null;

  @ApiProperty({ format: 'date-time' })
  lastSeenAt: string | null;

  @ApiProperty({
    description: 'Assigned orders that are not finished yet.',
    example: 2,
  })
  activeOrders: number;
}
