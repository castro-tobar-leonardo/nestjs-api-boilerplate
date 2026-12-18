import { HttpService } from '@nestjs/axios';
import { InternalServerErrorException } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { LoggerService } from '../../common/logger/logger.service';
import { ExternalPostsService } from './external-posts.service';

describe('ExternalPostsService', () => {
  const httpService = {
    get: jest.fn(),
  } as unknown as jest.Mocked<HttpService>;
  const loggerService = {
    name: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  } as unknown as jest.Mocked<LoggerService>;
  let service: ExternalPostsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ExternalPostsService(httpService, loggerService);
  });

  it('fetches and returns an external post', async () => {
    const post = { userId: 1, id: 7, title: 'Title', body: 'Body' };
    httpService.get.mockReturnValue(of({ data: post }));

    await expect(service.fetchPostById(7)).resolves.toBe(post);
    expect(httpService.get).toHaveBeenCalledWith(
      'https://jsonplaceholder.typicode.com/posts/7',
    );
  });

  it('maps HTTP failures to InternalServerErrorException', async () => {
    httpService.get.mockReturnValue(throwError(() => new Error('network failure')));

    await expect(service.fetchPostById(7)).rejects.toBeInstanceOf(
      InternalServerErrorException,
    );
    expect(loggerService.error).toHaveBeenCalled();
  });

  it('handles non-Error HTTP failures', async () => {
    httpService.get.mockReturnValue(throwError(() => 'failure'));

    await expect(service.fetchPostById(7)).rejects.toBeInstanceOf(
      InternalServerErrorException,
    );
  });
});
