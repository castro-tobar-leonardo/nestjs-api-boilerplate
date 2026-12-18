export type AuditOutcome = 'SUCCESS' | 'CLIENT_ERROR' | 'SERVER_ERROR';

export interface KafkaAuditMessage {
  eventId: string;
  timestamp: string;
  service: string;
  environment: string;
  method: string;
  path: string;
  statusCode: number;
  outcome: AuditOutcome;
  durationMs: number;
  userId?: string;
  errorName?: string;
  errorMessage?: string;
}

export interface KafkaPublishResult {
  published: boolean;
  mode: 'mock' | 'broker';
  topic: string;
  eventId: string;
  partition?: number;
  offset?: string;
}