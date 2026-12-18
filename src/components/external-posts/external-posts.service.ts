import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { LoggerService } from '../../common/logger/logger.service';
import { JsonPlaceholderPost } from './interfaces/external-post.interface';

@Injectable()
export class ExternalPostsService {
  private static readonly BASE_URL = 'https://jsonplaceholder.typicode.com';

  constructor(
    private readonly _httpService: HttpService,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(ExternalPostsService.name);
  }

  public async fetchPostById(postId: number): Promise<JsonPlaceholderPost> {
    this._loggerService.info(`${ExternalPostsService.name} - [fetchPostById] - Consultando post id: ${postId}`);

    try {
      const url = `${ExternalPostsService.BASE_URL}/posts/${postId}`;
      const { data } = await firstValueFrom(this._httpService.get<JsonPlaceholderPost>(url));
      return data;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this._loggerService.error(`${ExternalPostsService.name} - [fetchPostById] - Error HTTP: ${message}`);
      throw new InternalServerErrorException('Error al consultar el servicio externo');
    }
  }
}