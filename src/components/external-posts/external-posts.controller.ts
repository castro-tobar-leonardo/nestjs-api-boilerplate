import { Controller, Get, HttpCode, Param, ParseIntPipe } from '@nestjs/common';
import { LoggerService } from '../../common/logger/logger.service';
import { ExternalPostsHandler } from './external-posts.handler';
import { FormattedPostResponse } from './interfaces/external-post.interface';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

@Controller('external-posts')
export class ExternalPostsController {
  constructor(
    private readonly _externalPostsHandler: ExternalPostsHandler,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(ExternalPostsController.name);
  }

  @Get(':id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Obtiene un post externo y retorna su versión formateada/ofuscada' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Post procesado correctamente' })
  @ApiResponse({ status: 401, description: 'Token JWT ausente o inválido' })
  public async getPost(@Param('id', ParseIntPipe) id: number): Promise<FormattedPostResponse> {
    this._loggerService.info(`${ExternalPostsController.name} - [getPost] - Init controller con id: ${id}`);
    return this._externalPostsHandler.getFormattedPost(id);
  }
}