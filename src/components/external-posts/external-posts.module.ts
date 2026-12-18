import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ExternalPostsController } from './external-posts.controller';
import { ExternalPostsHandler } from './external-posts.handler';
import { ExternalPostsService } from './external-posts.service';

@Module({
  imports: [HttpModule],
  controllers: [ExternalPostsController],
  providers: [ExternalPostsHandler, ExternalPostsService],
})
export class ExternalPostsModule {}