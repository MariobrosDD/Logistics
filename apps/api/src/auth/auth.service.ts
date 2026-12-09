import { AuthResponse, UserProfile, UserRole } from '@logistica/shared';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { Organization } from '../organizations/organization.entity';
import { toSlug } from '../organizations/slug';
import { verifyPassword } from '../users/password';
import { toUserProfile } from '../users/user-profile';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './jwt-payload';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly dataSource: DataSource,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const userId = await this.dataSource.transaction(async (manager) => {
      const organizations = manager.getRepository(Organization);
      const organization = await organizations.save(
        organizations.create({
          name: dto.organizationName,
          slug: toSlug(dto.organizationName),
        }),
      );
      const user = await this.usersService.create(manager, {
        organizationId: organization.id,
        email: dto.email,
        password: dto.password,
        fullName: dto.fullName,
        role: UserRole.Admin,
      });
      return user.id;
    });
    return this.issue(await this.usersService.getProfile(userId));
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    const passwordMatches = await verifyPassword(
      dto.password,
      user?.passwordHash,
    );
    if (!user || !user.isActive || !passwordMatches) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }
    return this.issue(toUserProfile(user));
  }

  private async issue(user: UserProfile): Promise<AuthResponse> {
    const payload: JwtPayload = {
      sub: user.id,
      org: user.organization.id,
      role: user.role,
    };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      user,
    };
  }
}
