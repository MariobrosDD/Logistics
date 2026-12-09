import { GeoPoint } from '@logistics/shared';
import { ApiProperty } from '@nestjs/swagger';

export class GeoPointResponse implements GeoPoint {
  @ApiProperty({ example: -34.6037 })
  lat: number;

  @ApiProperty({ example: -58.3816 })
  lng: number;
}
