import { LoggerService } from '../../common/logger/logger.service';
import { AuthController } from './auth.controller';
import { AuthHandler } from './auth.handler';

describe('AuthController', () => {
  it('delegates login to AuthHandler', async () => {
    const loginResponse = {
      accessToken: 'token',
      tokenType: 'Bearer' as const,
      expiresIn: '1h',
      user: { id: 'usr-001', email: 'dev@example.com', name: 'Demo', role: 'admin' },
    };
    const authHandler = {
      handleLogin: jest.fn().mockResolvedValue(loginResponse),
    } as unknown as jest.Mocked<AuthHandler>;
    const loggerService = {
      name: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    } as unknown as jest.Mocked<LoggerService>;
    const controller = new AuthController(authHandler, loggerService);
    const body = { email: 'dev@example.com', password: 'Password123!' };

    await expect(controller.login(body)).resolves.toBe(loginResponse);
    expect(authHandler.handleLogin).toHaveBeenCalledWith(body);
  });
});
