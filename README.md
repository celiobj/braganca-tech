# BRAGANÇA TECH

Portfólio profissional e plataforma de apresentação de serviços da BRAGANÇA TECH.

## Estado atual

Este repositório contém a infraestrutura e a estrutura inicial da Fase 1:

- React 19 com Vite e TypeScript no frontend.
- Spring Boot 3.5 com Java 17 no backend.
- PostgreSQL 17.
- Nginx como proxy reverso e servidor do frontend.
- Docker Compose para executar toda a aplicação.
- Flyway preparado para migrações futuras.

## Pré-requisitos

- Docker Desktop com Docker Compose.
- Opcional para desenvolvimento fora do Docker: Node.js 25+, Java 17 e Maven.

## Executar com Docker

1. Copie o arquivo de ambiente:

   ```powers
   Copy-Item .env.example .env
   ```

2. Construa e inicie todos os serviços:

   ```powers
   docker compose up -d --build
   ```

3. Acesse:

   - Aplicação: http://localhost:8080
   - API de status: http://localhost:8080/api/status
   - Saúde do backend: http://localhost:8080/actuator/health
   - Swagger/OpenAPI: http://localhost:8080/swagger-ui.html

Para acompanhar os logs:

```powers
docker compose logs -f
```

Para parar os containers:

```powers
docker compose down
```

Para remover também o volume persistente do banco:

```powers
docker compose down -v
```
