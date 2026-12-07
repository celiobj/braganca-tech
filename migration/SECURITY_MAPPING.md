# Mapeamento de segurança

## JWT

- Algoritmo: HS256.
- Secret mínimo: 32 bytes; configuração obrigatória em `JWT_SECRET`.
- Issuer padrão: `braganca-tech`.
- Lifetime: 30 minutos.
- Claims:
  - `iss`: issuer configurado;
  - `sub`: e-mail do administrador;
  - `iat`: instante de emissão;
  - `exp`: instante de expiração;
  - `name`: nome do usuário;
  - `roles`: `["ADMIN"]`.
- O JWT não é retornado no corpo das respostas.

## Cookie

`BT_SESSION`:

- `HttpOnly=true`;
- `Secure=true` no perfil de produção;
- `SameSite=Strict`;
- `Path=/api`;
- duração alinhada ao `exp` do JWT;
- logout aplica valor vazio e `Max-Age=0`.

O resolvedor aceita também Authorization Bearer para compatibilidade, mas o frontend utiliza o cookie.

## Senhas

- BCrypt com força 12 no Spring.
- Hash existente deve continuar aceito sem migração.
- Login normaliza e-mails para lowercase.
- Senha em bytes UTF-8 acima de 72 bytes é rejeitada antes da autenticação.
- Apenas usuário ativo com role `ADMIN` pode autenticar.

## CSRF

- GET `/api/auth/csrf` obtém o token Spring CSRF.
- Cookie CSRF não é HttpOnly e fica no path `/`.
- Header mutável: `X-XSRF-TOKEN`.
- Axios busca o token uma vez e adiciona o cabeçalho a POST, PUT, PATCH e DELETE.
- Rotas públicas mutáveis também exigem CSRF, incluindo criação de contatos.

## Autorização

- `/api/admin/**` exige `ROLE_ADMIN`.
- `/api/auth/me` e `/api/auth/refresh` exigem autenticação.
- Login, logout, CSRF e rotas públicas são permitidos.
- Outros caminhos são negados.
- Autenticação inválida retorna 401 com JSON padronizado.
- Usuário autenticado sem papel ADMIN recebe 403.

## CORS

- Origem permitida configurada por `CORS_ALLOWED_ORIGINS`.
- Desenvolvimento: localhost 8080 e 5173 por padrão.
- Métodos: GET, POST, PUT, DELETE, OPTIONS.
- Headers: todos.
- Credenciais habilitadas.
- CORS aplica-se às rotas `/api/**`.

## Rate limiting

O filtro atual usa um mapa em memória:

- Login POST: 10 requisições por minuto por IP/caminho.
- Contato POST: 5 requisições por 10 minutos por IP/caminho.
- Janela móvel.
- Máximo de 50.000 chaves rastreadas.
- Limpeza periódica por minuto.
- Resposta HTTP 429 e cabeçalho `Retry-After`.
- Quando a capacidade é atingida: HTTP 503 com código `RATE_LIMITER_CAPACITY`.

Comportamento atual do IP:

- Confia no `X-Real-IP`, caso presente, antes do endereço remoto.
- Não lê `X-Forwarded-For` diretamente no filtro.
- O Nginx popula `X-Real-IP` a partir do `map`, mas o valor vem de um cabeçalho enviado pelo cliente ou do endereço remoto.

Limitações conhecidas:

- Estado reinicia ao reiniciar o processo.
- Estado não é compartilhado entre múltiplas instâncias.
- Cabeçalhos proxy precisam ser confiáveis; implementação Go deve considerar apenas proxies configurados como confiáveis.

## Bootstrap administrativo

- `ADMIN_BOOTSTRAP_ENABLED=true` ativa a criação.
- Nome, e-mail e senha são obtidos das variáveis de ambiente.
- Não cria usuário se já existir administrador ativo.
- Nome não vazio com máximo 100 caracteres.
- E-mail válido com máximo 180 caracteres.
- Senha com 12 a 72 bytes UTF-8.
- Senha é criada com BCrypt.
- A aplicação registra instrução para desativar o bootstrap após criação.
