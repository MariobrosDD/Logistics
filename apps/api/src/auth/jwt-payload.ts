import { UserRole } from '@logistics/shared';

export interface JwtPayload {
  sub: string;
  org: string;
  role: UserRole;
}
