# Plano de migração auditado

> **Plano histórico:** as descrições de fases e a arquitetura Java abaixo refletem o
> estado anterior à migração. A Fase 10 foi concluída na stack local; consulte
> `PHASE10_JAVA_REMOVAL_REPORT.md` para o estado e as validações atuais.

## Resultado da Fase 1

A auditoria do código existente está registrada nos documentos desta pasta. O backend Java é monolítico modular e não há indicação de funcionalidades fora do inventory.

Principais contratos a preservar:

- 19 rotas operacionais específicas (incluindo status, autenticação e CRUD).
- Nomes JSON dos DTOs atuais.
- Cookie e CSRF compatíveis com o frontend Axios.
- JWT HS256, 30 minutos e role ADMIN.
- Schema PostgreSQL existente e dados.
- Docker Compose, Nginx, health check e produção HTTPS.

## Decisões obrigatórias antes da Fase 2

1. Não iniciar Go antes da aprovação deste inventário.
2. Não modificar ou remover o backend Java.
3. Não executar `V1`/`V2` novamente.
4. Manter a aplicação Java disponível como referência e rollback.
5. Preservar os endpoints auxiliares `/api/status`, `/actuator/health`, `/api-docs` e `/swagger-ui.html`.
6. Implementar o Go em pasta separada `backend-go/`.

## Sequenciamento aprovado

### Fase 2 — Fundação Go

- Criar estrutura modular solicitada.
- Configurar Gin, variáveis, pgx, logs, timeouts, recovery e graceful shutdown.
- Criar health check compatível.
- Criar Dockerfile multi-stage sem incluir ferramentas desnecessárias no runtime.

### Fase 3 — Persistência

- Mapear schema existente em pgx/sqlc.
- Implementar consultas, CRUD, relações, paginação e transações.
- Adicionar apenas migrações incrementais legítimas.
- Executar testes de integração PostgreSQL.

### Fase 4 — APIs

- Reproduzir rotas públicas, autenticação e administração.
- Preservar JSON, códigos HTTP, erros e validações.
- Não expor entidades internas.

### Fase 5 — Segurança

- Implementar JWT/cookie/CSRF/autorizações.
- Implementar BCrypt compatível.
- Criar rate limiting seguro com limite de memória e proxies confiáveis.
- Reimplementar bootstrap administrativo.

### Fase 6 — Documentação e testes

- Publicar OpenAPI.
- Cobrir unitariamente services, validações e segurança.
- Cobrir integração com PostgreSQL, controllers, autenticação e CRUD.

### Fase 7 — Comparação Java x Go

- Executar ambos sobre banco de teste equivalente.
- Comparar JSON, códigos, validações, autenticação, CSRF e erros.
- Executar k6 e medir recursos sob condições iguais.
- Somente aprovar com equivalência crítica e sem regressão de segurança.

### Fase 8 — Compatibilidade frontend

- Não modificar frontend.
- Validar páginas públicas, contato, login, painel, CRUD e logout.

### Fase 9 — Troca controlada

- Fazer backup restaurável.
- Registrar rollback Java.
- Alterar Compose/Nginx incrementalmente.
- Validar dados e fluxos.
- Manter Java disponível.

### Fase 10 — Remoção Java

- Remover Java somente após aprovação definitiva.
- Atualizar Compose, Nginx, README, arquitetura e deploy.

## Gates de aprovação

Nenhuma fase avança com erro crítico pendente. A troca do Java é bloqueada até que sejam concluídos:

- testes comparativos;
- testes de integração;
- testes de segurança;
- teste E2E do frontend;
- benchmark com evidências;
- backup/restauração verificados;
- decisão explícita do responsável.
