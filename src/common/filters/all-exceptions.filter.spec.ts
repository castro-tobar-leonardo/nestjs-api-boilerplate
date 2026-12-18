import { ArgumentsHost, BadRequestException, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '../logger/logger.service';
import { AllExceptionsFilter } from './all-exceptions.filter';

describe('AllExceptionsFilter', () => {
  const configService = {
    get: jest.fn(),
  } as unknown as jest.Mocked<ConfigService>;
  const loggerService = {
    name: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  } as unknown as jest.Mocked<LoggerService>;
  let filter: AllExceptionsFilter;

  beforeEach(() => {
    jest.clearAllMocks();
    filter = new AllExceptionsFilter(configService, loggerService);
  });

  function hostFor(): {
    host: ArgumentsHost;
    response: { status: jest.Mock; json: jest.Mock };
  } {
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const host = {
      getType: jest.fn().mockReturnValue('http'),
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue({
          originalUrl: '/items',
          url: '/items',
          method: 'POST',
        }),
        getResponse: jest.fn().mockReturnValue(response),
      }),
    } as unknown as ArgumentsHost;
    return { host, response };
  }

  it('formats HttpException responses', () => {
    const { host, response } = hostFor();

    filter.catch(new BadRequestException('invalid'), host);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: 'invalid',
        path: '/items',
        method: 'POST',
      }),
    );
  });

  it('uses the exception response object', () => {
    const exception = new HttpException(
      { message: ['name is required'], error: 'ValidationError' },
      422,
    );
    const { host, response } = hostFor();

    filter.catch(exception, host);

    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 422,
        error: 'ValidationError',
        message: ['name is required'],
      }),
    );
  });

  it('hides generic Error details in production', () => {
    configService.get.mockReturnValue('production');
    const { host, response } = hostFor();

    filter.catch(new Error('secret'), host);

    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 500,
        message: 'Error interno del servidor',
      }),
    );
  });

  it('shows generic Error details outside production', () => {
    configService.get.mockReturnValue('development');
    const { host, response } = hostFor();

    filter.catch(new Error('detail'), host);

    expect(response.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 500,
        message: 'detail',
      }),
    );
  });

  it('ignores non-http contexts', () => {
    const host = {
      getType: jest.fn().mockReturnValue('rpc'),
    } as unknown as ArgumentsHost;

    expect(() => filter.catch(new Error('detail'), host)).not.toThrow();
  });
});
