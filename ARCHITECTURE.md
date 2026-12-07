# Arquitetura

## Visão geral

A aplicação é composta por um backend Go, uma SPA React, PostgreSQL e um proxy
Nginx. Em produção, Caddy termina TLS e encaminha o tráfego ao Nginx.

```text
Navegador
  |
  v
Caddy (TLS, produção) -> Nginx
                         |-- /api/*, /api-docs, /swagger-ui/*, /actuator/* -> Go (:8082)
                         `-- demais rotas -> frontend Nginx (:8081) -> React SPA

Go: Gin -> handlers -> repositories/sqlc -> pgx -> PostgreSQL 17
    JWT HS256 + cookie HttpOnly + CSRF + BCrypt + rate limiting
    migrations V1/V2 + histórico compatível com Flyway
```

## Componentes

| Componente | Tecnologia | Responsabilidade |
|---|---|---|
| frontend | React 19, TypeScript, Vite 8, React Router 7 | Site público e painel administrativo |
| cliente HTTP | Axios | Chamadas REST com cookies e CSRF |
| frontend web server | Nginx Alpine | Arquivos estáticos e fallback SPA |
| backend | Go, Gin, pgx, sqlc | APIs REST, autenticação, autorização e persistência |
| autenticação | JWT HS256, cookie HttpOnly, BCrypt | Sessão administrativa stateless |
| banco | PostgreSQL 17 | Persistência da aplicação |
| migrações | SQL versionado e histórico `flyway_schema_history` | Evolução compatível do schema |
| proxy | Nginx Alpine | Roteamento, headers e compressão |
| TLS | Caddy | Certificados e HTTPS no overlay de produção |
| orquestração | Docker Compose | Rede privada, health checks e volumes persistentes |

## Estrutura principal

```text
braganca-tech/
├── backend-go/
│   ├── cmd/api/                 # inicialização, rotas e graceful shutdown
│   ├── docs/                    # OpenAPI e Swagger UI
│   ├── internal/
│   │   ├── config/
│   │   ├── database/
│   │   ├── handler/
│   │   ├── middleware/
│   │   ├── model/
│   │   ├── repository/
│   │   └── security/
│   ├── migrations/              # runner Go e SQL Flyway versionado
│   └── tests/
├── frontend/
├── deployment/Caddyfile
├── nginx/default.conf
├── docker-compose.yml
├── docker-compose.prod.yml
└── ops/backup-postgres.sh
```

## Frontend

- React Router define páginas públicas, detalhe de projeto, contato e painel protegido.
- `services/api.ts` centraliza chamadas Axios e os tipos das respostas.
- O formulário de contato valida os campos e envia dados à API.
- O tema claro/escuro respeita a preferência salva ou a do sistema.
- O build gera `sitemap.xml` e `robots.txt` usando `VITE_SITE_URL`.
- `/admin/login` autentica a pessoa administradora; rotas `/admin/*` usam guard de sessão.
- Operações mutáveis enviam cookies e o cabeçalho `X-XSRF-TOKEN`.

## Backend Go

```text
Gin handler -> DTO validado -> repository tipado -> pgx -> PostgreSQL
```

- DTOs de entrada/saída preservam os contratos HTTP e evitam expor dados internos.
- Erros de validação e domínio são convertidos em respostas JSON padronizadas.
- O OpenAPI é servido em `/api-docs`; Swagger UI em `/swagger-ui.html`.
- JWT HS256 expira em 30 minutos e é armazenado no cookie `BT_SESSION`, `HttpOnly`,
  `SameSite=Strict`, com escopo `/api`.
- O bootstrap opcional cria o primeiro administrador com senha BCrypt; não há cadastro
  público nem credenciais padrão.
- `GET /api/auth/csrf` fornece token; operações de escrita exigem `X-XSRF-TOKEN`,
  inclusive o envio público de contato.
- Rate limiting por IP limita tentativas de login e envios de contato. O proxy confiável
  é configurado por `TRUSTED_PROXY_CIDRS`; os contadores em memória são limitados e
  reiniciam quando o processo reinicia.
- Logs estruturados, timeouts HTTP, recovery e graceful shutdown são configurados no
  processo Go.

## Banco e migrações

O volume Compose `postgres_data` mantém os dados. As migrações originais permanecem
versionadas em `backend-go/migrations/sql`:

- `V1__create_initial_schema.sql`: tabelas, relações e índices da aplicação.
- `V2__seed_initial_data.sql`: perfil, serviços e tecnologias iniciais.

O runner Go serializa a aplicação de versões com advisory lock, valida o checksum
Flyway e registra a execução em `flyway_schema_history`. Versões que já constam no
histórico não são reaplicadas. A tabela e seus registros existentes são preservados.
Os testes que recriam schema usam apenas PostgreSQL descartável.

PostgreSQL não publica porta no host e só é acessível pela rede privada do Compose.

## Rotas

Públicas:

- `GET /api/status`
- `GET /api/public/profile`
- `GET /api/public/projects`, `/featured` e `/{id}`
- `GET /api/public/technologies`
- `GET /api/public/services`
- `GET /api/public/experiences`
- `POST /api/public/contacts`
- `GET /api/auth/csrf`, `POST /api/auth/login`, `GET /api/auth/me`,
  `POST /api/auth/refresh` e `POST /api/auth/logout`

Administrativas, protegidas por autenticação e autorização:

- `/api/admin/dashboard`
- CRUD `/api/admin/projects`
- CRUD `/api/admin/technologies`
- CRUD `/api/admin/services`
- CRUD `/api/admin/experiences`
- `PUT /api/admin/profile`
- `GET /api/admin/contacts`, `PUT /api/admin/contacts/{id}/read`,
  `DELETE /api/admin/contacts/{id}`

## Infraestrutura

- Nginx publica `HTTP_PORT` (padrão 8080) e encaminha API e documentação ao Go.
- Caddy termina TLS nas portas 80/443 no overlay de produção; Nginx fica limitado
  ao endereço local.
- Os containers usam a rede privada `braganca-network`; PostgreSQL usa volume persistente.
- O backend Go e o frontend usam imagens Docker multi-stage.
- PostgreSQL e frontend têm health checks no Compose.
- Segredos locais ficam em `.env`, ignorado pelo Git; exemplos não contêm credenciais reais.
- `ops/backup-postgres.sh` cria dumps locais com retenção configurável. Cópia externa e
  validação de restauração precisam ser configuradas no ambiente de hospedagem.
