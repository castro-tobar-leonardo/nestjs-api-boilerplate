import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../common/logger/logger.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponse } from './interfaces/auth.interface';

@Injectable()
export class AuthHandler {
  constructor(
    private readonly _authService: AuthService,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(AuthHandler.name);
  }

  public async handleLogin(loginDto: LoginDto): Promise<LoginResponse> {
    this._loggerService.info(`${AuthHandler.name} - [handleLogin] - Orquestando autenticación`);
    return this._authService.login(loginDto.email, loginDto.password);
  }
}