import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class LoggerService {
  private _logger = new Logger(LoggerService.name);

  public name(context: string): void {
    this._logger = new Logger(context);
  }

  public info(message: string): void {
    this._logger.log(message);
  }

  public warn(message: string): void {
    this._logger.warn(message);
  }

  public error(message: string): void {
    this._logger.error(message);
  }
}