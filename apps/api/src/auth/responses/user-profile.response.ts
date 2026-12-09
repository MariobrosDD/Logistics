import { UserProfile, UserRole } from '@logistics/shared';
import { ApiProperty } from '@nestjs/swagger';

export class OrganizationSummaryResponse {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Demo Logistics' })
  name: string;

  @ApiProperty({ example: 'demo-logistics' })
  slug: string;
}

export class UserProfileResponse implements UserProfile {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'operator@demo.test' })
  email: string;

  @ApiProperty({ example: 'Oscar Operator' })
  fullName: string;

  @ApiProperty({
    enum: UserRole,
    enumName: 'UserRole',
    example: UserRole.Operator,
  })
  role: UserRole;

  organization: OrganizationSummaryResponse;
}
