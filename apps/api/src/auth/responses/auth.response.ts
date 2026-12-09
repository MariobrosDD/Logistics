import { AuthResponse } from '@logistics/shared';
import { ApiProperty } from '@nestjs/swagger';
import { UserProfileResponse } from './user-profile.response';

export class AuthTokenResponse implements AuthResponse {
  @ApiProperty({
    description: 'JWT for the Authorization: Bearer header.',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…',
  })
  accessToken: string;

  user: UserProfileResponse;
}
