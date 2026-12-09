import { AuthUser, DriverView, UserRole } from '@logistica/shared';
import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { DriversService } from './drivers.service';

@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get()
  @Roles(UserRole.Admin, UserRole.Operator)
  list(@CurrentUser() user: AuthUser): Promise<DriverView[]> {
    return this.driversService.list(user.organizationId);
  }
}
