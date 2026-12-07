# Mapeamento do banco de dados

## Histórico atual

| Migração | Conteúdo |
|---|---|
| `V1__create_initial_schema.sql` | cria todas as oito tabelas, relação N:N e índices |
| `V2__seed_initial_data.sql` | cria perfil institucional, seis serviços e nove tecnologias iniciais |

O Go não deve executar novamente `V1` ou `V2`. Deve usar o schema já criado pelo Flyway Java.

## Tabelas e campos

### users

- `id BIGSERIAL PRIMARY KEY`
- `name VARCHAR(100) NOT NULL`
- `email VARCHAR(180) NOT NULL UNIQUE`
- `password VARCHAR(255) NOT NULL`
- `role VARCHAR(30) NOT NULL`
- `active BOOLEAN NOT NULL DEFAULT TRUE`
- `created_at/updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`

### profile

- `id BIGINT PRIMARY KEY`
- campos textuais: `company_name`, `slogan`, `description`, `about`
- contatos: `email`, `phone`, `linkedin_url`, `github_url`, `logo_url`
- timestamps
- Aplicação usa o registro id=1.

### projects

- `id BIGSERIAL PRIMARY KEY`
- dados: título, descrição, descrição detalhada e URLs
- `category VARCHAR(80)`
- `featured`, `display_order`, `active`
- timestamps

### technologies

- `id BIGSERIAL PRIMARY KEY`
- nome, categoria, ícone, ordem e ativo

### project_technologies

- `project_id BIGINT` referenciando `projects(id)` com cascata
- `technology_id BIGINT` referenciando `technologies(id)` com cascata
- chave primária composta

### services

- `id BIGSERIAL PRIMARY KEY`
- nome, descrição, ícone, ordem e ativo

### experiences

- `id BIGSERIAL PRIMARY KEY`
- empresa, cargo, descrição, datas, flag atual e ordem

### contacts

- `id BIGSERIAL PRIMARY KEY`
- nome, e-mail, assunto, mensagem, flag lida e timestamp

## Índices

- `idx_projects_featured` em `(featured, active)`
- `idx_projects_category` em `(category)`
- `idx_technologies_category` em `(category)`
- `idx_contacts_read` em `(read)`
- índices implícitos de PK e UNIQUE de e-mail.

## Regras de persistência

- JPA usa `ddl-auto=validate`; não altera o schema.
- Projetos usam lazy loading N:N, com tecnologias na resposta.
- CRUD de projeto resolve e substitui o conjunto de tecnologias em transação.
- Exclusão de projeto ou tecnologia remove relações por cascata no banco.
- Exclusão de contato/projeto/tecnologia/serviço/experiência exige existência prévia.
- Perfil é tratado como singleton.
- Contatos são sempre criados com `read=false`.
- Timestamps são gerados pela aplicação JPA/PostgreSQL conforme a entidade.

## Mapeamento para implementação Go

Go deve trabalhar com pgx e sqlc sobre nomes e tipos existentes. Consultas tipadas devem preservar:

- tipos PostgreSQL (`BIGSERIAL`, `TEXT`, `VARCHAR`, `BOOLEAN`, `DATE`, `TIMESTAMPTZ`);
- PKs, constraints e relações;
- paginação e ordenações;
- dados existentes;
- histórico Flyway.

Não serão necessárias migrações na Fase 2 se o schema existente estiver íntegro.
