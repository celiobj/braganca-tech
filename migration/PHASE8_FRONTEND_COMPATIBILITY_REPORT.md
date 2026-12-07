# Fase 8 — Compatibilidade do frontend React com Go

## Ambiente

- Frontend React atual executado por Vite na porta 5173.
- Backend Go executado isoladamente na porta 18082.
- Banco PostgreSQL 17 isolado na rede Docker `braganca-phase8-test`.
- Banco inicializado uma vez com os arquivos V1 e V2 existentes; nenhuma migração foi
  executada novamente sobre o banco da aplicação.
- Playwright Chromium em desktop e viewport móvel.
- Backend Java original permaneceu ativo sem alteração.

## Correções realizadas

| Área | Problema | Correção |
|---|---|---|
| CORS local | O frontend aberto por `127.0.0.1:5173` não estava nas origens locais padrão do Go | Adicionadas as origens `127.0.0.1:5173` e `127.0.0.1:8080` às origens locais padrão |
| Cookie de sessão no teste | Frontend chamava o backend por `localhost` enquanto a página usava `127.0.0.1` | Ambiente de teste alinhado para `127.0.0.1` no frontend e API; código do frontend não foi alterado |

## Tabela de compatibilidade

| Funcionalidade | Resultado | Problemas encontrados | Correções realizadas | Evidências |
|---|---|---|---|---|
| Navegação pública | Passou | Nenhum | — | Playwright navegou `/`, `/tecnologias`, `/servicos`, `/contato` e `/projetos` |
| Perfil público | Passou | Nenhum | — | Perfil carregado no início da página |
| Listagem de projetos | Passou | Nenhum | — | Projeto criado no painel apareceu na vitrine pública |
| Detalhes do projeto | Passou | Nenhum | — | Navegação até `/projetos/{id}` para projeto de teste |
| Tecnologias públicas | Passou | Nenhum | — | Página exibiu categorias e tecnologias seed |
| Serviços públicos | Passou | Nenhum | — | Página exibiu serviços seed |
| Experiências públicas | Passou | Nenhum | — | Endpoint validado pela suíte anterior e navegação sem erro |
| Envio de contato | Passou | Nenhum | — | Mensagem exibiu “Mensagem enviada com sucesso” |
| Login administrativo | Passou | Nenhum | CORS/cookie alinhados no ambiente | Login retornou 200 e redirecionou para `/admin` |
| Manutenção da sessão | Passou | Nenhum | — | Reload manteve acesso ao painel |
| Refresh da sessão | Passou | Nenhum | — | `POST /api/auth/refresh` respondeu 200 |
| Logout | Passou | Nenhum | — | UI redirecionou para `/admin/login` após sair |
| Dashboard | Passou | Nenhum | — | Contagens carregadas sem erro de console |
| CRUD de projetos pela UI | Passou | Nenhum | — | Criado, atualizado e mantido como evidência pública |
| CRUD de tecnologias pela API | Passou | Nenhum | — | 201 / 200 / 204 |
| UI de tecnologias | Falhou | Rota administrativa exibiu “Seção administrativa não encontrada.” | Não corrigido no frontend por instrução; backend não controlou a definição da rota React | Playwright capturou URL e corpo da página |
| CRUD de serviços pela API | Passou | Nenhum | — | 201 / 200 / 204 |
| UI de serviços | Provável regressão/defeito de frontend | Usa o mesmo componente de rota sem parâmetro `section` | Não corrigido no frontend por instrução | Mesma causa estrutural observada em Tecnologias |
| CRUD de experiências pela API | Passou | Nenhum | — | 201 / 200 / 204 |
| UI de experiências | Provável regressão/defeito de frontend | Usa o mesmo componente de rota sem parâmetro `section` | Não corrigido no frontend por instrução | Mesma causa estrutural observada em Tecnologias |
| Atualização do perfil pela UI | Passou | Nenhum | — | Mensagem “Perfil institucional atualizado.” |
| Listagem de contatos | Passou | Nenhum | — | Mensagens exibidas no painel |
| Marcar contato como lido | Passou | Nenhum | — | Operação via UI concluída |
| Excluir contato | Passou | Nenhum | — | Operação via UI concluída |
| Cookies JWT/CSRF | Passou | Nenhum | Ambiente alinhou host/portas | Login criou sessão; mutáveis exigiram token CSRF |
| Respostas de erro | Passou | Nenhum | — | Sem erros de console; login/recursos protegidos retornaram estados adequados |
| Rate limiting de contato | Passou | Requisições acima do limite recebem 429 | Comportamento preservado | Evidência após reiniciar o Go: novo envio passou; testes repetidos anteriorizaram o limite |
| Responsividade móvel | Passou | Nenhum | — | Captura Playwright 390x844 |
| Navegação móvel | Passou | Nenhum | — | Página inicial carregou no viewport móvel |

## Evidências

- Navegador real: Playwright Chromium.
- Reposta de login: `200`.
- Refresh: `200`.
- Logout: redirecionamento para `/admin/login`.
- Dashboard: carregado sem erros de console.
- Projeto criado/atualizado pela UI e detalhado pela página pública.
- Tecnologias: `201/200/204`.
- Serviços: `201/200/204`.
- Experiências: `201/200/204`.
- Captura móvel: sessão de arquivo `phase8-mobile-home.png`.

## Incompatibilidade encontrada

Existe uma incompatibilidade na implementação atual do frontend administrativo:

- `App.tsx` registra `/admin/technologies`, `/admin/services` e `/admin/experiences`
  em caminhos simples.
- `AdminCatalogPage` lê `useParams().section`.
- Esses parâmetros não são definidos pelas rotas simples; a página responde
  “Seção administrativa não encontrada.”

Essa incompatibilidade não foi causada pelo backend Go e não foi corrigida no frontend
porque as regras da Fase 8 exigem correção no backend e proibem alterar desnecessariamente
o frontend.

## Conclusão

Não existe incompatibilidade de contrato entre o backend Go e os fluxos públicos,
autenticação, dashboard, projetos, perfil e contatos validados.

Existe uma regressão/bloqueio independente no frontend para as páginas administrativas
de tecnologias, serviços e experiências. Como não é possível concluir essas três telas pela UI
atual, a compatibilidade integral exigiria correção da roteação React.

O backend Go passou nos testes HTTP/CRUD correspondentes por API. O frontend não foi
modificado nesta fase.
