# Relatório da Fase 10 — Remoção do backend Java

**Resultado:** backend e stack Compose locais operam exclusivamente com Go. O container
e a imagem específicos do backend Java foram removidos. A implantação em VPS/HTTPS não
foi executada.

## Arquivos removidos

- Árvore `backend/`: `pom.xml`, Dockerfile, fontes e testes Java, configurações Spring
  Boot e diretório de migrações antigo.
- `.vscode/settings.json`, que continha configuração da extensão Java.
- `docker-compose.java-rollback.yml` e `nginx/default.java.conf`.
- Scripts de comparação Java da Fase 7 em `backend-go/tests/phase7/`.
- Container `braganca-tech-backend` e imagem `braganca-tech-backend:latest`.

As migrações `V1__create_initial_schema.sql` e `V2__seed_initial_data.sql` foram movidas
para `backend-go/migrations/sql/`; não foram editadas nem reaplicadas ao banco principal.

## Arquivos modificados

- Compose: `docker-compose.yml`, `docker-compose.prod.yml`.
- Proxy: `nginx/default.conf`, com API, health, OpenAPI e Swagger encaminhados a Go.
- Go: inicialização/configuração, runner de migrações e testes do runner.
- OpenAPI e testes de documentação: `backend-go/docs/openapi.yaml` e
  `backend-go/internal/handler/docs_test.go`.
- Documentação e ambiente: `README.md`, `ARCHITECTURE.md`, `backend-go/README.md`,
  `.env.example`, `.env.production.example` e `.gitignore`.
- Avisos históricos: `migration/INVENTORY.md`, `migration/MIGRATION_PLAN.md` e
  `migration/PHASE9_CONTROLLED_SWITCH_REPORT.md`, para não apresentar o rollback Java
  histórico como procedimento ainda disponível.

Os arquivos do frontend não foram alterados como parte da Fase 10.

## Dependências e migrações

Removidas do backend da aplicação: Java, Spring Boot, Maven, Spring Data/JPA,
Spring Security, SpringDoc e a execução de Flyway pela JVM. O backend usa Gin para HTTP,
pgx para PostgreSQL, JWT para sessões, `x/crypto` para BCrypt, Zap para logs e Validator
para validar entradas.

**Compatibilidade Flyway:** os SQLs V1/V2, nomes, checksums e a tabela
`flyway_schema_history` foram preservados. Como não deve haver dependência operacional de
Java, um runner Go aplica futuras migrações versionadas e compatíveis, valida o histórico
e não reaplica versões registradas. O Flyway CLI não é mais o executor.

## Funcionalidades preservadas

- APIs públicas e administrativas, contratos HTTP, OpenAPI e Swagger UI.
- JWT, cookie `HttpOnly`, CSRF, BCrypt, autorização, rate limits e bootstrap configurável.
- CRUD de projetos, tecnologias, serviços, experiências, perfil e contatos.
- React, PostgreSQL, dados e histórico de migrações, Nginx, Docker Compose, Caddy e HTTPS.

## Testes e evidências

| Validação | Resultado | Evidência |
|---|---|---|
| Go | PASS — `go test -count=1 ./...`, exit code 0 | Pacotes Go com testes passaram; também foi executada integração com PostgreSQL descartável |
| Frontend | PASS — 5 arquivos, 13 testes | `npm test`, exit code 0 |
| Build frontend | PASS | `npm run build`, TypeScript e Vite; exit code 0 |
| Lint frontend | PASS | `npm run lint`, exit code 0 |
| E2E HTTP | PASS — 3 testes, 0 falhas | `node --test tests/phase10/public-api.test.mjs tests/phase10/auth-session.test.mjs tests/phase10/admin-crud.test.mjs`, exit code 0 |
| Fluxos E2E | PASS | API pública/contato e persistência; CSRF, login inválido/válido, sessão, refresh/logout; CRUD de projetos, tecnologias, serviços, experiências, perfil e contatos |
| Navegador | PASS — smoke/responsividade | Home, catálogo, login, dashboard e logout; viewport 390×844, sem overflow horizontal |
| Compose | PASS | Configuração de desenvolvimento e merge de produção validados; serviços são database, backend-go, frontend e nginx |
| Imagem Go | PASS | Build multi-stage concluído; imagem `braganca-tech-backend-go:latest`, 9.322.848 bytes |
| Stack principal | PASS | `docker compose up -d --build --remove-orphans`; Java removido, Go ativo e endpoints de saúde/públicos retornando HTTP 200 |
| Rotas através do Nginx | PASS — HTTP 200 | `/`, `/api/status`, `/actuator/health`, `/api/public/profile`, `/api-docs`, `/swagger-ui.html` |
| OpenAPI | PASS | Documento servido com HTTP 200 e rota CSRF presente |
| PostgreSQL principal | PASS — sem alteração | Antes/depois: V1 checksum `-1412279309`, V2 checksum `250777848`; contagens `users=1`, `profile=1`, `projects=0`, `technologies=9`, `services=6`, `experiences=0`, `contacts=2` |
| `git diff --check` | PASS | Exit code 0 |

O teste E2E foi executado em uma stack descartável com volume separado. Ao final, os
containers e arquivos temporários foram removidos sem `down -v`; o volume de teste foi
preservado. Nenhuma migração foi executada no banco principal.

**Memória Go:** snapshots de `docker stats` variaram de aproximadamente 3,5 MiB em
repouso a 7,0 MiB após as verificações de navegador e API.

## Auditoria de referências residuais

Não foram encontrados arquivos `*.java`, `pom.xml`, serviço Java no Compose, configuração
de proxy/rollback Java, workflow Java ou dependência Java nos builds do aplicativo.

Referências encontradas, mantidas intencionalmente e sem dependência operacional:

- Relatórios e plano de fases anteriores em `migration/` descrevem corretamente o estado
  histórico; os documentos principais agora o identificam como histórico.
- `V2__seed_initial_data.sql` mantém os registros de catálogo “Java” e “Spring Boot” para
  preservar dados e checksum da migração.
- `frontend/src/pages/ProjectsPage.test.ts` contém “Java” apenas como dado de fixture.
- `.github/modernize/java-upgrade/` é uma pasta local ignorada pelo Git, fora dos builds e
  deploys. Foi mantida por não ser arquivo rastreado nem configuração da aplicação.
- O daemon Docker ainda contém imagens base genéricas `maven:*`; não são imagens do
  projeto e não são usadas por containers ou Compose desta aplicação.

## Pendências e conclusão

- Não há `.env.production` com credenciais/domínio reais; por isso, Caddy, DNS, certificados
  e implantação em VPS não foram iniciados. O merge Compose de produção foi validado com
  valores de exemplo e CIDR de proxy de teste.
- Não existe diretório `.github/workflows` neste repositório para revisar.
- As referências históricas e dados de catálogo listados acima não representam código,
  dependência ou serviço Java operacional.

**Conclusão:** a aplicação e a stack Compose local estão Go-only; backend Java, container,
imagem específica do projeto e caminhos de rollback foram removidos. Não foi identificada
dependência operacional de Java.
