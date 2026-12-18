import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../common/logger/logger.service';
import { ExternalPostsService } from './external-posts.service';
import { FormattedPostResponse } from './interfaces/external-post.interface';
import { PostFormatterUtil } from './utils/post-formatter.util';

@Injectable()
export class ExternalPostsHandler {
  constructor(
    private readonly _externalPostsService: ExternalPostsService,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(ExternalPostsHandler.name);
  }

  public async getFormattedPost(postId: number): Promise<FormattedPostResponse> {
    this._loggerService.info(`${ExternalPostsHandler.name} - [getFormattedPost] - Procesando postId: ${postId}`);
    const rawPost = await this._externalPostsService.fetchPostById(postId);
    return PostFormatterUtil.formatPost(rawPost);
  }
}