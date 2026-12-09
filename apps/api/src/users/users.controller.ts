import { AuthUser, UserProfile, UserRole } from '@logistica/shared';
import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(UserRole.Admin, UserRole.Operator)
  list(@CurrentUser() user: AuthUser): Promise<UserProfile[]> {
    return this.usersService.listByOrganization(user.organizationId);
  }

  @Post()
  @Roles(UserRole.Admin)
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateUserDto,
  ): Promise<UserProfile> {
    return this.usersService.createInOrganization(user.organizationId, dto);
  }
}
