import { Module } from '@nestjs/common';
import { HealthController } from './healthcheck.controller';
import { HealthHandler } from './healthcheck.handler';

@Module({
  controllers: [HealthController],
  providers: [HealthHandler],
})
export class HealthModule {}