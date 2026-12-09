import { UserRole } from '@logistica/shared';

export interface JwtPayload {
  sub: string;
  org: string;
  role: UserRole;
}
