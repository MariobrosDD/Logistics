import { AuthUser, UserProfile, UserRole } from '@logistica/shared';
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

@ApiTags('Usuarios')
@Authenticated()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(UserRole.Admin, UserRole.Operator)
  @ApiOperation({ summary: 'Listar usuarios de la organización' })
  @ApiOkResponse({ type: [UserProfileResponse] })
  list(@CurrentUser() user: AuthUser): Promise<UserProfile[]> {
    return this.usersService.listByOrganization(user.organizationId);
  }

  @Post()
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: 'Crear un usuario',
    description:
      'Agrega un operador o un repartidor. Para un repartidor también se crea su ficha con el vehículo.',
  })
  @ApiCreatedResponse({ type: UserProfileResponse })
  @ApiErrors(400, [409, 'Ya existe un usuario con ese email.'])
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateUserDto,
  ): Promise<UserProfile> {
    return this.usersService.createInOrganization(user.organizationId, dto);
  }
}
