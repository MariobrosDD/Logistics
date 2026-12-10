import { AuthUser, DriverView, UserRole } from '@logistics/shared';
import { Body, Controller, Get, HttpCode, Put } from '@nestjs/common';
import {
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Authenticated } from '../auth/decorators/authenticated.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiErrors } from '../docs/api-errors.decorator';
import { LocationDto } from '../orders/dto/place.dto';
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

  @Put('me/location')
  @HttpCode(204)
  @Roles(UserRole.Driver)
  @ApiOperation({
    summary: 'Report my location',
    description:
      'The driver app calls it while location sharing is on. It replaces the last known location.',
  })
  @ApiNoContentResponse({ description: 'Location stored.' })
  @ApiErrors(400, [404, 'The user has no driver profile.'])
  updateLocation(
    @CurrentUser() user: AuthUser,
    @Body() dto: LocationDto,
  ): Promise<void> {
    return this.driversService.updateLocation(user.id, dto);
  }
}
