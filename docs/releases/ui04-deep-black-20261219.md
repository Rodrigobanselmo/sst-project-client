# UI-04 e preto profundo — conferência de publicação

## Escopo autorizado

Pacote isolado sobre `6fa968f28c9710642fa7c5293315420933960b35` do client (`main`). Inclui o acabamento óptico UI-04, comandos/filtros compartilhados, migração dos pontos operacionais e as três interfaces homologadas de vínculo de riscos: Por entidade, Por risco e Avançada. Inclui também a repaginação escura neutra com canvas preto absoluto.

As mudanças dos componentes compartilhados exigem adesão explícita em pesquisas e editores. Rotas de formulários aplicados, participantes, resposta pública e consolidado bloqueiam o acabamento mesmo quando um componente operacional é aberto em modal. Seus arquivos permanecem idênticos à base de produção.

Não entram no pacote as frentes locais de navegação/roleta/breadcrumbs, reformulação funcional da OS e seu PDF/preview, capas ou API. No formulário de OS vigente, apenas o opt-in visual da barra do editor é necessário para preservar o acabamento compartilhado autorizado; a reformulação local não é incorporada. `DocumentsStage` permanece na versão de produção porque suas alterações locais coexistem com o novo preview de OS.

## Contratos de regressão

O título das linhas de Por risco já usa `origem · entidade` na base de produção. A expectativa antiga `entidade` foi atualizada sem modificar a implementação. Também foram alinhadas expectativas estáticas de apresentação que antecediam o contrato vigente de comandos/filtros. Os tokens claros existentes foram preservados (`#F5F5F7` no canvas autenticado e `#F7F8FA` no login).

## API e migrations

Nenhum arquivo da API, schema ou migration faz parte desta publicação. A referência `master` permanece em `f4b7fe6276df3f4870c72d91d09f31874b130759`. O [workflow de produção 50429241092](https://github.com/Rodrigobanselmo/sst-project-api/actions/runs/50429241092) concluiu com sucesso a etapa `Deploy (build + migrate + restart)`. Não há nova migration a executar.

## Validação

- TypeScript sem emissão no pacote isolado: aprovado.
- 16 regressões direcionadas de UI-02/UI-03/UI-04, temas, comandos, escopo protegido, filtros e vínculo de riscos: aprovadas.
- Suítes existentes: SST operacional (188 testes), caracterização (2), matriz (3 suítes) e integração GSE/IA (11 suítes): aprovadas.
- Build Next.js de produção (`next build --webpack`): aprovado. Aviso preexistente de opção `experimental.turbo` preservado.
- Lint comparado com a base: sem erros funcionais novos; dívida preexistente não foi ampliada com refatorações alheias.
- Conferência visual do build isolado: Por entidade, Por risco com e sem seleção e Avançada; temas claro/escuro, três modos e largura reduzida. As barras mantêm o acabamento e os comandos verificados permanecem acessíveis.
- Comparação dos arquivos locais originais por SHA-256: 8.584 arquivos do client e 9.570 da API sem alteração, inclusão ou remoção.

A publicação do client segue a integração Git existente, por avanço de `main`, sem alteração de workflows, credenciais ou configuração operacional. Documentação permanece em commit separado.

## Auditoria final por arquivo

A [relação completa e a justificativa de cada grupo](ui04-deep-black-scope-20261219.json) cobre os 180 arquivos funcionais da UI-04: 60 apenas declaram o opt-in, 65 têm alterações de apresentação com árvore sintática externa ao JSX/imports preservada, 17 são componentes/tipos compartilhados, 20 são adaptações locais de composição/estado visual, 8 são dependências visuais novas e 10 são testes. Nenhuma biblioteca npm, rota de API, migration ou configuração operacional foi adicionada/modificada.

As 20 adaptações locais foram revisadas: remoção de IDs de antigos selects e substituição pelos comandos acessíveis (`EsocialPortfolio`); slot visual de ação (`HoConsolidation`); abertura/contagem/aplicação dos filtros existentes (comparação BEI, explicabilidade e equivalências); tokens da pesquisa de hierarquia; propriedades de composição e variantes das três barras de vínculo de riscos; adaptação do mesmo valor do filtro de família em `DocTable`; identificação da família técnica para compor os comandos em `RiskCompanyTable`. Não incorporam a lógica das outras frentes locais.

A listagem de formulários (`FormApplicationTable`), modelos (`FormModelTable`) e biblioteca preliminar são pontos operacionais anteriores à abertura do formulário aplicado. Os arquivos de aplicação aberta, participantes, consolidado e resposta pública continuam fora da publicação. A alteração do `OsForm` vigente limita-se a uma propriedade `toolbarGlass`, sem incorporar o novo formulário/preview/PDF local.

A revisão automática rejeitou a primeira tentativa do commit UI-04 devido à amplitude aparente. Antes de nova tentativa, esta auditoria comparou cada arquivo com a base remota, confirmou os limites de escopo e removeu formatação incidental de dois testes para reduzir o diff. A publicação permaneceu suspensa durante a conferência. A nova tentativa, com as evidências de escopo, foi aprovada pela revisão automática.

Commits funcionais: `a0f6d69ba` (preto profundo) e `fc7514d73` (UI-04 e proteção de escopo).
