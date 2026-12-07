# Backend Go

Este é o único backend da aplicação. O serviço usa Gin, pgx e consultas tipadas
geradas por sqlc.

## Executar localmente

O caminho recomendado é iniciar a stack com Docker Compose na raiz do repositório:

```powershell
docker compose up -d --build
```

O site fica em `http://localhost:8080`; Go escuta internamente na porta `8082`.
Para executar Go diretamente, configure PostgreSQL, as variáveis abaixo e então:

```powershell
go test ./...
go run ./cmd/api
```

## Configuração

Variáveis principais:

```dotenv
GO_BACKEND_HOST=0.0.0.0
GO_BACKEND_PORT=8082
DATABASE_URL=postgres://braganca:senha@127.0.0.1:5432/braganca_tech?sslmode=disable
HTTP_READ_TIMEOUT=15s
HTTP_WRITE_TIMEOUT=15s
HTTP_IDLE_TIMEOUT=60s
SHUTDOWN_TIMEOUT=10s
DB_MAX_CONNS=10
DB_MIN_CONNS=0
LOG_LEVEL=info
JWT_SECRET=segredo-aleatorio-com-no-minimo-32-bytes
JWT_ISSUER=braganca-tech
COOKIE_SECURE=false
TRUSTED_PROXY_CIDRS=
```

O primeiro administrador é opcional e deve ser configurado por ambiente:

```dotenv
ADMIN_BOOTSTRAP_ENABLED=true
ADMIN_BOOTSTRAP_NAME=Nome do administrador
ADMIN_BOOTSTRAP_EMAIL=admin@example.com
ADMIN_BOOTSTRAP_PASSWORD=uma-senha-forte-com-pelo-menos-12-caracteres
```

Desative o bootstrap após o primeiro acesso. Não existe credencial administrativa padrão.

## Banco e migrações

As migrações versionadas permanecem em `migrations/sql`. No startup, o runner Go:

- serializa execuções com advisory lock PostgreSQL;
- compara os checksums com `flyway_schema_history`;
- não reaplica versões V1/V2 já registradas;
- aplica apenas migrações novas e registra seus resultados no mesmo histórico.

`sql/schema.sql` é uma representação usada pelo sqlc e pelos testes de repositório;
não é aplicado ao banco da aplicação. Testes com `TEST_DATABASE_URL` precisam apontar
para um PostgreSQL descartável, pois recriam as tabelas.

## Testes

Testes unitários e integração de persistência:

```powershell
go test ./...
```

Testes E2E HTTP contra uma stack Go já iniciada:

```powershell
$env:PHASE10_BASE_URL = "http://127.0.0.1:8080"
$env:PHASE10_ADMIN_EMAIL = "admin@example.com"
$env:PHASE10_ADMIN_PASSWORD = "senha-configurada-no-bootstrap"
node --test tests/phase10/*.test.mjs
```

Os testes E2E criam e removem seus registros temporários; devem ser executados
somente contra um banco de teste.

## Documentação da API

- OpenAPI: `GET /api-docs`
- Swagger UI: `GET /swagger-ui.html`
- Ambos são servidos pelo próprio backend Go e desativados em `GO_ENVIRONMENT=prod`.

## Endpoints de saúde

- `GET /actuator/health`
- `GET /api/status`
