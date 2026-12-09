import { AuthUser, DriverView, UserRole } from '@logistics/shared';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Authenticated } from '../auth/decorators/authenticated.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { DriversService } from './drivers.service';
import { DriverResponse } from './responses/driver.response';

@ApiTags('Drivers')
@Authenticated()
@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get()
  @Roles(UserRole.Admin, UserRole.Operator)
  @ApiOperation({
    summary: 'List drivers',
    description:
      'Includes the last known location and how many active orders each one has.',
  })
  @ApiOkResponse({ type: [DriverResponse] })
  list(@CurrentUser() user: AuthUser): Promise<DriverView[]> {
    return this.driversService.list(user.organizationId);
  }
}
