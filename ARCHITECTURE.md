# Arquitetura implementada — Fases 1 a 5 e preparação de produção

## Visão geral

A aplicação segue uma arquitetura monolítica modular em containers. O Nginx recebe o
tráfego HTTP e encaminha a API ao backend e as páginas ao frontend:

```text
Navegador
  |
  v
Nginx (:8080)
  |-- /api/*, /api-docs, /swagger-ui/*, /actuator/* -> Spring Boot (:8080)
  `-- demais rotas -> Nginx frontend (:8081)
                         |
                         v
                   React SPA

React SPA: páginas públicas + painel administrativo protegido

Spring Security: cookie JWT + CSRF -> Controllers -> Services
                                              -> Spring Data JPA -> PostgreSQL 17
                   Flyway gerencia o schema
```

## Componentes e tecnologias

| Componente | Tecnologia | Responsabilidade |
|---|---|---|
| frontend | React 19, TypeScript, Vite 8, React Router 7 | Site público multipágina |
| cliente HTTP | Axios | Comunicação tipada com APIs REST |
| interface | CSS responsivo, Lucide React | Layout, ícones e acessibilidade |
| frontend-nginx | Nginx Alpine | Arquivos estáticos e fallback SPA |
| backend | Java 17, Spring Boot 3.5, Spring Security | API REST, autenticação e autorização |
| autenticação | JWT HS256, cookie HttpOnly, BCrypt | Sessão administrativa stateless |
| persistência | Spring Data JPA, PostgreSQL 17 | Dados da aplicação |
| migrações | Flyway | Evolução e carga inicial do schema |
| proxy de entrada | Nginx Alpine | Proxy reverso e headers básicos |
| orquestração | Docker Compose | Rede, health checks e volume persistente |

## Estrutura principal

```text
braganca-tech/
├── backend/
│   └── src/main/java/com/bragancatech/
│       ├── config/
│       ├── controller/
│       ├── dto/
│       ├── entity/
│       ├── exception/
│       ├── mapper/
│       ├── repository/
│       ├── security/
│       └── service/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/       # tema e estado de autenticação administrativa
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── scripts/generate-sitemap.mjs
│   └── Dockerfile
├── nginx/default.conf
├── docker-compose.yml
├── docker-compose.prod.yml
├── deployment/Caddyfile
├── ops/backup-postgres.sh
├── .env.example
├── .env.production.example
├── ARCHITECTURE.md
└── README.md
```

## Fluxo do frontend

- React Router define as páginas de início, sobre, serviços, tecnologias, projetos, detalhes
  do projeto, contato e página não encontrada.
- `services/api.ts` centraliza chamadas Axios aos endpoints públicos e seus tipos de resposta.
- `useResource` controla estados de carregamento/erro e cancela requisições ao desmontar páginas.
- Componentes de estado exibem carregamento e falhas da API; dados de portfólio não são
  substituídos por projetos fictícios.
- O portfólio filtra localmente os projetos recebidos por categoria e tecnologia.
- O formulário de contato valida os campos no navegador e envia os dados ao backend.
- `ThemeProvider` inicializa pela preferência salva ou pelo tema do sistema e persiste a escolha
  no localStorage.
- Títulos, descrições e Open Graph são atualizados por rota. O build gera `sitemap.xml` e
  `robots.txt` usando a origem absoluta configurada em `VITE_SITE_URL`.
- `/admin/login` autentica o administrador; rotas `/admin/*` passam pelo guard de sessão
  e usam um layout próprio, separado da navegação pública.
- Páginas e módulos administrativos são carregados sob demanda com `React.lazy` e `Suspense`,
  mantendo o código do painel fora do bundle inicial.
- A camada Axios envia cookies com credenciais e busca um token CSRF antes de cada operação
  mutável (`POST`, `PUT`, `PATCH` e `DELETE`).
- O painel permite manter projetos, tecnologias, serviços, experiências, perfil institucional
  e mensagens (leitura e exclusão); o dashboard apresenta contagens da API.

## Fluxo do backend

```text
Controller -> DTO validado -> Service -> Repository -> Entity JPA -> PostgreSQL
```

- DTOs de entrada/saída evitam expor entidades JPA nos endpoints.
- Jakarta Validation valida requisições e um `RestControllerAdvice` trata erros de domínio
  e de validação; falhas de autenticação também têm resposta JSON padronizada.
- Consultas administrativas que listam projetos, serviços, tecnologias e contatos aceitam
  paginação do Spring Data.
- OpenAPI está disponível em `/api-docs`; Swagger UI em `/swagger-ui.html`.
- Spring Security mantém o backend stateless. O resource server valida JWT HS256 e resolve
  o token do cookie `BT_SESSION`; as APIs administrativas exigem `ROLE_ADMIN`.
- `POST /api/auth/login` autentica usando BCrypt e emite JWT de 30 minutos em cookie
  `HttpOnly`, `SameSite=Strict`, `Path=/api`; o JWT não é incluído no corpo JSON.
- `GET /api/auth/csrf` disponibiliza o token CSRF; escrita exige o cabeçalho
  `X-XSRF-TOKEN`, inclusive para `POST /api/public/contacts`.
- `IpRateLimitFilter` aplica janelas móveis por IP antes da validação CSRF: até 10 tentativas
  de login por minuto e 5 contatos por 10 minutos; excedentes recebem HTTP 429 e `Retry-After`.
- O filtro usa o `X-Real-IP` definido pelo proxy e mantém contadores em memória, limitados a
  50.000 chaves e com limpeza periódica; os contadores são reiniciados quando a aplicação
  reinicia. Em múltiplas instâncias do backend, é necessário substituir esse estado local por
  armazenamento compartilhado.
- `GET /api/auth/me` retorna a identidade autenticada; `POST /api/auth/refresh` emite
  outro JWT para uma sessão ainda válida; `POST /api/auth/logout` expira o cookie.
- Não há cadastro público. `AdminBootstrapRunner` cria o administrador inicial somente
  com `ADMIN_BOOTSTRAP_ENABLED=true`, valida as credenciais e grava senha com BCrypt.

## Banco de dados

O volume Docker `postgres_data` persiste os dados. As migrações:

- `V1__create_initial_schema.sql`: usuários, perfil, projetos, tecnologias, associação
  projeto-tecnologia, serviços, experiências, contatos e índices.
- `V2__seed_initial_data.sql`: perfil institucional, serviços e tecnologias iniciais.

PostgreSQL não publica uma porta no host e só é acessível na rede Docker privada.

## Rotas

Públicas:

- `GET /api/public/profile`
- `GET /api/public/projects`
- `GET /api/public/projects/featured`
- `GET /api/public/projects/{id}`
- `GET /api/public/technologies`
- `GET /api/public/services`
- `GET /api/public/experiences`
- `POST /api/public/contacts`
- `GET /api/auth/csrf`, `POST /api/auth/login`, `GET /api/auth/me`,
  `POST /api/auth/refresh` e `POST /api/auth/logout`

Administrativas já expostas pela API:

- `/api/admin/dashboard`
- CRUD `/api/admin/projects`
- CRUD `/api/admin/technologies`
- CRUD `/api/admin/services`
- CRUD `/api/admin/experiences`
- `PUT /api/admin/profile`
- `GET /api/admin/contacts`, `PUT /api/admin/contacts/{id}/read`,
  `DELETE /api/admin/contacts/{id}`

As rotas administrativas exigem JWT de administrador e protegem operações mutáveis por CSRF.

## Infraestrutura e configuração

- O cliente acessa Nginx pela porta `HTTP_PORT` (padrão `8080`).
- O overlay de produção termina TLS automaticamente no Caddy (portas 80/443), que encaminha
  tráfego ao Nginx; em produção, a porta publicada pelo Nginx fica restrita ao loopback.
- O proxy envia `/api/*`, `/api-docs`, `/swagger-ui/*` e `/actuator/*` ao backend.
- As demais rotas são encaminhadas ao Nginx do frontend, que aplica o fallback da SPA.
- Os containers usam a rede privada `braganca-network`; PostgreSQL tem volume persistente.
- O frontend e o backend usam builds multi-stage.
- PostgreSQL, backend e frontend têm health checks no Compose.
- Segredos de ambiente local ficam em `.env`, ignorado pelo Git; `.env.example` contém valores
  apenas de referência para execução local.
- `VITE_SITE_URL` deve ser substituído pela origem pública real no build de produção para que o
  sitemap gerado contenha URLs corretas.
- `docker-compose.prod.yml` ativa o perfil Spring `prod`, cookie seguro, CORS restrito e
  desativa Swagger/OpenAPI.
- `ops/backup-postgres.sh` cria dumps locais com retenção configurável; cópia off-site e teste
  de restauração ainda dependem da escolha do destino e da operação na VPS.

## Segurança e limites atuais

- O Nginx aplica headers básicos de segurança.
- A configuração CORS do backend permite origens de desenvolvimento local.
- O banco não é publicado externamente.
- A configuração de produção e HTTPS está preparada, mas depende de domínio/DNS e VPS reais.
- O backup local está preparado; retenção off-site e validação de restauração ainda estão pendentes.

## Próximas fases

1. Fase 6: concluir DNS/VPS, validar HTTPS e restauração, e configurar cópia off-site.
