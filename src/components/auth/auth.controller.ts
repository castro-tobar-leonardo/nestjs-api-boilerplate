import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { LoggerService } from '../../common/logger/logger.service';
import { AuthHandler } from './auth.handler';
import { LoginDto } from './dto/login.dto';
import { LoginResponse } from './interfaces/auth.interface';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly _authHandler: AuthHandler,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(AuthController.name);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  public async login(@Body() body: LoginDto): Promise<LoginResponse> {
    this._loggerService.info(`${AuthController.name} - [login] - Init controller`);
    return this._authHandler.handleLogin(body);
  }
}