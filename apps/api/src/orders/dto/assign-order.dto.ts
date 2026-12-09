import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignOrderDto {
  @ApiProperty({
    format: 'uuid',
    description: 'Driver id, from GET /api/drivers.',
  })
  @IsUUID()
  driverId: string;
}
