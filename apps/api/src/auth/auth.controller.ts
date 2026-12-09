import { AuthResponse, AuthUser, UserProfile } from '@logistica/shared';
import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrors } from '../docs/api-errors.decorator';
import { UserProfileResponse } from './responses/user-profile.response';
import { AuthTokenResponse } from './responses/auth.response';
import { AuthService } from './auth.service';
import { Authenticated } from './decorators/authenticated.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UsersService } from '../users/users.service';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Public()
  @Post('register')
  @ApiOperation({
    summary: 'Registrar una organización',
    description:
      'Crea la organización y su primer usuario con rol ADMIN. Devuelve el token listo para usar.',
  })
  @ApiCreatedResponse({ type: AuthTokenResponse })
  @ApiErrors(400, [409, 'Ya existe un usuario con ese email.'])
  register(@Body() dto: RegisterDto): Promise<AuthResponse> {
    return this.authService.register(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Iniciar sesión',
    description: 'Devuelve un JWT para usar en el resto de las rutas.',
  })
  @ApiOkResponse({ type: AuthTokenResponse })
  @ApiErrors(400, [401, 'Email o contraseña incorrectos.'])
  login(@Body() dto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(dto);
  }

  @Get('me')
  @Authenticated()
  @ApiOperation({ summary: 'Mi perfil' })
  @ApiOkResponse({ type: UserProfileResponse })
  me(@CurrentUser() user: AuthUser): Promise<UserProfile> {
    return this.usersService.getProfile(user.id);
  }
}
