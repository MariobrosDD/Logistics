import { AuthUser, UserRole } from '@logistics/shared';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

const contextFor = (
  roles: UserRole[] | undefined,
  user?: AuthUser,
): ExecutionContext => {
  const handler = () => undefined;
  if (roles) {
    Reflect.defineMetadata('roles', roles, handler);
  }
  return {
    getHandler: () => handler,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
};

const operator: AuthUser = {
  id: 'u1',
  organizationId: 'o1',
  role: UserRole.Operator,
};

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  it('allows routes without roles', () => {
    expect(guard.canActivate(contextFor(undefined, operator))).toBe(true);
  });

  it('allows an included role', () => {
    expect(
      guard.canActivate(
        contextFor([UserRole.Admin, UserRole.Operator], operator),
      ),
    ).toBe(true);
  });

  it('blocks a role that is not included', () => {
    expect(() =>
      guard.canActivate(contextFor([UserRole.Admin], operator)),
    ).toThrow(ForbiddenException);
  });
});
