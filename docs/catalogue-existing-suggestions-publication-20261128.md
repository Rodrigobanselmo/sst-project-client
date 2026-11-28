# Sugestões de catálogo e ícones — publicação

Publicado em produção em 28/11/2026. A API corrigida concluiu o deploy; a Vercel confirmou sucesso para o commit homologado do client. A saúde protegida e as novas rotas da API responderam 401 sem autenticação após o redeploy.

## Escopo

Até duas sugestões de cadastros existentes na revisão por IA, filtradas por papel, classificação, acesso e escopos. Seleção revalidada no servidor e reaproveitamento do ID correto sem duplicação. IDs de recomendação e controle permanecem distintos. Mantidos os bloqueios das correspondências e o fluxo de detalhes de engenharia.

Incluídos os componentes locais homologados dos quais a funcionalidade depende: modal arredondado, orientação neutra, revisão explícita por IA e ditado por voz. Estrelinhas dentro do campo de descrição, à direita do microfone, amarelas no tema escuro e escuras no claro. Textos e diferenças entre opções são mostrados antes da escolha.

Nenhuma mudança em schema, migrations, lotes de catálogo, pareamento já publicado, dados de empresas, números de ações, históricos ou derivações. O workflow da API confirmou 483 migrations conhecidas e nenhuma pendente. Não houve backup integral nem restauração de banco. As verificações desta publicação não submeteram formulários ou análises reais de empresas em produção.

## Verificações

- 53 testes da API: revisão, filtros, limite de opções, IDs inventados, escopos, seleção obsoleta e resolução dos providers do módulo.
- Build completo da API corrigida e inicialização do build exato em porta isolada, usando banco local somente de leitura.
- TypeScript e build de produção do client aprovados em cópia isolada. Para o build local foi usada somente a configuração pública existente do Firebase e webpack; a configuração publicada permaneceu inalterada.
- Código final alinhado byte a byte aos arquivos locais homologados; mudanças de outras frentes e next-env.d.ts excluídos.
- Patches reversos da API completa e do client passaram na checagem sem executar a reversão.
- Modelo explícito gpt-6.1-sol, sem fallback. Adaptador e configurações operacionais preservados. As chamadas reais e verificações de modelo foram realizadas na homologação local, sem nova chamada ao provedor em produção nesta publicação.

## Ocorrência corrigida

Ao isolar a release, omiti o registro concreto OpenAIAiAdapter do SSTModule que já existia no código homologado. O primeiro workflow concluiu, mas a verificação HTTP detectou 502; o client ainda não havia sido publicado. O registro foi reposto, foi acrescentado um teste de resolução das dependências e o build exato inicializou localmente. O redeploy corrigido concluiu e a saúde protegida e as duas novas rotas responderam 401 sem autenticação. Não foi executado lote de dados durante essa ocorrência.

## Commits e deploys

- API funcional: b25c1e61390e5ad6fd9ba1bea805deb5020dda3b.
- Correção do registro do adaptador: d3ed01196420d353850634ebd2ec1cd039ac313b.
- Client funcional: bbbc1913d01cdf7e8097f34921dc51ae0af21759.
- Primeiro workflow da API: https://github.com/Rodrigobanselmo/sst-project-api/actions/runs/46188877384.
- Redeploy corrigido: https://github.com/Rodrigobanselmo/sst-project-api/actions/runs/46189444674.
- Vercel do client: https://vercel.com/rodrigobanselmos-projects/simplesst/HEM73XzQV8xn8jvjThav1SiJmoiG.

## Reversão

Reverter primeiro o client funcional. Se necessário reverter a API, reverter juntos os commits d3ed0119 e b25c1e61, nessa ordem, preservando mudanças posteriores e publicando pelo workflow normal. Nunca retirar somente o provider mantendo o serviço. Não reverter migrations nem o lote anterior de pares; não apagar dados criados pelo uso normal do sistema. Procedimento detalhado em catalogue-existing-suggestions-reversion-20261128.md.

Patches, hashes, alinhamento com a homologação, logs dos builds/testes e evidências dos deploys ficam em private/. Documentação é registrada em commits separados dos commits funcionais.
