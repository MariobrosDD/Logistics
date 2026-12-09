import { UserRole } from '@logistica/shared';
import { applyDecorators, SetMetadata } from '@nestjs/common';
import { ApiErrors } from '../../docs/api-errors.decorator';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: UserRole[]) =>
  applyDecorators(
    SetMetadata(ROLES_KEY, roles),
    ApiErrors([403, `Solo para los roles: ${roles.join(', ')}.`]),
  );
