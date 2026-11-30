# Arquitetura efetivamente implementada — Fase 1

## Visão geral

A Fase 1 implementa uma aplicação monolítica modular em containers, preparada para evoluir incrementalmente:

```text
Cliente HTTP
  |
  v
Nginx externo (:8080)
  |-- /api/*      -> Spring Boot (:8080)
  |-- /actuator/* -> Spring Boot (:8080)
  `-- /*          -> frontend Nginx (:8081)
                         |
                         v
                    arquivos estáticos React

Spring Boot
  |-- PostgreSQL JDBC
  |-- Flyway
  `-- Spring Data JPA
           |
           v
      PostgreSQL 17
```

## Componentes

| Componente | Tecnologia | Função |
|---|---|---|
| frontend | React 19, Vite 8, TypeScript | Interface inicial da aplicação |
| frontend-nginx | Nginx Alpine | Entrega dos arquivos estáticos e fallback SPA |
| backend | Java 17, Spring Boot 3.5 | API REST e futura camada de domínio |
| database | PostgreSQL 17 Alpine | Persistência |
| nginx | Nginx Alpine | Entrada HTTP única, proxy de API e arquivos |

## Estrutura criada

```text
braganca-tech/
├── backend/
│   ├── src/main/java/com/bragancatech/
│   │   ├── BragancaTechApplication.java
│   │   └── controller/ApiStatusController.java
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── nginx/
│   └── default.conf
├── docker-compose.yml
├── .env.example
├── README.md
└── .gitignore
```

## Comunicação

- O cliente acessa somente o Nginx na porta definida por `HTTP_PORT`, cujo padrão é `8080`.
- `/api/*` é encaminhado ao backend Spring Boot.
- `/actuator/*` é encaminhado ao backend para health checks.
- Demais caminhos são encaminhados ao container frontend.
- Os containers se comunicam por uma rede Docker privada chamada `braganca-network`.
- PostgreSQL não publica porta no host nesta Fase 1.

## Configuração

- Variáveis do banco e porta HTTP são fornecidas pelo arquivo `.env`.
- `.env.example` documenta o formato esperado.
- O backend recebe URL, usuário e senha do PostgreSQL por variáveis de ambiente.
- O datasource usa o nome interno `database` como host dentro da rede Docker.
- A configuração principal do Spring está em `backend/src/main/resources/application.yml`.

## Persistência e migrações

- PostgreSQL usa o volume Docker `postgres_data`.
- Flyway está configurado no backend.
- Migrações efetivas: `V1__create_initial_schema.sql` e `V2__seed_initial_data.sql`.
- Foram criadas tabelas para perfil, projetos, tecnologias, relação projeto-tecnologia,
  serviços, experiências, contatos e usuários.
- Dados iniciais institucional, de serviços e tecnologias são carregados por Flyway.

## Docker

- O frontend usa build multi-stage: Node para compilar o Vite e Nginx para servir `dist`.
- O backend usa build multi-stage: Maven para gerar o JAR e Java 17 JRE para executá-lo.
- PostgreSQL usa health check com `pg_isready`.
- Backend e frontend possuem health checks no Docker Compose.
- Os containers usam `restart: unless-stopped`.

## Endpoints efetivos da Fase 1

| Método | Caminho | Resposta |
|---|---|---|
| GET | `/api/status` | Identificação e estado operacional da API |
| GET | `/actuator/health` | Estado de saúde do Spring Boot |
| GET | `/` | Landing page inicial em React |

## Arquitetura implementada na Fase 2

O backend passou a utilizar uma organização em camadas:

```text
Controller
  -> Service
  -> Repository
  -> Entity JPA
  -> PostgreSQL
```

Os DTOs são registros Java usados como contratos de entrada e saída. As entidades JPA não
são expostas diretamente pelos endpoints. Erros REST são normalizados por um handler global.

### Mapeamento principal

- `entity/`: perfil, usuário, projeto, tecnologia, serviço, experiência e contato.
- `repository/`: acesso Spring Data JPA e consultas ordenadas/paginadas.
- `service/`: regras de aplicação e conversão dos contratos REST.
- `controller/`: APIs públicas e administrativas.
- `dto/`: payloads validados com Jakarta Validation.
- `mapper/`: conversão explícita entre entidades e respostas.
- `exception/`: exceções de domínio e respostas padronizadas.
- `config/`: CORS básico permitido para desenvolvimento.

### APIs implementadas

Públicas:

- `GET /api/public/profile`
- `GET /api/public/projects`
- `GET /api/public/projects/featured`
- `GET /api/public/projects/{id}`
- `GET /api/public/technologies`
- `GET /api/public/services`
- `GET /api/public/experiences`
- `POST /api/public/contacts`

Administrativas para CRUD e consulta:

- `/api/admin/dashboard`
- `/api/admin/projects`
- `/api/admin/technologies`
- `/api/admin/services`
- `/api/admin/experiences`
- `/api/admin/profile`
- `/api/admin/contacts`

### Documentação

- OpenAPI JSON: `/api-docs`
- Interface Swagger: `/swagger-ui.html`

## Segurança efetiva nesta fase

- Banco isolado da rede de acesso público.
- Usuário e senha não são armazenados em código; devem ser fornecidos por ambiente.
- Nginx adiciona headers básicos de segurança.
- Os arquivos `.env` locais são ignorados pelo Git.

Na Fase 2, os endpoints administrativos ainda não possuem autenticação JWT. A proteção
por Spring Security e cookies seguros será implementada na Fase 4.

## Evolução arquitetural prevista

As futuras fases irão adicionar:

1. Layout público completo e integração com a API.
2. Spring Security, JWT, autenticação administrativa e CRUD protegido.
3. Testes automatizados e refinamento.
4. Configuração dedicada de produção e preparação para HTTPS.
