import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { LoggerService } from '../logger/logger.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { JwtPayload } from '../../components/auth/interfaces/auth.interface';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly _jwtService: JwtService,
    private readonly _reflector: Reflector,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(JwtAuthGuard.name);
  }

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this._reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractBearerToken(request);

    if (!token) {
      this._loggerService.warn(`${JwtAuthGuard.name} - [canActivate] - Token Bearer ausente`);
      throw new UnauthorizedException('Token de autenticación requerido');
    }

    try {
      const payload = await this._jwtService.verifyAsync(token);
      (request as Request & { user?: JwtPayload }).user = payload;
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this._loggerService.error(`${JwtAuthGuard.name} - [canActivate] - Token inválido: ${message}`);
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  private extractBearerToken(request: Request): string | undefined {
    const authHeader = request.headers?.authorization;
    if (!authHeader) {
      return undefined;
    }

    const [type, token] = authHeader.split(' ');
    return type?.toLowerCase() === 'bearer' && token ? token : undefined;
  }
}