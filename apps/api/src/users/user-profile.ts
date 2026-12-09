import { UserProfile } from '@logistics/shared';
import { User } from './user.entity';

export const toUserProfile = (user: User): UserProfile => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  role: user.role,
  organization: {
    id: user.organization.id,
    name: user.organization.name,
    slug: user.organization.slug,
  },
});
