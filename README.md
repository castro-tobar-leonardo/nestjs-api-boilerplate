# NestJS API Boilerplate

NestJS boilerplate (Node 24, TypeScript CJS) designed to demonstrate layered architecture, global JWT security, external HTTP integration, optional Mongoose persistence, decoupled auditing via KafkaJS, and Swagger.

## Architecture

### Standard HTTP Request Flow

```mermaid
flowchart LR
    Client --> HelmetCORS[Helmet + CORS]
    HelmetCORS --> Guard[Global JwtAuthGuard]
    Guard --> Interceptor[KafkaAuditInterceptor]
    Interceptor --> Controller
    Controller --> Handler
    Handler --> Service
    Service --> ExternalAPI[External API / MongoDB]
    Interceptor -. best-effort .-> Kafka[KafkaProducerService mock/broker]
    Controller --> Filter[AllExceptionsFilter]
    Handler --> Filter
    Service --> Filter
```

### Directory Structure

```text
src/
├── config/                    # Environment schema and validation (class-validator)
├── common/
│   ├── filters/               # AllExceptionsFilter
│   ├── interceptors/          # KafkaAuditInterceptor
│   ├── kafka/                 # KafkaModule, KafkaProducerService, contracts
│   └── logger/                # LoggerService
└── components/
    ├── health/                # GET /health (@Public)
    ├── auth/                  # POST /auth/login (@Public), JWT strategy/guard
    ├── external-posts/        # GET /external-posts/:id (HTTP + formatting/obfuscation)
    └── items/                 # POST /items, GET /items, GET /items/:id (Mongoose)
```

## Design Decisions

- **Strict Layers (`Controller → Handler → Service`):** the controller handles transport/pipes; the handler orchestrates use cases and transformations; the service encapsulates I/O (HTTP or Mongoose). Prevents business logic in controllers and direct coupling.
- **JWT Auth via `APP_GUARD` + `@Public()`:** protects the entire API by default. Reduces the risk of forgetting guards on new routes; explicit exceptions are marked with metadata.
- **Local JWT issuance without refresh tokens:** simplifies the boilerplate scope. In enterprise environments this is typically delegated to an external IdP or a rotating refresh flow.
- **Conditional Mongoose via env (`MONGO_ENABLED`):** allows running the service without an active database broker for quick tests or demos. When set to `true`, `MongooseModule.forRootAsync` and `ItemsModule` are included in the graph.
- **Kafka in mock mode with typed `kafkajs`:** the client and lifecycle are wired up, while `publishAuditEvent()` comments out `producer.send()` and returns a mock result. The interceptor executes publication on a *best-effort* basis (`void` + internal `try/catch`) so it does not impact latency or break HTTP responses.
- **Fail-fast startup validation:** `ConfigModule.forRoot({ validate })` with `class-validator` aborts bootstrap if critical variables are missing or invalid.
- **Uniform errors (`AllExceptionsFilter`):** normalizes `HttpException` and unhandled failures to the same JSON shape; hides internal details in production.

## Environment Variables

| Variable | Description | Required | Default |
| :--- | :--- | :---: | :--- |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | Yes | `development` |
| `PORT` | HTTP server port | Yes | `3000` |
| `SERVICE_NAME` | Service identifier in logs, Swagger, and Kafka events | Yes | `nestjs-api-boilerplate` |
| `JWT_SECRET` | JWT signing key (min. 16 characters) | Yes | — |
| `JWT_EXPIRES_IN` | JWT token TTL | Yes | `1h` |
| `MONGO_ENABLED` | Enables Mongoose connection and `ItemsModule` (`true`/`false`) | No | `false` |
| `MONGO_URI` | MongoDB connection string | Only if `MONGO_ENABLED=true` | — |
| `KAFKA_BROKERS` | Comma-separated broker list | No | `localhost:9092` |
| `KAFKA_CLIENT_ID` | KafkaJS `clientId` | No | `nestjs-api-boilerplate` |
| `KAFKA_AUDIT_TOPIC` | Target topic for audit events | No | `api.audit.events` |
| `CORS_ORIGINS` | Comma-separated allowed origins | No | `http://localhost:3000,http://localhost:4200` |
| `SWAGGER_ENABLED` | Exposes or disables OpenAPI UI (`true`/`false`) | No | `true` |
| `SWAGGER_PATH` | Swagger base path | No | `api/docs` |

## Running the Project

```bash
npm install
cp .env.example .env
npm run start:dev
```

## Endpoints and Quick Checks

### Login (public)

```bash
curl -i -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "dev@example.com",
    "password": "Password123!"
  }'
```

### Health (public)

```bash
curl -i http://localhost:3000/health
```

### External HTTP Endpoint (protected)

```bash
curl -i http://localhost:3000/external-posts/1 \
  -H "Authorization: Bearer <TOKEN>"
```

### Items / Mongoose (protected, requires `MONGO_ENABLED=true`)

**Create item:**

```bash
curl -i -X POST http://localhost:3000/items \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sample item",
    "category": "demo"
  }'
```

**List items:**

```bash
curl -i http://localhost:3000/items \
  -H "Authorization: Bearer <TOKEN>"
```

**Get item by ID:**

```bash
curl -i http://localhost:3000/items/<OBJECT_ID> \
  -H "Authorization: Bearer <TOKEN>"
```

## Useful Scripts

```bash
npm run build
npm run lint
npm test
```