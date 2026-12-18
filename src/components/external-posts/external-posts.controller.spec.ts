import { LoggerService } from '../../common/logger/logger.service';
import { ExternalPostsController } from './external-posts.controller';
import { ExternalPostsHandler } from './external-posts.handler';

describe('ExternalPostsController', () => {
  it('delegates post lookup to ExternalPostsHandler', async () => {
    const response = {
      id: 7,
      maskedAuthorRef: 'USR-0001',
      titlePreview: 'Title',
      obfuscatedBody: 'B***',
      processedAt: '2026-01-01T00:00:00.000Z',
    };
    const externalPostsHandler = {
      getFormattedPost: jest.fn().mockResolvedValue(response),
    } as unknown as jest.Mocked<ExternalPostsHandler>;
    const loggerService = {
      name: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    } as unknown as jest.Mocked<LoggerService>;
    const controller = new ExternalPostsController(externalPostsHandler, loggerService);

    await expect(controller.getPost(7)).resolves.toBe(response);
    expect(externalPostsHandler.getFormattedPost).toHaveBeenCalledWith(7);
  });
});
