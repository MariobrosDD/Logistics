import { UserRole } from '@logistica/shared';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard } from './jwt-auth.guard';

const contextWith = (
  request: Record<string, unknown>,
  isPublic = false,
): ExecutionContext => {
  const handler = () => undefined;
  if (isPublic) {
    Reflect.defineMetadata('isPublic', true, handler);
  }
  return {
    getHandler: () => handler,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
};

describe('JwtAuthGuard', () => {
  const jwtService = new JwtService({ secret: 'test-secret' });
  const guard = new JwtAuthGuard(jwtService, new Reflector());

  it('deja pasar rutas públicas sin token', async () => {
    await expect(
      guard.canActivate(contextWith({ headers: {} }, true)),
    ).resolves.toBe(true);
  });

  it('rechaza peticiones sin token', async () => {
    await expect(
      guard.canActivate(contextWith({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rechaza un token firmado con otro secreto', async () => {
    const forged = await new JwtService({ secret: 'otro' }).signAsync({
      sub: 'x',
    });

    await expect(
      guard.canActivate(
        contextWith({ headers: { authorization: `Bearer ${forged}` } }),
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('carga el usuario autenticado en la petición', async () => {
    const token = await jwtService.signAsync({
      sub: 'user-1',
      org: 'org-1',
      role: UserRole.Operator,
    });
    const request: Record<string, unknown> = {
      headers: { authorization: `Bearer ${token}` },
    };

    await expect(guard.canActivate(contextWith(request))).resolves.toBe(true);
    expect(request.user).toEqual({
      id: 'user-1',
      organizationId: 'org-1',
      role: UserRole.Operator,
    });
  });
});
