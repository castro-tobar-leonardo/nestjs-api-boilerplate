import { LoggerService } from '../../common/logger/logger.service';
import { AuthHandler } from './auth.handler';
import { AuthService } from './auth.service';

describe('AuthHandler', () => {
  it('delegates login to AuthService', async () => {
    const loginResponse = {
      accessToken: 'token',
      tokenType: 'Bearer' as const,
      expiresIn: '1h',
      user: { id: 'usr-001', email: 'dev@example.com', name: 'Demo', role: 'admin' },
    };
    const authService = {
      login: jest.fn().mockResolvedValue(loginResponse),
    } as unknown as jest.Mocked<AuthService>;
    const loggerService = {
      name: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    } as unknown as jest.Mocked<LoggerService>;
    const handler = new AuthHandler(authService, loggerService);

    await expect(
      handler.handleLogin({ email: 'dev@example.com', password: 'Password123!' }),
    ).resolves.toBe(loginResponse);
    expect(authService.login).toHaveBeenCalledWith('dev@example.com', 'Password123!');
  });
});
