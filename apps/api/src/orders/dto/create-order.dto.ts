import { Transform, Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PlaceDto } from './place.dto';

export class CreateOrderDto {
  @Transform(({ value }) => String(value).trim())
  @IsString()
  @Length(2, 120)
  recipientName: string;

  @Transform(({ value }) => String(value).trim())
  @Matches(/^\+?[\d\s()-]{6,30}$/, { message: 'El teléfono no es válido' })
  recipientPhone: string;

  @ValidateNested()
  @Type(() => PlaceDto)
  pickup: PlaceDto;

  @ValidateNested()
  @Type(() => PlaceDto)
  dropoff: PlaceDto;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  instructions?: string;
}
