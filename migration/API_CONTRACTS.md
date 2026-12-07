# Contratos das APIs existentes

## Convenções gerais

- JSON em requisições e respostas.
- Autenticação administrativa: cookie `BT_SESSION` ou cabeçalho Authorization Bearer; a aplicação frontend usa cookie.
- Operações mutáveis exigem `X-XSRF-TOKEN` quando o CSRF está ativo.
- Respostas paginadas seguem o formato Spring `Page` para projetos, tecnologias, serviços e contatos.
- Erros conhecidos usam JSON com `timestamp`, `code`, `message` e, em validação, `fields`.
- IDs de entidade são `Long`.

## APIs públicas

| Método | Caminho | Entrada | Resposta | Status relevantes |
|---|---|---:|---|---|
| GET | `/api/public/profile` | — | `ProfileResponse` | 200, 404 |
| GET | `/api/public/projects` | — | `ProjectResponse[]` | 200 |
| GET | `/api/public/projects/featured` | — | `ProjectResponse[]` | 200 |
| GET | `/api/public/projects/{id}` | id na URL | `ProjectResponse` | 200, 404 |
| GET | `/api/public/technologies` | — | `TechnologyResponse[]` | 200 |
| GET | `/api/public/services` | — | `ServiceResponse[]` | 200 |
| GET | `/api/public/experiences` | — | `ExperienceResponse[]` | 200 |
| POST | `/api/public/contacts` | `ContactRequest` | `MessageResponse("Mensagem enviada com sucesso")` | 201, 400, 429 |

Ordenações observadas:

- Projetos ativos: `displayOrder` ascendente, depois `createdAt` descendente.
- Projetos em destaque: filtros de ativo/destaque, mesma ordenação.
- Tecnologias públicas e serviços públicos: `displayOrder`, depois nome.
- Experiências: `displayOrder`, depois id.
- Contatos admin: `createdAt` descendente.
- Tecnologias de um projeto: nome ascendente.

## Autenticação

| Método | Caminho | Entrada | Resposta/efeito |
|---|---|---|---|
| GET | `/api/auth/csrf` | — | `{ "token": "..." }` |
| POST | `/api/auth/login` | `LoginRequest` | `AuthResponse`, cookie `BT_SESSION` |
| GET | `/api/auth/me` | sessão válida | `AdminResponse` |
| POST | `/api/auth/refresh` | sessão válida | novo `AuthResponse` e novo cookie |
| POST | `/api/auth/logout` | — | 204 e cookie expirado |

`LoginRequest`: `email`, `password`.

`AuthResponse`: `{ user: { email, name, role }, expiresAt }`.
`AdminResponse`: `{ email, name, role }`.

Login válido retorna HTTP 200. Credenciais inválidas usam 401. O JWT não aparece no corpo.

## Administração

Todas as rotas exigem papel `ROLE_ADMIN`.

| Método | Caminho | Entrada | Resposta |
|---|---|---|---|
| GET | `/api/admin/dashboard` | — | contagens de projetos, tecnologias, serviços, mensagens e não lidas |
| GET | `/api/admin/projects` | parâmetros Spring Pageable | página de projetos |
| POST | `/api/admin/projects` | `ProjectRequest` | projeto criado, 201 |
| PUT | `/api/admin/projects/{id}` | id + `ProjectRequest` | projeto atualizado |
| DELETE | `/api/admin/projects/{id}` | id | 204 |
| GET | `/api/admin/technologies` | Pageable | página de tecnologias |
| POST | `/api/admin/technologies` | `TechnologyRequest` | tecnologia criada, 201 |
| PUT | `/api/admin/technologies/{id}` | id + `TechnologyRequest` | tecnologia atualizada |
| DELETE | `/api/admin/technologies/{id}` | id | 204 |
| GET | `/api/admin/services` | Pageable | página de serviços |
| POST | `/api/admin/services` | `ServiceRequest` | serviço criado, 201 |
| PUT | `/api/admin/services/{id}` | id + `ServiceRequest` | serviço atualizado |
| DELETE | `/api/admin/services/{id}` | id | 204 |
| GET | `/api/admin/experiences` | — | lista de experiências |
| POST | `/api/admin/experiences` | `ExperienceRequest` | experiência criada, 201 |
| PUT | `/api/admin/experiences/{id}` | id + `ExperienceRequest` | experiência atualizada |
| DELETE | `/api/admin/experiences/{id}` | id | 204 |
| PUT | `/api/admin/profile` | `ProfileRequest` | perfil atualizado/criado |
| GET | `/api/admin/contacts` | Pageable | página de contatos |
| PUT | `/api/admin/contacts/{id}/read` | id | contato marcado como lido |
| DELETE | `/api/admin/contacts/{id}` | id | 204 |

## Endpoints auxiliares e documentação

- `GET /api/status`: `{ application: "BRAGANCA TECH", status: "operational" }`.
- `GET /actuator/health`: actuator de saúde do Spring.
- `GET /api-docs` e `/v3/api-docs/**`.
- `GET /swagger-ui.html` e `/swagger-ui/**`.
- Em produção, OpenAPI e Swagger são desabilitados.

## Paginação

O frontend solicita `page=0&size=100` nos projetos, tecnologias, serviços e contatos administrativos.
Campos Spring observados incluem `content`, `pageable`, `totalElements`, `totalPages`, `number`, `size`, `first`, `last`, `numberOfElements` e `empty`.
