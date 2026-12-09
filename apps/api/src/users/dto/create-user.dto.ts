import { UserRole, VehicleType } from '@logistics/shared';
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
  @IsEmail({}, { message: 'The email is not valid' })
  @MaxLength(160)
  email: string;

  @ApiProperty({ example: 'initial-password-123' })
  @IsString()
  @Length(8, 72, {
    message: 'The password must be between 8 and 72 characters',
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
    message: 'The role must be OPERATOR or DRIVER',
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
    description: 'Drivers only.',
  })
  @IsOptional()
  @IsEnum(VehicleType)
  vehicleType?: VehicleType;

  @ApiPropertyOptional({
    example: 'AC456BD',
    description: 'Drivers only.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  licensePlate?: string;
}
