# Protótipo local de navegação por colchetes

Branch: `prototype/navigation-brackets-20261216`.
Base: `db54d8a04`, mesma referência do checkout local operacional na criação.

Iniciar neste checkout: `npm run dev:navigation-prototype` (porta 3001).
A porta 3000 permanece com o sistema anterior.

Somente `NODE_ENV=development` com `NEXT_PUBLIC_NAVIGATION_BRACKETS_PROTOTYPE=1` ativa a prévia. Builds de produção usam a navegação anterior.

## Testar

Na página Organograma, abrir/recolher Módulos da empresa → Gestão da empresa → Ações e Estabelecimentos. Explorar Programas e Laudos; um ramo por nível fica aberto. Enter/Espaço acionam os botões; Tab percorre controles e links. Caminho atual restaura a localização. Comparar com navegação atual alterna a apresentação sem alterar dados.

O catálogo vem do menu existente, já filtrado por acesso. A prévia não adiciona permissões. Páginas terminais navegam normalmente; grupos expandem e disponibilizam link para sua página quando existente. Subnavegações internas específicas de cada tela ainda não fazem parte deste primeiro protótipo. O conteúdo das telas e o modal da central não foram redesenhados.

## Desfazer

Para voltar imediatamente à apresentação anterior, usar Comparar com navegação atual. Para abandonar a experiência, encerrar o servidor da porta 3001 e continuar no localhost:3000. Nenhuma mudança foi aplicada no checkout operacional. Não há migrations, alteração de API ou publicação.

## Validação

TypeScript e lint dos componentes passaram. No navegador local, conferidos expansão entre ramos, recolhimento por Enter, restauração do caminho e comparação com a interface anterior. Aparência inspecionada em desktop no modo claro. Modo escuro e telas pequenas ainda precisam de avaliação visual antes de homologação.
