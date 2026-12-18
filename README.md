# NestJS API Boilerplate

Boilerplate en NestJS (Node 24, TypeScript CJS) orientado a mostrar arquitectura en capas, seguridad JWT global, integración HTTP externa, persistencia opcional con Mongoose, auditoría desacoplada vía KafkaJS y Swagger.

## Arquitectura

### Flujo estándar por petición HTTP

```mermaid
flowchart LR
    Client --> HelmetCORS[Helmet + CORS]
    HelmetCORS --> Guard[JwtAuthGuard global]
    Guard --> Interceptor[KafkaAuditInterceptor]
    Interceptor --> Controller
    Controller --> Handler
    Handler --> Service
    Service --> ExternalAPI[API externa / MongoDB]
    Interceptor -. best-effort .-> Kafka[KafkaProducerService mock/broker]
    Controller --> Filter[AllExceptionsFilter]
    Handler --> Filter
    Service --> Filter
```

### Estructura de directorios

```text
src/
├── config/                    # Esquema y validación de entorno (class-validator)
├── common/
│   ├── filters/               # AllExceptionsFilter
│   ├── interceptors/          # KafkaAuditInterceptor
│   ├── kafka/                 # KafkaModule, KafkaProducerService, contratos
│   └── logger/                # LoggerService
└── components/
    ├── health/                # GET /health (@Public)
    ├── auth/                  # POST /auth/login (@Public), JWT strategy/guard
    ├── external-posts/        # GET /external-posts/:id (HTTP + formateo/ofuscación)
    └── items/                 # POST /items, GET /items, GET /items/:id (Mongoose)
```

## Decisiones de diseño

- **Capas estrictas (`Controller → Handler → Service`):** el controlador maneja transporte/pipes; el handler orquesta casos de uso y transformaciones; el servicio encapsula IO (HTTP o Mongoose). Evita lógica de negocio en controladores y acoplamientos directos.
- **Auth JWT vía `APP_GUARD` + `@Public()`:** protege por defecto todo el API. Reduce el riesgo de olvidar guards en rutas nuevas; las excepciones explícitas se marcan con metadata.
- **Emisión JWT local sin refresh tokens:** simplifica el alcance del boilerplate. En entornos corporativos esto suele delegarse a un IdP externo o flujo de refresh con rotación.
- **Mongoose condicional por env (`MONGO_ENABLED`):** permite levantar el servicio sin broker de BD activo para pruebas rápidas o demos. Si se activa en `true`, `MongooseModule.forRootAsync` y `ItemsModule` entran al grafo.
- **Kafka en modo mock con `kafkajs` tipado:** el cliente y el ciclo de vida están cableados, pero `publishAuditEvent()` comenta `producer.send()` y retorna un resultado mock. El interceptor ejecuta la publicación de forma *best-effort* (`void` + `try/catch` interno) para no impactar latencia ni tumbar respuestas HTTP.
- **Validación fail-fast al arranque:** `ConfigModule.forRoot({ validate })` con `class-validator` aborta el bootstrap si faltan variables críticas o tienen formato inválido.
- **Errores uniformes (`AllExceptionsFilter`):** normaliza `HttpException` y fallos no controlados al mismo JSON; oculta detalles internos en producción.

## Variables de entorno

| Variable | Descripción | Requerida | Valor por defecto |
| :--- | :--- | :---: | :--- |
| `NODE_ENV` | Entorno de ejecución (`development`, `production`, `test`) | Sí | `development` |
| `PORT` | Puerto HTTP del servidor | Sí | `3000` |
| `SERVICE_NAME` | Identificador del servicio en logs, Swagger y eventos Kafka | Sí | `nestjs-api-boilerplate` |
| `JWT_SECRET` | Clave de firma JWT (mín. 16 caracteres) | Sí | — |
| `JWT_EXPIRES_IN` | TTL del token JWT | Sí | `1h` |
| `MONGO_ENABLED` | Habilita conexión Mongoose y `ItemsModule` (`true`/`false`) | No | `false` |
| `MONGO_URI` | Connection string de MongoDB | Solo si `MONGO_ENABLED=true` | — |
| `KAFKA_BROKERS` | Lista de brokers separada por coma | No | `localhost:9092` |
| `KAFKA_CLIENT_ID` | `clientId` de KafkaJS | No | `nestjs-api-boilerplate` |
| `KAFKA_AUDIT_TOPIC` | Topic destino para eventos de auditoría | No | `api.audit.events` |
| `CORS_ORIGINS` | Orígenes permitidos separados por coma | No | `http://localhost:3000,http://localhost:4200` |
| `SWAGGER_ENABLED` | Expone o desactiva OpenAPI UI (`true`/`false`) | No | `true` |
| `SWAGGER_PATH` | Ruta base de Swagger | No | `api/docs` |

## Levantar el proyecto

```bash
npm install
cp .env.example .env
npm run start:dev
```

## Endpoints y pruebas rápidas

### Login (público)

```bash
curl -i -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "dev@example.com",
    "password": "Password123!"
  }'
```

### Health (público)

```bash
curl -i http://localhost:3000/health
```

### Endpoint HTTP externo (protegido)

```bash
curl -i http://localhost:3000/external-posts/1 \
  -H "Authorization: Bearer <TOKEN>"
```

### Items / Mongoose (protegido, requiere `MONGO_ENABLED=true`)

**Crear item:**

```bash
curl -i -X POST http://localhost:3000/items \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Item prueba",
    "category": "demo"
  }'
```

**Listar items:**

```bash
curl -i http://localhost:3000/items \
  -H "Authorization: Bearer <TOKEN>"
```

**Obtener item por ID:**

```bash
curl -i http://localhost:3000/items/<OBJECT_ID> \
  -H "Authorization: Bearer <TOKEN>"
```

## Scripts útiles

```bash
npm run build
npm run lint
npm test
```