import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '../../common/logger/logger.service';

export interface HealthStatusResponse {
  status: 'ok';
  service: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
}

@Injectable()
export class HealthHandler {
  constructor(
    private readonly _loggerService: LoggerService,
    private readonly _configService: ConfigService,
  ) {
    this._loggerService.name(HealthHandler.name);
  }

  public async check(): Promise<HealthStatusResponse> {
    this._loggerService.info(`${HealthHandler.name} - [check] - Verificando estado del servicio`);

    return {
      status: 'ok',
      service: this._configService.get<string>('SERVICE_NAME') || 'nestjs-api-boilerplate',
      environment: this._configService.get<string>('NODE_ENV') || 'development',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}