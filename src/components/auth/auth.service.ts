import { Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoggerService } from '../../common/logger/logger.service';
import { JwtPayload, LoginResponse, MockUser } from './interfaces/auth.interface';

@Injectable()
export class AuthService implements OnModuleInit {
  private static readonly SALT_ROUNDS = 10;
  private static readonly DEFAULT_EXPIRES_IN = '1h';
  private _users: MockUser[] = [];

  constructor(
    private readonly _jwtService: JwtService,
    private readonly _configService: ConfigService,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(AuthService.name);
  }

  public async onModuleInit(): Promise<void> {
    this._loggerService.info(`${AuthService.name} - [onModuleInit] - Inicializando usuarios mock`);
    const demoPasswordHash = await bcrypt.hash('Password123!', AuthService.SALT_ROUNDS);

    this._users = [
      {
        id: 'usr-001',
        email: 'dev@example.com',
        name: 'Demo Developer',
        role: 'admin',
        passwordHash: demoPasswordHash,
      },
      {
        id: 'usr-002',
        email: 'user@example.com',
        name: 'Standard User',
        role: 'user',
        passwordHash: demoPasswordHash,
      },
    ];
  }

  public async login(email: string, password: string): Promise<LoginResponse> {
    this._loggerService.info(`${AuthService.name} - [login] - Validando credenciales para: ${email}`);

    const normalizedEmail = email.trim().toLowerCase();
    const user = this._users.find(candidate => candidate.email.toLowerCase() === normalizedEmail);

    if (!user) {
      this._loggerService.warn(`${AuthService.name} - [login] - Usuario no encontrado: ${normalizedEmail}`);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      this._loggerService.warn(`${AuthService.name} - [login] - Contraseña inválida para: ${normalizedEmail}`);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const expiresIn = this._configService.get<string>('JWT_EXPIRES_IN') || AuthService.DEFAULT_EXPIRES_IN;
    const accessToken = await this._jwtService.signAsync(payload);

    this._loggerService.info(`${AuthService.name} - [login] - JWT generado exitosamente para userId: ${user.id}`);

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }
}