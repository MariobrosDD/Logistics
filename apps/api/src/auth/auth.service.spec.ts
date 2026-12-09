import { UserRole } from '@logistics/shared';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { hashPassword } from '../users/password';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

const organization = {
  id: 'org-1',
  name: 'South Deliveries',
  slug: 'envios-sur-abc123',
};

const buildUser = async (overrides: Partial<User> = {}): Promise<User> =>
  Object.assign(new User(), {
    id: 'user-1',
    organizationId: organization.id,
    organization,
    email: 'ana@envios.test',
    fullName: 'Ana Pérez',
    role: UserRole.Admin,
    isActive: true,
    passwordHash: await hashPassword('secreto-seguro'),
    ...overrides,
  });

describe('AuthService', () => {
  let usersService: jest.Mocked<
    Pick<UsersService, 'findByEmailWithPassword' | 'getProfile' | 'create'>
  >;
  let jwtService: JwtService;
  let service: AuthService;

  beforeEach(() => {
    usersService = {
      findByEmailWithPassword: jest.fn(),
      getProfile: jest.fn(),
      create: jest.fn(),
    };
    jwtService = new JwtService({ secret: 'test-secret' });
    service = new AuthService(
      usersService as unknown as UsersService,
      jwtService,
      {} as DataSource,
    );
  });

  it('issues a token with user, organization and role', async () => {
    usersService.findByEmailWithPassword.mockResolvedValue(await buildUser());

    const result = await service.login({
      email: 'ana@envios.test',
      password: 'secreto-seguro',
    });

    const payload = await jwtService.verifyAsync(result.accessToken);
    expect(payload).toMatchObject({
      sub: 'user-1',
      org: 'org-1',
      role: UserRole.Admin,
    });
    expect(result.user.organization.slug).toBe(organization.slug);
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('rejects a wrong password', async () => {
    usersService.findByEmailWithPassword.mockResolvedValue(await buildUser());

    await expect(
      service.login({ email: 'ana@envios.test', password: 'otra-clave' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects an unknown email with the same message', async () => {
    usersService.findByEmailWithPassword.mockResolvedValue(null);

    await expect(
      service.login({ email: 'nadie@envios.test', password: 'secreto-seguro' }),
    ).rejects.toThrow('Incorrect email or password');
  });

  it('rejects a deactivated user', async () => {
    usersService.findByEmailWithPassword.mockResolvedValue(
      await buildUser({ isActive: false }),
    );

    await expect(
      service.login({ email: 'ana@envios.test', password: 'secreto-seguro' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
