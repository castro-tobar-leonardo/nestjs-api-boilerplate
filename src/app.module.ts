import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { validateEnvironment } from './config/env.validation';
import { LoggerModule } from './common/logger/logger.module';
import { HealthModule } from './components/healthcheck/healthcheck.module';
import { AuthModule } from './components/auth/auth.module';
import { ExternalPostsModule } from './components/external-posts/external-posts.module';
import { ItemsModule } from './components/items/items.module';
import { MongooseModule } from '@nestjs/mongoose';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { KafkaModule } from './common/kafka/kafka.module';
import { KafkaAuditInterceptor } from './common/interceptors/kafka-audit.interceptor';

const mongoEnabled = process.env.MONGO_ENABLED === 'true';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      validate: validateEnvironment,
    }),
    ...(mongoEnabled
      ? [
        MongooseModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => ({
            uri: configService.get<string>('MONGO_URI'),
          }),
        }),
        ItemsModule,
      ]
      : []),
    KafkaModule,
    LoggerModule,
    HealthModule,
    AuthModule,
    ExternalPostsModule
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: KafkaAuditInterceptor,
    }
  ],
})
export class AppModule { }