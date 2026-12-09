import { AuthResponse, AuthUser, UserProfile } from '@logistics/shared';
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

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Public()
  @Post('register')
  @ApiOperation({
    summary: 'Register an organization',
    description:
      'Creates the organization and its first user with the ADMIN role. Returns a ready-to-use token.',
  })
  @ApiCreatedResponse({ type: AuthTokenResponse })
  @ApiErrors(400, [409, 'A user with that email already exists.'])
  register(@Body() dto: RegisterDto): Promise<AuthResponse> {
    return this.authService.register(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Log in',
    description: 'Returns a JWT to use on the other routes.',
  })
  @ApiOkResponse({ type: AuthTokenResponse })
  @ApiErrors(400, [401, 'Incorrect email or password.'])
  login(@Body() dto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(dto);
  }

  @Get('me')
  @Authenticated()
  @ApiOperation({ summary: 'My profile' })
  @ApiOkResponse({ type: UserProfileResponse })
  me(@CurrentUser() user: AuthUser): Promise<UserProfile> {
    return this.usersService.getProfile(user.id);
  }
}
