import {
  CallHandler,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, of, throwError } from 'rxjs';
import { KafkaProducerService } from '../kafka/kafka-producer.service';
import { LoggerService } from '../logger/logger.service';
import { KafkaAuditInterceptor } from './kafka-audit.interceptor';

describe('KafkaAuditInterceptor', () => {
  const publishAuditEvent = jest.fn().mockResolvedValue({ published: true });
  const kafkaProducerService = {
    publishAuditEvent,
  } as unknown as jest.Mocked<KafkaProducerService>;
  const configService = {
    get: jest.fn(),
  } as unknown as jest.Mocked<ConfigService>;
  const loggerService = {
    name: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  } as unknown as jest.Mocked<LoggerService>;
  let interceptor: KafkaAuditInterceptor;

  beforeEach(() => {
    jest.clearAllMocks();
    configService.get.mockImplementation(key => {
      if (key === 'SERVICE_NAME') return 'test-service';
      if (key === 'NODE_ENV') return 'test';
      return undefined;
    });
    interceptor = new KafkaAuditInterceptor(
      kafkaProducerService,
      configService,
      loggerService,
    );
  });

  function contextFor(
    path: string,
    statusCode = HttpStatus.OK,
    type = 'http',
  ): ExecutionContext {
    const request = {
      method: 'GET',
      path,
      url: path,
      originalUrl: path,
      user: { sub: 'usr-001' },
    };
    const response = { statusCode };
    return {
      getType: jest.fn().mockReturnValue(type),
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(request),
        getResponse: jest.fn().mockReturnValue(response),
      }),
    } as unknown as ExecutionContext;
  }

  it('publishes a success audit event', async () => {
    const next = {
      handle: jest.fn().mockReturnValue(of({ ok: true })),
    } as unknown as CallHandler;

    await expect(
      firstValueFrom(interceptor.intercept(contextFor('/items'), next)),
    ).resolves.toEqual({ ok: true });

    expect(publishAuditEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        service: 'test-service',
        environment: 'test',
        method: 'GET',
        path: '/items',
        statusCode: HttpStatus.OK,
        outcome: 'SUCCESS',
        userId: 'usr-001',
      }),
    );
  });

  it('does not publish audit events for health requests', async () => {
    const next = {
      handle: jest.fn().mockReturnValue(of({ status: 'ok' })),
    } as unknown as CallHandler;

    await firstValueFrom(interceptor.intercept(contextFor('/health'), next));

    expect(publishAuditEvent).not.toHaveBeenCalled();
  });

  it('bypasses the HTTP pipeline for non-http contexts', async () => {
    const next = {
      handle: jest.fn().mockReturnValue(of('rpc-result')),
    } as unknown as CallHandler;

    await expect(
      firstValueFrom(interceptor.intercept(contextFor('/items', 200, 'rpc'), next)),
    ).resolves.toBe('rpc-result');
    expect(publishAuditEvent).not.toHaveBeenCalled();
  });

  it('publishes an HttpException audit event and rethrows it', async () => {
    const error = new HttpException('Bad request', HttpStatus.BAD_REQUEST);
    const next = {
      handle: jest.fn().mockReturnValue(throwError(() => error)),
    } as unknown as CallHandler;

    await expect(
      firstValueFrom(interceptor.intercept(contextFor('/items'), next)),
    ).rejects.toBe(error);

    expect(publishAuditEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.BAD_REQUEST,
        outcome: 'CLIENT_ERROR',
        errorName: 'HttpException',
        errorMessage: 'Bad request',
      }),
    );
  });

  it('publishes a server-error audit event for unknown failures', async () => {
    const next = {
      handle: jest.fn().mockReturnValue(throwError(() => 'failure')),
    } as unknown as CallHandler;

    await expect(
      firstValueFrom(interceptor.intercept(contextFor('/items'), next)),
    ).rejects.toBe('failure');

    expect(publishAuditEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        outcome: 'SERVER_ERROR',
        errorName: 'UnknownError',
        errorMessage: 'failure',
      }),
    );
  });

  it('uses default service configuration values', async () => {
    configService.get.mockReturnValue(undefined);
    const next = {
      handle: jest.fn().mockReturnValue(of({ ok: true })),
    } as unknown as CallHandler;

    await firstValueFrom(interceptor.intercept(contextFor('/items'), next));

    expect(publishAuditEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        service: 'nestjs-api-boilerplate',
        environment: 'development',
      }),
    );
  });
});
