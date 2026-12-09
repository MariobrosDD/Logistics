import { Transform, Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PlaceDto } from './place.dto';

export class CreateOrderDto {
  @ApiProperty({ example: 'Valentina Ríos' })
  @Transform(({ value }) => String(value).trim())
  @IsString()
  @Length(2, 120)
  recipientName: string;

  @ApiProperty({ example: '+54 11 5555-0199' })
  @Transform(({ value }) => String(value).trim())
  @Matches(/^\+?[\d\s()-]{6,30}$/, { message: 'The phone number is not valid' })
  recipientPhone: string;

  @ApiProperty({ description: 'Where the driver picks up.' })
  @ValidateNested()
  @Type(() => PlaceDto)
  pickup: PlaceDto;

  @ApiProperty({
    description: 'Where it is delivered.',
    example: {
      address: 'Av. Pueyrredón 1200, Recoleta',
      lat: -34.5956,
      lng: -58.4011,
    },
  })
  @ValidateNested()
  @Type(() => PlaceDto)
  dropoff: PlaceDto;

  @ApiPropertyOptional({ example: 'Leave with the doorman' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  instructions?: string;
}
