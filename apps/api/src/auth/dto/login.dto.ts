import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @Transform(({ value }) => String(value).trim().toLowerCase())
  @IsEmail({}, { message: 'El email no es válido' })
  @MaxLength(160)
  email: string;

  @IsString()
  @MaxLength(72)
  password: string;
}
