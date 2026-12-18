import { LoggerService } from '../../common/logger/logger.service';
import { HealthController } from './healthcheck.controller';
import { HealthHandler } from './healthcheck.handler';

describe('HealthController', () => {
  it('delegates health checks to HealthHandler', async () => {
    const response = {
      status: 'ok' as const,
      service: 'nestjs-api-boilerplate',
      environment: 'test',
      uptimeSeconds: 10,
      timestamp: '2026-01-01T00:00:00.000Z',
    };
    const healthHandler = {
      check: jest.fn().mockResolvedValue(response),
    } as unknown as jest.Mocked<HealthHandler>;
    const loggerService = {
      name: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    } as unknown as jest.Mocked<LoggerService>;
    const controller = new HealthController(healthHandler, loggerService);

    await expect(controller.getHealth()).resolves.toBe(response);
    expect(healthHandler.check).toHaveBeenCalled();
  });
});
