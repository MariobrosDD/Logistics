import { AuthResponse } from '@logistica/shared';
import { ApiProperty } from '@nestjs/swagger';
import { UserProfileResponse } from './user-profile.response';

export class AuthTokenResponse implements AuthResponse {
  @ApiProperty({
    description: 'JWT para el encabezado Authorization: Bearer.',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…',
  })
  accessToken: string;

  user: UserProfileResponse;
}
