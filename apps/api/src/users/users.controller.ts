import { AuthUser, UserProfile, UserRole } from '@logistics/shared';
import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Authenticated } from '../auth/decorators/authenticated.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserProfileResponse } from '../auth/responses/user-profile.response';
import { ApiErrors } from '../docs/api-errors.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@Authenticated()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(UserRole.Admin, UserRole.Operator)
  @ApiOperation({ summary: 'List the organization users' })
  @ApiOkResponse({ type: [UserProfileResponse] })
  list(@CurrentUser() user: AuthUser): Promise<UserProfile[]> {
    return this.usersService.listByOrganization(user.organizationId);
  }

  @Post()
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: 'Create a user',
    description:
      'Adds an operator or a driver. For a driver, their profile with the vehicle is created too.',
  })
  @ApiCreatedResponse({ type: UserProfileResponse })
  @ApiErrors(400, [409, 'A user with that email already exists.'])
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateUserDto,
  ): Promise<UserProfile> {
    return this.usersService.createInOrganization(user.organizationId, dto);
  }
}
