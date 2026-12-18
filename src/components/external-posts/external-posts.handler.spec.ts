import { LoggerService } from '../../common/logger/logger.service';
import { ExternalPostsHandler } from './external-posts.handler';
import { ExternalPostsService } from './external-posts.service';

describe('ExternalPostsHandler', () => {
  it('formats the post returned by ExternalPostsService', async () => {
    const rawPost = { userId: 1, id: 7, title: 'Title', body: 'Body text' };
    const externalPostsService = {
      fetchPostById: jest.fn().mockResolvedValue(rawPost),
    } as unknown as jest.Mocked<ExternalPostsService>;
    const loggerService = {
      name: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    } as unknown as jest.Mocked<LoggerService>;
    const handler = new ExternalPostsHandler(externalPostsService, loggerService);

    await expect(handler.getFormattedPost(7)).resolves.toMatchObject({
      id: 7,
      maskedAuthorRef: 'USR-0001',
      titlePreview: 'Title',
      obfuscatedBody: 'B**y t**t',
    });
    expect(externalPostsService.fetchPostById).toHaveBeenCalledWith(7);
  });
});
