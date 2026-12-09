import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'operador@demo.test' })
  @Transform(({ value }) => String(value).trim().toLowerCase())
  @IsEmail({}, { message: 'El email no es válido' })
  @MaxLength(160)
  email: string;

  @ApiProperty({ example: 'demo-operador-123' })
  @IsString()
  @MaxLength(72)
  password: string;
}
