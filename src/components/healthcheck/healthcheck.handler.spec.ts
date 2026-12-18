import { ConfigService } from '@nestjs/config';
import { LoggerService } from '../../common/logger/logger.service';
import { HealthHandler } from './healthcheck.handler';

describe('HealthHandler', () => {
  const loggerService = {
    name: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  } as unknown as jest.Mocked<LoggerService>;
  const configService = {
    get: jest.fn(),
  } as unknown as jest.Mocked<ConfigService>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns configured service information', async () => {
    configService.get.mockImplementation(key => {
      if (key === 'SERVICE_NAME') return 'test-service';
      if (key === 'NODE_ENV') return 'test';
      return undefined;
    });
    const handler = new HealthHandler(loggerService, configService);

    await expect(handler.check()).resolves.toMatchObject({
      status: 'ok',
      service: 'test-service',
      environment: 'test',
    });
  });

  it('uses default service information', async () => {
    configService.get.mockReturnValue(undefined);
    const handler = new HealthHandler(loggerService, configService);

    await expect(handler.check()).resolves.toMatchObject({
      status: 'ok',
      service: 'nestjs-api-boilerplate',
      environment: 'development',
    });
  });
});
