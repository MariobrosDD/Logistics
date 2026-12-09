import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { AppService } from './app.service';
import { HealthResponse } from './responses/health.response';

@ApiTags('Estado')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Comprobar que la API responde' })
  @ApiOkResponse({ type: HealthResponse })
  getHealth() {
    return this.appService.getHealth();
  }
}
