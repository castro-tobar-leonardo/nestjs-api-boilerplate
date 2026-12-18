import { ConfigService } from '@nestjs/config';
import { LoggerService } from '../logger/logger.service';
import { KafkaAuditMessage } from './kafka-audit.interface';
import { KafkaProducerService } from './kafka-producer.service';

describe('KafkaProducerService', () => {
  const configService = {
    get: jest.fn(),
  } as unknown as jest.Mocked<ConfigService>;
  const loggerService = {
    name: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  } as unknown as jest.Mocked<LoggerService>;
  let service: KafkaProducerService;

  beforeEach(() => {
    jest.clearAllMocks();
    configService.get.mockImplementation(key => {
      if (key === 'KAFKA_BROKERS') return ' broker-a:9092, broker-b:9092 ';
      if (key === 'KAFKA_CLIENT_ID') return 'test-client';
      if (key === 'KAFKA_AUDIT_TOPIC') return 'test.topic';
      return undefined;
    });
    service = new KafkaProducerService(configService, loggerService);
  });

  it('publishes an audit event in mock mode', async () => {
    const payload = {
      eventId: 'event-1',
      timestamp: '2026-01-01T00:00:00.000Z',
      service: 'test',
      environment: 'test',
      method: 'GET',
      path: '/health',
      statusCode: 200,
      outcome: 'SUCCESS',
      durationMs: 1,
    } as KafkaAuditMessage;

    await expect(service.publishAuditEvent(payload)).resolves.toEqual({
      published: true,
      mode: 'mock',
      topic: 'test.topic',
      eventId: 'event-1',
      partition: 0,
      offset: '0',
    });
  });

  it('runs lifecycle hooks without opening a broker connection', async () => {
    await expect(service.onModuleInit()).resolves.toBeUndefined();
    await expect(service.onModuleDestroy()).resolves.toBeUndefined();
  });
});
