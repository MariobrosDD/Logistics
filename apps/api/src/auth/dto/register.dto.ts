import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'Envíos del Sur' })
  @Transform(({ value }) => String(value).trim())
  @IsString()
  @Length(2, 120)
  organizationName: string;

  @ApiProperty({ example: 'Ana Gómez' })
  @Transform(({ value }) => String(value).trim())
  @IsString()
  @Length(2, 120)
  fullName: string;

  @ApiProperty({ example: 'ana@enviosdelsur.test' })
  @Transform(({ value }) => String(value).trim().toLowerCase())
  @IsEmail({}, { message: 'El email no es válido' })
  @MaxLength(160)
  email: string;

  @ApiProperty({ example: 'una-clave-segura' })
  @IsString()
  @Length(8, 72, {
    message: 'La contraseña debe tener entre 8 y 72 caracteres',
  })
  password: string;
}
