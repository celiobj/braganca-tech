# Arquitetura efetivamente implementada — Fases 1 a 3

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

Spring Boot -> Spring Data JPA -> PostgreSQL 17
                   Flyway gerencia o schema
```

## Componentes e tecnologias

| Componente | Tecnologia | Responsabilidade |
|---|---|---|
| frontend | React 19, TypeScript, Vite 8, React Router 7 | Site público multipágina |
| cliente HTTP | Axios | Comunicação tipada com APIs REST |
| interface | CSS responsivo, Lucide React | Layout, ícones e acessibilidade |
| frontend-nginx | Nginx Alpine | Arquivos estáticos e fallback SPA |
| backend | Java 17, Spring Boot 3.5 | API REST |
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
│       └── service/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── scripts/generate-sitemap.mjs
│   └── Dockerfile
├── nginx/default.conf
├── docker-compose.yml
├── .env.example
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

## Fluxo do backend

```text
Controller -> DTO validado -> Service -> Repository -> Entity JPA -> PostgreSQL
```

- DTOs de entrada/saída evitam expor entidades JPA nos endpoints.
- Jakarta Validation valida requisições e um `RestControllerAdvice` trata erros de domínio
  e de validação.
- Consultas administrativas que listam projetos, serviços, tecnologias e contatos aceitam
  paginação do Spring Data.
- OpenAPI está disponível em `/api-docs`; Swagger UI em `/swagger-ui.html`.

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

Administrativas já expostas pela API:

- `/api/admin/dashboard`
- CRUD `/api/admin/projects`
- CRUD `/api/admin/technologies`
- CRUD `/api/admin/services`
- CRUD `/api/admin/experiences`
- `PUT /api/admin/profile`
- `GET /api/admin/contacts`, `PUT /api/admin/contacts/{id}/read`,
  `DELETE /api/admin/contacts/{id}`

As rotas administrativas ainda não estão protegidas por autenticação; isso pertence à Fase 4.

## Infraestrutura e configuração

- O cliente acessa Nginx pela porta `HTTP_PORT` (padrão `8080`).
- O proxy envia `/api/*`, `/api-docs`, `/swagger-ui/*` e `/actuator/*` ao backend.
- As demais rotas são encaminhadas ao Nginx do frontend, que aplica o fallback da SPA.
- Os containers usam a rede privada `braganca-network`; PostgreSQL tem volume persistente.
- O frontend e o backend usam builds multi-stage.
- PostgreSQL, backend e frontend têm health checks no Compose.
- Segredos de ambiente local ficam em `.env`, ignorado pelo Git; `.env.example` contém valores
  apenas de referência para execução local.
- `VITE_SITE_URL` deve ser substituído pela origem pública real no build de produção para que o
  sitemap gerado contenha URLs corretas.

## Segurança e limites atuais

- O Nginx aplica headers básicos de segurança.
- A configuração CORS do backend permite origens de desenvolvimento local.
- O banco não é publicado externamente.
- Login JWT, autorização das rotas administrativas, controle de tentativas e limitação de
  requisições no formulário ainda não foram implementados.
- HTTPS e configuração de produção para VPS ainda estão pendentes.

## Próximas fases

1. Fase 4: painel administrativo, autenticação JWT e proteção efetiva das APIs administrativas.
2. Fase 5: ampliar testes e revisar responsividade, acessibilidade, desempenho e segurança.
3. Fase 6: configuração de produção, HTTPS, backup e implantação em VPS.
