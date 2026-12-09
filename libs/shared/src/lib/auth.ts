import { UserRole } from './user-role';

export interface AuthUser {
  id: string;
  organizationId: string;
  role: UserRole;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  organization: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface AuthResponse {
  accessToken: string;
  user: UserProfile;
}
