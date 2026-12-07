# Fase 9 — Relatório de troca controlada para Go

> **Registro histórico:** após a Fase 10, o serviço, a imagem, a configuração Nginx
> e o overlay de rollback para Java foram removidos. Os comandos de rollback descritos
> abaixo documentam a validação passada e não são executáveis na configuração atual.
> Consulte `PHASE10_JAVA_REMOVAL_REPORT.md` para o estado vigente.

## Resultado

O corte foi aplicado e validado **somente na stack local `dev`**. O Nginx encaminha
`/api/` e `/actuator/` ao backend Go. O backend Java permanece ativo e saudável no
Compose, e o procedimento de rollback foi exercitado com a stack alternando para Java
e retornando ao Go.

Não houve implantação em VPS, alteração no schema/dados do PostgreSQL original,
reaplicação das migrações Flyway V1/V2 ou início da Fase 10.

## Arquivos da Fase 9

- `docker-compose.yml`: adiciona o serviço `backend-go` na rede interna, porta 8082,
  sem publicar essa porta no host; mantém o serviço Java.
- `docker-compose.prod.yml`: configura Go em perfil de produção e exige origem CORS
  e CIDR de proxy confiável explicitamente.
- `nginx/default.conf`: encaminha API e health check para Go; Swagger permanece no Java.
- `nginx/default.java.conf`: configuração de proxy preservada para rollback ao Java.
- `docker-compose.java-rollback.yml`: overlay para ativar a configuração Nginx do Java.
- `backend-go/internal/config/config.go` e `config_test.go`: montam a URL do PostgreSQL
  com credenciais escapadas e cobrem caracteres reservados.
- `.env.example`, `.env.production.example`, `README.md` e `backend-go/README.md`:
  documentam variáveis, execução, corte e rollback.

## Backup e proteção dos dados

- Dump custom criado antes do corte: `braganca_tech_pre_cutover_20261207.dump`.
- Localização: diretório persistente da sessão, fora do repositório.
- Tamanho: 21.482 bytes.
- SHA-256: `19314FD6D354BE5CF5211DCDA12684B840EEB4A2895ABA89EE95546082F50030`.
- O dump foi restaurado em um PostgreSQL isolado e as contagens foram conferidas.
- As migrações V1/V2 foram aplicadas somente no banco temporário quando necessário
  para preparar o clone de teste; não foram executadas novamente no banco original.

Contagens conferidas no banco original após o corte:

| Tabela/controle | Contagem/versões |
|---|---:|
| users | 0 |
| profile | 1 |
| projects | 0 |
| technologies | 9 |
| services | 6 |
| experiences | 0 |
| contacts | 2 |
| Flyway (versões bem-sucedidas) | 1, 2 |

Os testes CRUD foram executados contra o clone isolado. Após o corte, o banco original
foi consultado somente por leitura.

## Testes e evidências

| Verificação | Resultado | Evidência |
|---|---|---|
| Restauração do backup | Passou | Dump restaurado em container isolado; contagens conferidas. |
| Equivalência pública Java/Go | Passou | Os sete endpoints públicos comparados na Fase 7 retornaram status e JSON equivalentes usando dados clonados. |
| Suíte Go e integração | Passou | Suíte executada em container; testes de integração usaram PostgreSQL descartável. |
| E2E administrativo com Go | Passou | Playwright contra Go e clone restaurado validou login, sessão, CRUD dos três catálogos, navegação, URLs diretas/reload, responsividade e logout. |
| Configuração Compose principal | Passou | `docker compose config -q`. |
| Configuração de rollback | Passou | Overlay Compose validado com `config -q`; `nginx -t` passou no container ativo. |
| Carga do frontend após corte | Passou | `http://127.0.0.1:8080/` abriu no navegador integrado; título, conteúdo, serviços e projetos foram renderizados. |
| Login administrativo | Passou | `/admin/login` abriu no navegador integrado com formulário de e-mail e senha. |
| API após corte para Go | Passou | `/api/status`, `/actuator/health`, `/api/public/profile`, `/api/public/projects`, `/api/public/technologies`, `/api/public/services` e `/api/public/experiences` retornaram HTTP 200; a raiz retornou HTTP 200. |
| Rollback real para Java | Passou | Aplicado o overlay de rollback; `/api/status`, `/actuator/health` e `/api/public/profile` retornaram HTTP 200. |
| Retorno ao Go | Passou | Reaplicada a configuração principal do Nginx; os mesmos três endpoints retornaram HTTP 200. |
| Integridade do banco original | Passou | Contagens e histórico Flyway continuam em `1,2`; nenhuma escrita foi feita pelos testes desta fase. |
| Verificação de whitespace | Passou | `git diff --check`. |

O teste E2E de CRUD foi executado no clone isolado, não no PostgreSQL original. A
tentativa adicional de abrir Playwright via ferramenta de debug não iniciou porque o
executável Chromium esperado não estava instalado. Não foi instalado nenhum navegador;
o smoke test pós-corte foi feito no navegador integrado e por HTTP.

## Recursos observados

Uma amostra `docker stats --no-stream` após o corte registrou aproximadamente **4,54 MiB**
para o container Go em repouso. É uma leitura pontual do Docker Desktop, não um benchmark
de produção; os resultados comparativos controlados estão no
[relatório da Fase 7](./PHASE7_COMPARATIVE_REPORT.md).

## Rollback

Para encaminhar novamente as rotas da API ao Java, mantendo Go e PostgreSQL ativos:

```powershell
docker compose -f docker-compose.yml -f docker-compose.java-rollback.yml up -d --no-deps nginx
```

O rollback foi exercitado de fato. Depois do teste, a stack foi restaurada para o proxy
Go e os endpoints de saúde e públicos responderam normalmente.

## Limites e pendências

- O corte cobre apenas a stack local; **produção/VPS não foi alterada nem validada**.
- Antes de um rollout de produção, configure `.env.production`, segredos, CORS,
  `TRUSTED_PROXY_CIDRS`, HTTPS, DNS e firewall; execute o procedimento de backup e
  validação no ambiente de destino.
- O Swagger e `/api-docs` continuam no Java, conforme a configuração atual.
- A remoção do Java não faz parte desta fase e depende de autorização explícita.

**Conclusão:** a troca local para Go e o caminho de rollback para Java foram verificados.
Não foi observada incompatibilidade nos checks pós-corte executados. O Java continua
disponível; a Fase 10 não foi iniciada.
