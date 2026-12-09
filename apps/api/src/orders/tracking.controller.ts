import { TrackingView } from '@logistica/shared';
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

@ApiTags('Seguimiento')
@Controller('tracking')
export class TrackingController {
  constructor(private readonly ordersService: OrdersService) {}

  @Public()
  @Get(':token')
  @ApiOperation({
    summary: 'Seguir un pedido',
    description:
      'Ruta pública para el link que recibe el destinatario. No expone datos personales: del repartidor solo muestra el nombre de pila y el vehículo.',
  })
  @ApiParam({ name: 'token', description: 'Token de seguimiento del pedido.' })
  @ApiOkResponse({ type: TrackingResponse })
  @ApiErrors([404, 'No hay ningún pedido con ese token.'])
  track(@Param('token') token: string): Promise<TrackingView> {
    return this.ordersService.track(token);
  }
}
