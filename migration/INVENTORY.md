# Inventário do backend Java

> **Inventário histórico:** este documento descreve o backend anterior à migração e
> foi mantido como evidência. Java, Spring Boot e Maven não fazem parte do build ou
> da execução atuais; consulte `PHASE10_JAVA_REMOVAL_REPORT.md`.

## Contexto

- Aplicação: BRAGANÇA TECH.
- Backend: Java 17, Spring Boot 3.5.7.
- Persistência: Spring Data JPA e PostgreSQL.
- Migrações: Flyway.
- Segurança: Spring Security, JWT Nimbus HS256, BCrypt e CSRF.
- Embutimento: Maven (`pom.xml`) com build Docker multi-stage.

## Entidades JPA

| Entidade | Tabela | Campos principais | Comportamento |
|---|---|---|---|
| `User` | `users` | id, name, email, password, role, active, createdAt, updatedAt | pré-criação e pré-atualização geram timestamps |
| `Profile` | `profile` | id, companyName, slogan, description, about, email, phone, linkedinUrl, githubUrl, logoUrl, timestamps | entidade com chave fixa id=1 |
| `Project` | `projects` | dados comerciais, flags featured/active, displayOrder, timestamps | relacionamento lazy N:N com tecnologias |
| `Technology` | `technologies` | name, category, icon, displayOrder, active | pode estar associada a projetos |
| `ServiceItem` | `services` | name, description, icon, displayOrder, active | — |
| `Experience` | `experiences` | company, position, description, startDate, endDate, current, displayOrder | — |
| `Contact` | `contacts` | name, email, subject, message, read, createdAt | pré-criação gera timestamp |

## DTOs

`ApiDtos` contém records de entrada e saída para perfil, tecnologias, serviços, experiências, projetos, contatos, dashboard e mensagens.

Regras de validação observadas:

- Strings obrigatórias usam `@NotBlank`.
- Limites usam `@Size`.
- E-mails usam `@Email`.
- Inteiros obrigatórios usam `@NotNull`.
- `ProjectRequest.technologyIds` é uma lista opcional de IDs não nulos.
- Datas de experiência são `LocalDate`.
- Timestamps de contato são `Instant`.

`AuthDtos` contém `LoginRequest`, `AdminResponse`, `AuthResponse` e `CsrfResponse`.
O login exige e-mail válido, senha não vazia e tamanho máximo de 72 bytes.

## Controllers

- `PublicController`: perfil, projetos públicos, destaque, detalhe, tecnologias, serviços, experiências e contato público.
- `AuthController`: CSRF, login, identidade atual, refresh e logout.
- `AdminCatalogController`: dashboard, CRUD de tecnologias, serviços e experiências e atualização do perfil.
- `AdminProjectController`: CRUD de projetos.
- `AdminContactController`: listagem, marcação de leitura e exclusão de contatos.
- `ApiStatusController`: status operacional simples em `/api/status`.

## Services

- `AuthService`: autentica, normaliza e-mail, valida limite de 72 bytes, cria JWT de 30 minutos e renova sessão.
- `ProjectService`: consultas públicas/admin, CRUD e resolução de tecnologias associadas.
- `TechnologyService`: consultas públicas/admin e CRUD.
- `ServiceService`: consultas públicas/admin e CRUD.
- `ExperienceService`: listagem, CRUD e ordenação.
- `ProfileService`: leitura do registro id=1 e criação/atualização desse registro.
- `ContactService`: criação não lida, listagem paginada, marcação como lida e exclusão.
- `DashboardService`: contagens totais e de mensagens não lidas.

## Repositories

- `UserRepository`: busca exata/ignorando caixa, existência por e-mail e existência de administrador ativo.
- `ProjectRepository`: projetos ativos, destaques e busca pública por id.
- `TechnologyRepository`: tecnologias públicas ordenadas.
- `ServiceRepository`: serviços públicos ordenados.
- `ExperienceRepository`: experiências ordenadas por `displayOrder` e id.
- `ContactRepository`: contatos por data decrescente e contagem não lida.
- `ProfileRepository`: operações JPA padrão.

## Mapper e exceções

- `DtoMapper` converte entidades em DTOs sem exposição direta das entidades.
- Tecnologias de projetos são ordenadas pelo nome na resposta.
- `ResourceNotFoundException` representa recursos inexistentes.
- `GlobalExceptionHandler` padroniza JSON para recurso não encontrado, validação e falha de autenticação.

## Configuração e infraestrutura

Dependências Maven relevantes: Web, Actuator, Validation, Security, OAuth2 Resource Server, JPA, Flyway, PostgreSQL, SpringDoc OpenAPI e H2 apenas para testes.

Configuração central em `application.yml` e `application-prod.yml`:

- Porta 8080.
- Datasource PostgreSQL via variáveis.
- JPA `ddl-auto=validate`.
- Flyway habilitado.
- Secret, issuer e cookie seguro por ambiente.
- CORS por lista de origens.
- Bootstrap administrativo controlado por propriedade.
- SpringDoc disponível localmente e desabilitado no perfil `prod`.

Docker Compose mantém PostgreSQL privado, backend Java, frontend e Nginx. PostgreSQL usa volume `postgres_data`.

## Cobertura de testes existente

Há testes para bootstrap administrativo, CORS, contato público, autorização administrativa, CSRF, resolução do cookie JWT, rate limiting, login JWT e senhas fora do limite BCrypt.

A cobertura atual não substitui testes comparativos, integração completa com PostgreSQL nem testes E2E de todas as rotas.
