import {
  INestApplication,
  NotFoundException,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AuthService } from '../src/components/auth/auth.service';
import { ExternalPostsService } from '../src/components/external-posts/external-posts.service';
import { ItemsService } from '../src/components/items/items.service';
import { Item } from '../src/components/items/schemas/item.schema';

describe('API endpoints (e2e)', () => {
  let app: INestApplication<App>;
  let accessToken: string;

  const item = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Laptop',
    category: 'electronics',
  };

  const authServiceMock = {
    login: jest.fn(async (email: string, password: string) => {
      if (email !== 'dev@example.com' || password !== 'Password123!') {
        throw new UnauthorizedException('Credenciales inválidas');
      }

      return {
        accessToken,
        tokenType: 'Bearer' as const,
        expiresIn: '1h',
        user: {
          id: 'usr-001',
          email: 'dev@example.com',
          name: 'Demo Developer',
          role: 'admin',
        },
      };
    }),
  };

  const externalPostsServiceMock = {
    fetchPostById: jest.fn(async (postId: number) => ({
      userId: 1,
      id: postId,
      title: 'External post',
      body: 'Post body',
    })),
  };

  const itemsServiceMock = {
    create: jest.fn(async dto => ({ ...item, ...dto })),
    findAll: jest.fn(async () => [item]),
    findById: jest.fn(async (id: string) => {
      if (id !== item._id) {
        throw new NotFoundException(`Item con id ${id} no encontrado`);
      }
      return item;
    }),
  };

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.SERVICE_NAME = 'nestjs-api-boilerplate-test';
    process.env.JWT_SECRET = 'test-secret-at-least-16-chars';
    process.env.JWT_EXPIRES_IN = '1h';
    process.env.MONGO_ENABLED = 'true';
    process.env.MONGO_URI = 'mongodb://localhost:27017/nestjs-api-boilerplate-test';
    process.env.KAFKA_BROKERS = 'localhost:9092';
    process.env.KAFKA_CLIENT_ID = 'nestjs-api-boilerplate-test';
    process.env.KAFKA_AUDIT_TOPIC = 'api.audit.events.test';
    process.env.KAFKAJS_NO_PARTITIONER_WARNING = '1';
    process.env.CORS_ORIGINS = 'http://localhost:3000';
    process.env.SWAGGER_ENABLED = 'false';
    process.env.SWAGGER_PATH = 'api/docs';

    const { AppModule } = require('../src/app.module') as typeof import('../src/app.module');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(getConnectionToken())
      .useValue({ close: jest.fn() })
      .overrideProvider(getModelToken(Item.name))
      .useValue({})
      .overrideProvider(AuthService)
      .useValue(authServiceMock)
      .overrideProvider(ExternalPostsService)
      .useValue(externalPostsServiceMock)
      .overrideProvider(ItemsService)
      .useValue(itemsServiceMock)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    accessToken = await app.get(JwtService).signAsync({
      sub: 'usr-001',
      email: 'dev@example.com',
      role: 'admin',
    });
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  describe('POST /auth/login', () => {
    it('returns a token for valid credentials', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          email: 'dev@example.com',
          password: 'Password123!',
        })
        .expect(200)
        .expect(({ body }) => {
          expect(body).toMatchObject({
            accessToken,
            tokenType: 'Bearer',
            expiresIn: '1h',
            user: {
              id: 'usr-001',
              email: 'dev@example.com',
              role: 'admin',
            },
          });
        });
    });

    it('rejects invalid credentials', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          email: 'dev@example.com',
          password: 'wrong-password',
        })
        .expect(401);
    });
  });

  it('GET /health', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          status: 'ok',
          service: 'nestjs-api-boilerplate-test',
          environment: 'test',
        });
      });
  });

  describe('GET /external-posts/:id', () => {
    it('rejects requests without a token', async () => {
      await request(app.getHttpServer()).get('/external-posts/7').expect(401);
    });

    it('returns the formatted external post', async () => {
      await request(app.getHttpServer())
        .get('/external-posts/7')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect(({ body }) => {
          expect(body).toMatchObject({
            id: 7,
            maskedAuthorRef: 'USR-0001',
            titlePreview: 'External post',
            obfuscatedBody: 'P**t b**y',
          });
        });
    });
  });

  describe('items endpoints', () => {
    it('POST /items', async () => {
      await request(app.getHttpServer())
        .post('/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Laptop', category: 'electronics' })
        .expect(201)
        .expect(({ body }) => {
          expect(body).toEqual(item);
        });
    });

    it('GET /items', async () => {
      await request(app.getHttpServer())
        .get('/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect(({ body }) => {
          expect(body).toEqual([item]);
        });
    });

    it('GET /items/:id', async () => {
      await request(app.getHttpServer())
        .get(`/items/${item._id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect(({ body }) => {
          expect(body).toEqual(item);
        });
    });
  });
});
