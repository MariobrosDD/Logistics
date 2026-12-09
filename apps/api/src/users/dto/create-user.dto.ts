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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'marta@demo.test' })
  @Transform(({ value }) => String(value).trim().toLowerCase())
  @IsEmail({}, { message: 'El email no es válido' })
  @MaxLength(160)
  email: string;

  @ApiProperty({ example: 'clave-inicial-123' })
  @IsString()
  @Length(8, 72, {
    message: 'La contraseña debe tener entre 8 y 72 caracteres',
  })
  password: string;

  @ApiProperty({ example: 'Marta Díaz' })
  @Transform(({ value }) => String(value).trim())
  @IsString()
  @Length(2, 120)
  fullName: string;

  @ApiProperty({
    enum: [UserRole.Operator, UserRole.Driver],
    example: UserRole.Driver,
  })
  @IsIn([UserRole.Operator, UserRole.Driver], {
    message: 'El rol debe ser OPERADOR o REPARTIDOR',
  })
  role: UserRole.Operator | UserRole.Driver;

  @ApiPropertyOptional({ example: '+54 11 5555-0123' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional({
    enum: VehicleType,
    enumName: 'VehicleType',
    description: 'Solo para repartidores.',
  })
  @IsOptional()
  @IsEnum(VehicleType)
  vehicleType?: VehicleType;

  @ApiPropertyOptional({
    example: 'AC456BD',
    description: 'Solo para repartidores.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  licensePlate?: string;
}
