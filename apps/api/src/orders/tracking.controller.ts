import { TrackingView } from '@logistica/shared';
import { Controller, Get, Param } from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator';
import { OrdersService } from './orders.service';

@Controller('tracking')
export class TrackingController {
  constructor(private readonly ordersService: OrdersService) {}

  @Public()
  @Get(':token')
  track(@Param('token') token: string): Promise<TrackingView> {
    return this.ordersService.track(token);
  }
}
