import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { LoggerService } from './common/logger/logger.service';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const loggerService = app.get(LoggerService);
  loggerService.name('Bootstrap');

  app.use(helmet());

  const rawOrigins = configService.get<string>('CORS_ORIGINS') || '';
  const allowedOrigins = rawOrigins
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : false,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter(configService, loggerService));

  const swaggerEnabled = configService.get<string>('SWAGGER_ENABLED') === 'true';
  const swaggerPath = configService.get<string>('SWAGGER_PATH') || 'api/docs';

  if (swaggerEnabled) {
    const serviceName = configService.get<string>('SERVICE_NAME') || 'nestjs-api-boilerplate';
    const swaggerConfig = new DocumentBuilder()
      .setTitle(serviceName)
      .setDescription('API boilerplate en NestJS con JWT, HTTP externo, Mongoose y auditoría Kafka')
      .setVersion('1.0.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          in: 'header',
        },
        'bearer',
      )
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup(swaggerPath, app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    });
  }

  const port = configService.get<number>('PORT') ?? 3000;
  await app.listen(port);
  loggerService.info(`Bootstrap - [bootstrap] - Servicio levantado en puerto ${port}`);
  if (swaggerEnabled) {
    loggerService.info(`Bootstrap - [bootstrap] - Swagger disponible en /${swaggerPath}`);
  }
}

void bootstrap();