import { AuthUser, DriverView, UserRole } from '@logistica/shared';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Authenticated } from '../auth/decorators/authenticated.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { DriversService } from './drivers.service';
import { DriverResponse } from './responses/driver.response';

@ApiTags('Repartidores')
@Authenticated()
@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get()
  @Roles(UserRole.Admin, UserRole.Operator)
  @ApiOperation({
    summary: 'Listar repartidores',
    description:
      'Incluye la última ubicación conocida y cuántos pedidos activos tiene cada uno.',
  })
  @ApiOkResponse({ type: [DriverResponse] })
  list(@CurrentUser() user: AuthUser): Promise<DriverView[]> {
    return this.driversService.list(user.organizationId);
  }
}
