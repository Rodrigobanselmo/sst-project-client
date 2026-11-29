# Publicação das frentes pendentes — 28/11/2026

## Escopo

A pedido do usuário, publicar todas as frentes iniciadas e ainda pendentes. Comparação contra origin/master e origin/main excluiu alterações já publicadas. Preparação em worktrees isolados preservou os checkouts locais e as frentes remotas. Nenhum arquivo de ambiente, configuração operacional, dependência, workflow, next-env.d.ts ou diagnóstico de dados foi incluído.

API: confirmação explícita de sugestões do catálogo, reutilização por escopo e par de recomendação/controle; modelo gpt-6.1-sol limitado às análises de campo e ocorrência, com metadados sanitizados. Demais seleções de modelo preservadas.

Client: revisão/seleção explícita de catálogo no assistente, controles e resultados de IA, padronização de caracterização, GSE, hierarquia, produtos químicos, cenários, priorização, exames e modais, Monitoramento de HO e campanhas. Contraste nos temas, controles arredondados, tabelas sem preenchimento, disclosures, espaçamento e organização do modal de exames.

## Validação

- Build da API aprovado, incluindo gates de captura, revisão de fonte, integridade e cobertura eSocial.
- 34 testes API aprovados em duas suítes.
- Integração em banco local descartável: confirmações ADM/ENG concorrentes nos dois papéis, reutilização de IDs, pares distintos, isolamento de empresa e ausência de escrita em vínculos/planos existentes.
- TypeScript client aprovado em checkout isolado.
- Build Next.js 16.1.6 Webpack de produção aprovado; aviso preexistente de experimental.turbo preservado, sem alterar configuração.
- 49 testes de regressão de exames aprovados em quatro suítes, além dos testes de catálogo do assistente e contexto/ocorrência.
- Conferências visuais na homologação 3029 registradas no chat.
- Sem novas migrations ou alteração de schema. Deploy anterior da API (46189444674) confirmou 483 migrations e nenhuma pendência.

## Publicação

API funcional: a195dd5fe141274d5474b38d9c73c07b3bb11d4a.
Client funcional: 7c8ac99b547144a451de97a96fa7598e79447091.

Deploy API: https://github.com/Rodrigobanselmo/sst-project-api/actions/runs/46216645684 — sucesso; 483 migrations e nenhuma pendente; API e worker online. Rota protegida /master/sst-operational/health respondeu 401 sem autenticação, conforme esperado.

Vercel client: https://vercel.com/rodrigobanselmos-projects/simplesst/F15FrHS6jaQrSTBWNMYcC8zjGDKy — sucesso confirmado pelo status Vercel do commit funcional (Deployment has completed).

## Reversão

Reverter primeiro o commit funcional do client em uma cópia atualizada de main, validar e publicar pelo Vercel existente. Depois, se necessário, reverter o commit funcional da API em master pelo workflow homologado. Preservar commits posteriores. Não há reversão de migration neste pacote. A versão anterior do redesenho local do modal de exame foi preservada fora do Git em /private/tmp/sst-exam-layout-before-20261128.
