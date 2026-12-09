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
  @Matches(/^\+?[\d\s()-]{6,30}$/, { message: 'El teléfono no es válido' })
  recipientPhone: string;

  @ApiProperty({ description: 'Dónde retira el repartidor.' })
  @ValidateNested()
  @Type(() => PlaceDto)
  pickup: PlaceDto;

  @ApiProperty({
    description: 'Dónde se entrega.',
    example: {
      address: 'Av. Pueyrredón 1200, Recoleta',
      lat: -34.5956,
      lng: -58.4011,
    },
  })
  @ValidateNested()
  @Type(() => PlaceDto)
  dropoff: PlaceDto;

  @ApiPropertyOptional({ example: 'Entregar en portería' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  instructions?: string;
}
