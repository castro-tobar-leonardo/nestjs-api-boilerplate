import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer } from 'kafkajs';
import { LoggerService } from '../logger/logger.service';
import { KafkaAuditMessage, KafkaPublishResult } from './kafka-audit.interface';

@Injectable()
export class KafkaProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly _brokers: string[];
  private readonly _clientId: string;
  private readonly _topic: string;
  private readonly _kafka: Kafka;
  private readonly _producer: Producer;

  constructor(
    private readonly _configService: ConfigService,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(KafkaProducerService.name);

    const rawBrokers = this._configService.get<string>('KAFKA_BROKERS') || 'localhost:9092';
    this._brokers = rawBrokers
      .split(',')
      .map(broker => broker.trim())
      .filter(Boolean);

    this._clientId = this._configService.get<string>('KAFKA_CLIENT_ID') || 'nestjs-api-boilerplate';
    this._topic = this._configService.get<string>('KAFKA_AUDIT_TOPIC') || 'api.audit.events';

    this._kafka = new Kafka({
      clientId: this._clientId,
      brokers: this._brokers,
    });

    this._producer = this._kafka.producer({
      allowAutoTopicCreation: false,
    });
  }

  public async onModuleInit(): Promise<void> {
    this._loggerService.info(
      `${KafkaProducerService.name} - [onModuleInit] - Kafka preparado (brokers=${this._brokers.join(',')}, topic=${this._topic})`,
    );

    // En modo boilerplate/mock no abrimos conexión TCP al broker al arrancar:
    // await this._producer.connect();
  }

  public async onModuleDestroy(): Promise<void> {
    // Si activas _producer.connect() en onModuleInit, descomenta el disconnect:
    // await this._producer.disconnect();
    this._loggerService.info(`${KafkaProducerService.name} - [onModuleDestroy] - Productor Kafka detenido`);
  }

  public async publishAuditEvent(payload: KafkaAuditMessage): Promise<KafkaPublishResult> {
    try {
      // Implementación real con KafkaJS (comentada para el boilerplate):
      // const metadata = await this._producer.send({
      //   topic: this._topic,
      //   acks: -1,
      //   messages: [
      //     {
      //       key: payload.userId || payload.eventId,
      //       value: JSON.stringify(payload),
      //       headers: {
      //         'x-event-id': payload.eventId,
      //         'x-service': payload.service,
      //       },
      //     },
      //   ],
      // });
      //
      // const firstRecord = metadata[0];
      // return {
      //   published: true,
      //   mode: 'broker',
      //   topic: this._topic,
      //   eventId: payload.eventId,
      //   partition: firstRecord?.partition,
      //   offset: firstRecord?.baseOffset,
      // };

      const mockResult: KafkaPublishResult = {
        published: true,
        mode: 'mock',
        topic: this._topic,
        eventId: payload.eventId,
        partition: 0,
        offset: '0',
      };

      this._loggerService.info(
        `${KafkaProducerService.name} - [publishAuditEvent] - [MOCK] topic=${mockResult.topic} eventId=${payload.eventId} outcome=${payload.outcome} status=${payload.statusCode} durationMs=${payload.durationMs} path=${payload.path}`,
      );

      return mockResult;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this._loggerService.warn(
        `${KafkaProducerService.name} - [publishAuditEvent] - Fallo al publicar en Kafka: ${message}`,
      );

      return {
        published: false,
        mode: 'mock',
        topic: this._topic,
        eventId: payload.eventId,
      };
    }
  }
}