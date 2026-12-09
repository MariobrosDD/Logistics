import { Transform } from 'class-transformer';
import { IsNumber, IsString, Length, Max, Min } from 'class-validator';

export class LocationDto {
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  lng: number;
}

export class PlaceDto extends LocationDto {
  @Transform(({ value }) => String(value).trim())
  @IsString()
  @Length(3, 255)
  address: string;
}
