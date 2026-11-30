# BRAGANÇA TECH

Portfólio profissional e plataforma de apresentação de serviços da BRAGANÇA TECH.

## Estado atual

As Fases 1 a 4 estão implementadas: infraestrutura Docker, API e banco de dados,
site público responsivo e painel administrativo autenticado.

- React 19 com Vite e TypeScript no frontend.
- Spring Boot 3.5 com Java 17 no backend.
- PostgreSQL 17.
- Nginx como proxy reverso e servidor do frontend.
- Docker Compose para executar toda a aplicação.
- Flyway com tabelas de perfil, projetos, tecnologias, serviços, experiências, contatos e usuários.
- APIs públicas e administrativas documentadas com OpenAPI.
- Login administrativo com JWT em cookie `HttpOnly`, proteção CSRF e autorização por perfil.
- Painel para projetos, tecnologias, serviços, experiências, perfil institucional e mensagens.
- Tema claro/escuro com preferência persistida no navegador.
- Sitemap gerado no build a partir de `VITE_SITE_URL`.

O primeiro administrador é criado somente quando o bootstrap opcional é habilitado.
Não existe cadastro público nem credencial administrativa padrão.

## Pré-requisitos

- Docker Desktop com Docker Compose.
- Opcional para desenvolvimento fora do Docker: Node.js 25+, Java 17 e Maven.

## Executar com Docker

1. Copie o arquivo de ambiente e substitua `JWT_SECRET` por um segredo aleatório
   criptograficamente seguro (mínimo de 32 bytes):

   ```powers
   Copy-Item .env.example .env
   $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
   $bytes = New-Object byte[] 48
   $rng.GetBytes($bytes)
   [Convert]::ToBase64String($bytes)
   $rng.Dispose()
   ```

   Copie o resultado para `JWT_SECRET` em `.env`. O placeholder do exemplo é
   intencionalmente inválido e o backend não inicia com um segredo menor que 32 bytes.
   Nunca versione `.env` ou compartilhe esse segredo.

2. Construa e inicie todos os serviços:

   ```powers
   docker compose up -d --build
   ```

3. (Opcional) Para criar o primeiro administrador, configure estas variáveis em `.env`
   antes de iniciar o backend:

   ```dotenv
   ADMIN_BOOTSTRAP_ENABLED=true
   ADMIN_BOOTSTRAP_NAME=Nome do administrador
   ADMIN_BOOTSTRAP_EMAIL=admin@example.com
   ADMIN_BOOTSTRAP_PASSWORD=uma-senha-forte-com-pelo-menos-12-caracteres
   ```

   Depois de confirmar o primeiro acesso, defina `ADMIN_BOOTSTRAP_ENABLED=false` e
   recrie o backend. O bootstrap não altera administradores já existentes e não há
   credenciais padrão.

4. Acesse:

   - Aplicação: http://localhost:8080
   - Projetos: http://localhost:8080/projetos
   - Contato: http://localhost:8080/contato
   - Painel administrativo: http://localhost:8080/admin/login
   - API de status: http://localhost:8080/api/status
   - API pública: http://localhost:8080/api/public
   - Saúde do backend: http://localhost:8080/actuator/health
   - Swagger/OpenAPI: http://localhost:8080/swagger-ui.html

Para implantação em outro domínio, defina `VITE_SITE_URL` no `.env` antes de construir a
imagem do frontend. O valor é usado como origem absoluta no sitemap e deve corresponder ao
domínio público real.

Em produção, configure `COOKIE_SECURE=true` atrás de HTTPS. O cookie de autenticação
é `HttpOnly`, `SameSite=Strict`, limitado a `/api` e contém um JWT com validade de
30 minutos. As operações de escrita exigem CSRF, inclusive o formulário público de contato.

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
