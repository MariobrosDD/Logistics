import { UserProfile, UserRole } from '@logistica/shared';
import { ApiProperty } from '@nestjs/swagger';

export class OrganizationSummaryResponse {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Logística Demo' })
  name: string;

  @ApiProperty({ example: 'logistica-demo' })
  slug: string;
}

export class UserProfileResponse implements UserProfile {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'operador@demo.test' })
  email: string;

  @ApiProperty({ example: 'Oscar Operador' })
  fullName: string;

  @ApiProperty({
    enum: UserRole,
    enumName: 'UserRole',
    example: UserRole.Operator,
  })
  role: UserRole;

  organization: OrganizationSummaryResponse;
}
