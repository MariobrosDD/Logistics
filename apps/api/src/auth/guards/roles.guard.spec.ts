import { AuthUser, UserRole } from '@logistica/shared';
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

  it('permite rutas sin roles definidos', () => {
    expect(guard.canActivate(contextFor(undefined, operator))).toBe(true);
  });

  it('permite un rol incluido', () => {
    expect(
      guard.canActivate(
        contextFor([UserRole.Admin, UserRole.Operator], operator),
      ),
    ).toBe(true);
  });

  it('bloquea un rol no incluido', () => {
    expect(() =>
      guard.canActivate(contextFor([UserRole.Admin], operator)),
    ).toThrow(ForbiddenException);
  });
});
