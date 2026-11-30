# BRAGANÇA TECH

Portfólio profissional e plataforma de apresentação de serviços da BRAGANÇA TECH.

## Estado atual

As Fases 1 a 3 estão implementadas: infraestrutura Docker, API e banco de dados,
além do site público responsivo conectado ao backend.

- React 19 com Vite e TypeScript no frontend.
- Spring Boot 3.5 com Java 17 no backend.
- PostgreSQL 17.
- Nginx como proxy reverso e servidor do frontend.
- Docker Compose para executar toda a aplicação.
- Flyway com tabelas de perfil, projetos, tecnologias, serviços, experiências, contatos e usuários.
- APIs públicas e administrativas documentadas com OpenAPI.
- Tema claro/escuro com preferência persistida no navegador.
- Sitemap gerado no build a partir de `VITE_SITE_URL`.

O painel administrativo com autenticação ainda será implementado na Fase 4.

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
   - Projetos: http://localhost:8080/projetos
   - Contato: http://localhost:8080/contato
   - API de status: http://localhost:8080/api/status
   - API pública: http://localhost:8080/api/public
   - Saúde do backend: http://localhost:8080/actuator/health
   - Swagger/OpenAPI: http://localhost:8080/swagger-ui.html

Para implantação em outro domínio, defina `VITE_SITE_URL` no `.env` antes de construir a
imagem do frontend. O valor é usado como origem absoluta no sitemap e deve corresponder ao
domínio público real.

## Validar o frontend localmente

```powershell
Set-Location frontend
npm ci
npm run build
npm test
npm run lint
```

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
