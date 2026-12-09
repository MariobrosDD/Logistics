import { UserProfile, UserRole } from '@logistics/shared';
import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { isUniqueViolation } from '../common/unique-violation';
import { Driver } from '../drivers/driver.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { hashPassword } from './password';
import { User } from './user.entity';
import { toUserProfile } from './user-profile';

const EMAIL_TAKEN = 'A user with that email already exists';

export interface NewUser {
  organizationId: string;
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  async createInOrganization(
    organizationId: string,
    dto: CreateUserDto,
  ): Promise<UserProfile> {
    const userId = await this.dataSource.transaction(async (manager) => {
      const user = await this.create(manager, { ...dto, organizationId });
      if (dto.role === UserRole.Driver) {
        await manager.getRepository(Driver).save(
          manager.getRepository(Driver).create({
            organizationId,
            userId: user.id,
            phone: dto.phone ?? null,
            vehicleType: dto.vehicleType,
            licensePlate: dto.licensePlate ?? null,
          }),
        );
      }
      return user.id;
    });
    return this.getProfile(userId);
  }

  async create(manager: EntityManager, data: NewUser): Promise<User> {
    const repository = manager.getRepository(User);
    const email = data.email.trim().toLowerCase();
    if (await repository.existsBy({ email })) {
      throw new ConflictException(EMAIL_TAKEN);
    }
    try {
      return await repository.save(
        repository.create({
          organizationId: data.organizationId,
          email,
          passwordHash: await hashPassword(data.password),
          fullName: data.fullName,
          role: data.role,
        }),
      );
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(EMAIL_TAKEN);
      }
      throw error;
    }
  }

  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .leftJoinAndSelect('user.organization', 'organization')
      .where('user.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
  }

  async getProfile(id: string): Promise<UserProfile> {
    const user = await this.users.findOneOrFail({
      where: { id },
      relations: { organization: true },
    });
    return toUserProfile(user);
  }

  async listByOrganization(organizationId: string): Promise<UserProfile[]> {
    const users = await this.users.find({
      where: { organizationId },
      relations: { organization: true },
      order: { createdAt: 'ASC' },
    });
    return users.map(toUserProfile);
  }
}
