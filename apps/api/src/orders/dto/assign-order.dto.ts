import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignOrderDto {
  @ApiProperty({
    format: 'uuid',
    description: 'Id del repartidor, de GET /api/drivers.',
  })
  @IsUUID()
  driverId: string;
}
