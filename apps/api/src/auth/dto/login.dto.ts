import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'operator@demo.test' })
  @Transform(({ value }) => String(value).trim().toLowerCase())
  @IsEmail({}, { message: 'The email is not valid' })
  @MaxLength(160)
  email: string;

  @ApiProperty({ example: 'demo-operator-123' })
  @IsString()
  @MaxLength(72)
  password: string;
}
