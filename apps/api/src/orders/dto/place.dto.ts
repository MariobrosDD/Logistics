import { Transform } from 'class-transformer';
import { IsNumber, IsString, Length, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LocationDto {
  @ApiProperty({ example: -34.6037 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  @ApiProperty({ example: -58.3816 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng: number;
}

export class PlaceDto extends LocationDto {
  @ApiProperty({ example: 'Av. Corrientes 1500' })
  @Transform(({ value }) => String(value).trim())
  @IsString()
  @Length(3, 255)
  address: string;
}
