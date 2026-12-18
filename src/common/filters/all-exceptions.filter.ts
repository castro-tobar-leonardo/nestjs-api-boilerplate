import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { LoggerService } from '../logger/logger.service';

export interface ErrorResponsePayload {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  method: string;
  timestamp: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(
    private readonly _configService: ConfigService,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(AllExceptionsFilter.name);
  }

  public catch(exception: unknown, host: ArgumentsHost): void {
    if (host.getType() !== 'http') {
      return;
    }

    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const isProduction = this._configService.get<string>('NODE_ENV') === 'production';

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorName = 'InternalServerErrorException';
    let message: string | string[] = 'Error interno del servidor';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
        errorName = exception.name;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const record = exceptionResponse as Record<string, unknown>;
        message = (record.message as string | string[]) || exception.message;
        errorName = (record.error as string) || exception.name;
      }
    } else if (exception instanceof Error) {
      errorName = exception.name;
      if (!isProduction) {
        message = exception.message;
      }
    }

    const payload: ErrorResponsePayload = {
      statusCode,
      error: errorName,
      message,
      path: request.originalUrl || request.url,
      method: request.method,
      timestamp: new Date().toISOString(),
    };

    if (statusCode >= 500) {
      this._loggerService.error(
        `${AllExceptionsFilter.name} - [catch] - ${request.method} ${payload.path} -> ${statusCode} | ${
          exception instanceof Error ? exception.stack || exception.message : String(exception)
        }`,
      );
    } else {
      this._loggerService.warn(
        `${AllExceptionsFilter.name} - [catch] - ${request.method} ${payload.path} -> ${statusCode}`,
      );
    }

    response.status(statusCode).json(payload);
  }
}