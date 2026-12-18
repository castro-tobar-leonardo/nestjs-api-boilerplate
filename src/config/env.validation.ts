import { plainToInstance } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber, IsString, Min, MinLength, validateSync } from 'class-validator';

export enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  public NODE_ENV: Environment = Environment.Development;

  @IsNumber()
  @Min(1)
  public PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  public SERVICE_NAME: string = 'nestjs-api-boilerplate';

  @IsString()
  @IsNotEmpty()
  @MinLength(16)
  public JWT_SECRET: string;

  @IsString()
  @IsNotEmpty()
  public JWT_EXPIRES_IN: string = '1h';

  @IsString()
  @IsNotEmpty()
  public MONGO_URI: string;

  @IsString()
  @IsNotEmpty()
  public KAFKA_BROKERS: string = 'localhost:9092';

  @IsString()
  @IsNotEmpty()
  public KAFKA_CLIENT_ID: string = 'nestjs-api-boilerplate';

  @IsString()
  @IsNotEmpty()
  public KAFKA_AUDIT_TOPIC: string = 'api.audit.events';

  @IsString()
  @IsNotEmpty()
  public CORS_ORIGINS: string = 'http://localhost:3000,http://localhost:4200';

  @IsString()
  public SWAGGER_ENABLED: string = 'true';

  @IsString()
  @IsNotEmpty()
  public SWAGGER_PATH: string = 'api/docs';
}

export function validateEnvironment(config: Record<string, unknown>): EnvironmentVariables {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const formattedErrors = errors
      .map(err => Object.values(err.constraints || {}).join(', '))
      .join(' | ');
    throw new Error(`[ConfigValidationError] Variables de entorno inválidas: ${formattedErrors}`);
  }

  return validatedConfig;
}