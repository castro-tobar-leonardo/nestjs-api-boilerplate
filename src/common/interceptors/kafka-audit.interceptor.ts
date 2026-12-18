import {
  CallHandler,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { Request, Response } from 'express';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { LoggerService } from '../logger/logger.service';
import { AuditOutcome, KafkaAuditMessage } from '../kafka/kafka-audit.interface';
import { KafkaProducerService } from '../kafka/kafka-producer.service';

@Injectable()
export class KafkaAuditInterceptor implements NestInterceptor {
  constructor(
    private readonly _kafkaProducerService: KafkaProducerService,
    private readonly _configService: ConfigService,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(KafkaAuditInterceptor.name);
  }

  public intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const startTime = Date.now();
    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<Request>();
    const response = httpContext.getResponse<Response>();

    if (request.path === '/health') {
      return next.handle();
    }

    return next.handle().pipe(
      tap(() => {
        const statusCode = response.statusCode || HttpStatus.OK;
        const message = this._buildMessage(request, statusCode, Date.now() - startTime);
        void this._kafkaProducerService.publishAuditEvent(message);
      }),
      catchError((error: unknown) => {
        const statusCode =
          error instanceof HttpException
            ? error.getStatus()
            : HttpStatus.INTERNAL_SERVER_ERROR;

        const errorName = error instanceof Error ? error.name : 'UnknownError';
        const errorMessage = error instanceof Error ? error.message : String(error);

        const message = this._buildMessage(
          request,
          statusCode,
          Date.now() - startTime,
          errorName,
          errorMessage,
        );

        void this._kafkaProducerService.publishAuditEvent(message);
        return throwError(() => error);
      }),
    );
  }

  private _resolveOutcome(statusCode: number): AuditOutcome {
    if (statusCode >= 500) {
      return 'SERVER_ERROR';
    }
    if (statusCode >= 400) {
      return 'CLIENT_ERROR';
    }
    return 'SUCCESS';
  }

  private _buildMessage(
    request: Request,
    statusCode: number,
    durationMs: number,
    errorName?: string,
    errorMessage?: string,
  ): KafkaAuditMessage {
    return {
      eventId: randomUUID(),
      timestamp: new Date().toISOString(),
      service: this._configService.get<string>('SERVICE_NAME') || 'nestjs-api-boilerplate',
      environment: this._configService.get<string>('NODE_ENV') || 'development',
      method: request.method,
      path: request.originalUrl || request.url,
      statusCode,
      outcome: this._resolveOutcome(statusCode),
      durationMs,
      userId: (request as any).user?.sub,
      ...(errorName ? { errorName } : {}),
      ...(errorMessage ? { errorMessage } : {}),
    };
  }
}