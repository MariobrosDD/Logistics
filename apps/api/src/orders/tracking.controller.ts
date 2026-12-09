import { TrackingView } from '@logistics/shared';
import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { ApiErrors } from '../docs/api-errors.decorator';
import { OrdersService } from './orders.service';
import { TrackingResponse } from './responses/tracking.response';

@ApiTags('Tracking')
@Controller('tracking')
export class TrackingController {
  constructor(private readonly ordersService: OrdersService) {}

  @Public()
  @Get(':token')
  @ApiOperation({
    summary: 'Track an order',
    description:
      'Public route for the link the recipient gets. It does not expose personal data: for the driver it only shows the first name and the vehicle.',
  })
  @ApiParam({ name: 'token', description: 'Order tracking token.' })
  @ApiOkResponse({ type: TrackingResponse })
  @ApiErrors([404, 'There is no order with that token.'])
  track(@Param('token') token: string): Promise<TrackingView> {
    return this.ordersService.track(token);
  }
}
