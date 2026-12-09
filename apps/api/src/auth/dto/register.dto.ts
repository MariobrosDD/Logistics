import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'South Deliveries' })
  @Transform(({ value }) => String(value).trim())
  @IsString()
  @Length(2, 120)
  organizationName: string;

  @ApiProperty({ example: 'Ana Gómez' })
  @Transform(({ value }) => String(value).trim())
  @IsString()
  @Length(2, 120)
  fullName: string;

  @ApiProperty({ example: 'ana@southdeliveries.test' })
  @Transform(({ value }) => String(value).trim().toLowerCase())
  @IsEmail({}, { message: 'The email is not valid' })
  @MaxLength(160)
  email: string;

  @ApiProperty({ example: 'a-strong-password' })
  @IsString()
  @Length(8, 72, {
    message: 'The password must be between 8 and 72 characters',
  })
  password: string;
}
