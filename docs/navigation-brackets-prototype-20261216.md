# Prévia local — navegação original com colchetes

Branch: `prototype/navigation-brackets-20261216`. Base: `db54d8a04`.
Iniciar neste checkout: `npm run dev:navigation-prototype` (porta 3001).
A porta 3000 e o checkout operacional permanecem intactos.

Somente `NODE_ENV=development` com `NEXT_PUBLIC_NAVIGATION_BRACKETS_PROTOTYPE=1` ativa a prévia. Produção continua com a apresentação original.

## Comportamento vigente

A prévia usa a mesma instância de LegacyCompanyWorkspaceContextualNav nas duas apresentações. O botão de comparação altera somente o escopo dos estilos. Hierarquia, catálogo, permissões, links, parâmetros de estabelecimento, favoritos, menus ancorados, modal da central, ações dos editores e decisões de exibição na página são os originais.

Os nós visíveis recebem colchetes abertos para cima, fundo transparente, tipografia de 12 px e altura mínima de 32 px. Os acionadores originais tinham 44 px. As conexões usam medidas CSS locais, com fallback exatamente igual ao original fora da prévia. A seleção usa a cor dinâmica da empresa e preserva foco de teclado. Os menus e seus rodapés continuam com a apresentação original.

A árvore experimental, setas diagonais, rolagem artificial de 128 px e exploração com Voltar foram removidas. Os commits anteriores guardam essas experiências, mas seus componentes não fazem parte da versão atual.

## Testar e desfazer

Abrir Caracterização, clicar na seta ao lado do nome e escolher GSE, Riscos ou outra seção. As páginas e suas linhas aparecem conforme a estrutura original. Comparar com navegação atual alterna a apresentação dos mesmos controles. Nenhum dado é salvo pela comparação.

Para abandonar a experiência, encerrar o servidor da porta 3001 e continuar no localhost:3000. Sem migrations, mudança de API ou publicação. Código e documentação ficam em commits separados.

## Verificação

TypeScript e lint passaram. Os sete testes existentes de navigation-hierarchy.spec.ts passaram. No navegador desktop, conferidos menu original de Caracterização, escolha de GSE, seleção atual, abertura/fechamento e comparação de estilos. Nos dois modos de comparação, os rótulos e controles permaneceram idênticos; os acionadores mediram 32 px com colchetes e 44 px no original.

CompanyWorkspaceContextualNav.spec.ts falha na primeira asserção porque espera 8 itens e o catálogo retorna 12. A mesma falha foi reproduzida no checkout operacional original, sem esta adaptação; o teste não foi alterado nesta demanda. Modo escuro e telas pequenas ainda precisam de avaliação visual antes de homologação.
