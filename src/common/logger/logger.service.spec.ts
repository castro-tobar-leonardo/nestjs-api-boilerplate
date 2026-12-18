import { Logger } from '@nestjs/common';
import { LoggerService } from './logger.service';

describe('LoggerService', () => {
  let logSpy: jest.SpyInstance;
  let warnSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('logs informational messages', () => {
    const service = new LoggerService();

    service.info('information');

    expect(logSpy).toHaveBeenCalledWith('information');
  });

  it('logs warning messages', () => {
    const service = new LoggerService();

    service.warn('warning');

    expect(warnSpy).toHaveBeenCalledWith('warning');
  });

  it('logs error messages', () => {
    const service = new LoggerService();

    service.error('error');

    expect(errorSpy).toHaveBeenCalledWith('error');
  });

  it('changes the logger context', () => {
    const service = new LoggerService();

    service.name('TestContext');
    service.info('contextual message');

    expect(logSpy).toHaveBeenCalledWith('contextual message');
  });
});
