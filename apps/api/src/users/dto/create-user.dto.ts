import { UserRole, VehicleType } from '@logistica/shared';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';

export class CreateUserDto {
  @Transform(({ value }) => String(value).trim().toLowerCase())
  @IsEmail({}, { message: 'El email no es válido' })
  @MaxLength(160)
  email: string;

  @IsString()
  @Length(8, 72, {
    message: 'La contraseña debe tener entre 8 y 72 caracteres',
  })
  password: string;

  @Transform(({ value }) => String(value).trim())
  @IsString()
  @Length(2, 120)
  fullName: string;

  @IsIn([UserRole.Operator, UserRole.Driver], {
    message: 'El rol debe ser OPERADOR o REPARTIDOR',
  })
  role: UserRole.Operator | UserRole.Driver;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsEnum(VehicleType)
  vehicleType?: VehicleType;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  licensePlate?: string;
}
