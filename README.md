# BRAGANÇA TECH

Portfólio profissional e plataforma de apresentação de serviços da BRAGANÇA TECH.

## Estado atual

O backend da aplicação é exclusivamente Go. O Compose mantém PostgreSQL, Go,
frontend React, Nginx e, no overlay de produção, Caddy para HTTPS.

- React 19 com Vite e TypeScript no frontend.
- Go com Gin e pgx atendendo todas as APIs públicas e administrativas.
- PostgreSQL 17.
- Nginx como proxy reverso e servidor do frontend.
- Docker Compose para executar toda a aplicação.
- Migrações SQL versionadas com histórico compatível com Flyway para perfil, projetos,
  tecnologias, serviços, experiências, contatos e usuários.
- APIs públicas e administrativas documentadas com OpenAPI.
- Login administrativo com JWT em cookie `HttpOnly`, proteção CSRF e autorização por perfil.
- Limites por IP para tentativas de login e envios de contato.
- Painel para projetos, tecnologias, serviços, experiências, perfil institucional e mensagens.
- Tema claro/escuro com preferência persistida no navegador.
- Sitemap gerado no build a partir de `VITE_SITE_URL`.

O Nginx encaminha `/api/`, `/actuator/`, `/api-docs` e Swagger ao backend Go.
As migrações SQL versionadas V1/V2 são mantidas em `backend-go/migrations/sql`;
o runner Go preserva o histórico e os checksums Flyway existentes antes de aplicar
qualquer versão pendente, sem depender do Flyway CLI ou de Java.

O primeiro administrador é criado somente quando o bootstrap opcional é habilitado.
Não existe cadastro público nem credencial administrativa padrão.

## Pré-requisitos

- Docker Desktop com Docker Compose.
- Opcional para testes do frontend e das APIs: Node.js 25+.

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
   - Swagger/OpenAPI (desativado em produção): http://localhost:8080/swagger-ui.html

Para implantação em outro domínio, defina `VITE_SITE_URL` no `.env` antes de construir a
imagem do frontend. O valor é usado como origem absoluta no sitemap e deve corresponder ao
domínio público real.

Em produção, configure `COOKIE_SECURE=true` atrás de HTTPS. O cookie de autenticação
é `HttpOnly`, `SameSite=Strict`, limitado a `/api` e contém um JWT com validade de
30 minutos. As operações de escrita exigem CSRF, inclusive o formulário público de contato.
Configure `TRUSTED_PROXY_CIDRS` com a sub-rede Docker confiável que contém o Nginx;
o overlay de produção falha fechado se esse valor estiver ausente.

## Preparar a implantação em VPS

O overlay `docker-compose.prod.yml` usa Caddy para TLS automático e restringe a porta
HTTP do Nginx à interface local. Antes de iniciar:

1. Aponte os registros DNS `A` (e `AAAA`, se disponível) do domínio para o IP público da VPS.
2. Libere as portas TCP 80 e 443 (e UDP 443 para HTTP/3) no firewall da VPS/provedor.
3. Crie `.env.production` a partir de `.env.production.example`. Configure o domínio e e-mail
   reais, gere segredos únicos e fortes para PostgreSQL/JWT e confirme `COOKIE_SECURE=true`
   (definido pelo overlay). Defina também `TRUSTED_PROXY_CIDRS` para a sub-rede Docker do
   proxy. Não use os valores de exemplo em produção.
4. Inicie os serviços:

   ```sh
   docker compose --env-file .env.production \
     -f docker-compose.yml -f docker-compose.prod.yml up -d --build
   ```

O HTTPS só pode ser validado depois de DNS e firewall estarem prontos. O backend Go usa o
ambiente `prod`, restringe CORS ao domínio configurado e desativa Swagger/OpenAPI. Habilite o
bootstrap administrativo temporariamente apenas se necessário e desligue-o depois do primeiro
acesso.

## Backup PostgreSQL

O script `ops/backup-postgres.sh` cria um dump PostgreSQL em formato custom, com permissões
restritas, verifica que não está vazio e remove dumps identificados com mais de 30 dias. A
retenção e o diretório são configuráveis:

```sh
BACKUP_DIR=/var/backups/braganca-tech BACKUP_RETENTION_DAYS=30 \
  bash ops/backup-postgres.sh
```

Agende o comando diariamente no `cron`/`systemd` da VPS e monitore o resultado. O script cobre
backups locais; configure também uma cópia externa e teste a restauração para recuperação após
falha ou perda da VPS.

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
