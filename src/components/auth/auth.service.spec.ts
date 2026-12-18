import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoggerService } from '../../common/logger/logger.service';
import { AuthService } from './auth.service';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  const jwtService = {
    signAsync: jest.fn(),
  } as unknown as jest.Mocked<JwtService>;
  const configService = {
    get: jest.fn(),
  } as unknown as jest.Mocked<ConfigService>;
  const loggerService = {
    name: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  } as unknown as jest.Mocked<LoggerService>;

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(jwtService, configService, loggerService);
  });

  it('initializes the mock users', async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

    await service.onModuleInit();

    expect(bcrypt.hash).toHaveBeenCalledWith('Password123!', 10);
  });

  it('returns a token and normalized user data for valid credentials', async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    jwtService.signAsync.mockResolvedValue('access-token');
    configService.get.mockReturnValue('2h');
    await service.onModuleInit();

    await expect(service.login(' DEV@example.com ', 'Password123!')).resolves.toEqual({
      accessToken: 'access-token',
      tokenType: 'Bearer',
      expiresIn: '2h',
      user: {
        id: 'usr-001',
        email: 'dev@example.com',
        name: 'Demo Developer',
        role: 'admin',
      },
    });
  });

  it('uses the default expiration when the configuration is empty', async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    jwtService.signAsync.mockResolvedValue('access-token');
    configService.get.mockReturnValue(undefined);
    await service.onModuleInit();

    await expect(service.login('user@example.com', 'Password123!')).resolves.toMatchObject({
      expiresIn: '1h',
    });
  });

  it('rejects an unknown email', async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
    await service.onModuleInit();

    await expect(service.login('missing@example.com', 'Password123!')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  it('rejects an invalid password', async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);
    await service.onModuleInit();

    await expect(service.login('dev@example.com', 'wrong-password')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });
});
