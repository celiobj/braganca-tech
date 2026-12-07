# Fase 7 — Relatório comparativo Java x Go

## Ambiente

- PostgreSQL: 17, banco isolado `braganca_phase7`
- Java: imagem `braganca-tech-java-phase7`, porta `18080`
- Go: imagem `braganca-tech-go-phase7`, porta `18082`
- Carga k6: 10 usuários virtuais, 30 segundos
- Os containers Java e Go utilizaram o mesmo banco PostgreSQL de teste.
- Nenhum banco, volume ou schema da aplicação em execução foi utilizado.
- Nenhuma migração destrutiva ou alteração no banco da aplicação foi realizada.

## Comparação funcional

Os seguintes endpoints públicos tiveram resposta JSON e código HTTP equivalentes:

- `/api/status`
- `/api/public/profile`
- `/api/public/projects`
- `/api/public/projects/featured`
- `/api/public/technologies`
- `/api/public/services`
- `/api/public/experiences`

Fluxos de autenticação comparados:

| Fluxo | Java | Go |
|---|---:|---:|
| Login válido | 200 | 200 |
| `/api/auth/me` | 200 | 200 |
| `/api/admin/dashboard` sem dependências adicionais | 200 | 200 |
| Refresh | 200 | 200 |
| Logout | 204 | 204 |
| Login inválido | 401 | 401 |

Não foram encontradas regressões de status ou autenticação nos cenários testados.

## Teste de carga k6

| Métrica | Java | Go |
|---|---:|---:|
| Requisições HTTP | 5478 | 5800 |
| Taxa média | 182,011 req/s | 193,108 req/s |
| Falhas HTTP | 0% | 0% |
| Latência média | 4,44 ms | 1,33 ms |
| Mediana | 2,65 ms | 0,91 ms |
| P90 | 6,80 ms | 1,85 ms |
| P95 | 10,71 ms | 2,39 ms |
| Máxima | 271,35 ms | 137,71 ms |

Os dois testes retornaram 100% dos checks executados.

## Recursos

| Métrica | Java | Go |
|---|---:|---:|
| Memória em repouso | 322,4 MiB | 4,98 MiB |
| Memória após carga | 448,5 MiB | 10,24 MiB |
| Tamanho da imagem | 152.570.940 bytes (~145,5 MiB) | 9.310.189 bytes (~8,88 MiB) |
| Tempo até health disponível | 11,44 s | 1,42 s |

As métricas são medidas locais de benchmark no Docker Desktop deste ambiente e não substituem
um teste em produção na VPS.

## Critério da Fase 7

- Funcionalidades críticas testadas: equivalentes.
- Segurança testada: login, inválido, JWT/cookie, me, refresh, logout e ADMIN passaram.
- Regressões encontradas nos cenários testados: nenhuma.
- Evidência de eficiência: Go apresentou menor memória, imagem menor, inicialização mais rápida
  e menor latência média/P95 neste ambiente controlado.

Esta fase não autoriza a substituição automática do Java. O trabalho não avança para Fase 8
até aprovação explícita da próxima fase.
