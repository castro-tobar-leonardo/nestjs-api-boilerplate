import { Controller, Get, HttpCode } from '@nestjs/common';
import { LoggerService } from '../../common/logger/logger.service';
import { HealthHandler, HealthStatusResponse } from './healthcheck.handler';
import { Public } from '../../common/decorators/public.decorator';

@Controller('health')
export class HealthController {
  constructor(
    private readonly _healthHandler: HealthHandler,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(HealthController.name);
  }
  
  @Public()
  @Get()
  @HttpCode(200)
  public async getHealth(): Promise<HealthStatusResponse> {
    this._loggerService.info(`${HealthController.name} - [getHealth] - Init controller`);
    return this._healthHandler.check();
  }
}