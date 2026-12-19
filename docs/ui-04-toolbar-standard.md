# UI-04 — Padrão das barras de ferramentas

Diretriz permanente para intervenções e homologações das barras operacionais.

## Acabamento visual

- Contentor oficial: `SToolbarBar`, com o acabamento óptico homologado na B04 e na B09.
- Altura visual compacta de referência: 32 px.
- Extremidades laterais abertas, sem quinas arredondadas e sem contorno fechado.
- Comandos transparentes, reutilizando `SActionButton`.
- Compatível com os temas claro e escuro e com os três modos de apresentação: Ícones e textos, Somente ícones e Somente textos.
- No modo somente ícones, preservar `title` e nome acessível de todos os comandos.

## Posicionamento

- O lado esquerdo da barra de ferramentas é reservado exclusivamente aos campos de pesquisa ou localização, quando existentes.
- Todos os comandos, ações, filtros e seletores devem ficar alinhados à direita.
- Quando não existir campo de pesquisa, o lado esquerdo deve permanecer livre. A ausência de pesquisa não justifica deslocar os comandos para a esquerda.
- Conjuntos relacionados de comandos permanecem agrupados na extremidade direita.

## Conteúdo

- Evitar rótulos introdutórios, textos redundantes e elementos explicativos desnecessários nas barras de ferramentas quando os próprios comandos forem suficientemente autoexplicativos.

## Organização

- Priorizar uma única linha no desktop.
- Não aumentar a espessura da barra para acomodar duas linhas de comandos.
- Uma segunda barra somente quando houver distinção funcional efetiva entre dois conjuntos de ferramentas.

## Escopo preservado

- Formulário aplicado aberto permanece fora da UI-04, inclusive barras, abas, subabas e modais derivados.
- Cabeçalho, sidebar, Central de navegação, roleta, breadcrumbs, navegação de registro, rodapés convencionais, paginação e chips de filtro não são barras de ferramentas.

## Aplicação explícita em componentes compartilhados

- `STableSearch` legado e v2 preservam a apresentação anterior por padrão (`glass=false`). Cada ponto operacional autorizado declara `glass` explicitamente.
- `SEditor` e `DraftEditor` usam `toolbarGlass` como adesão explícita; sem a propriedade, mantêm a barra anterior.
- `useUi04Toolbar` aplica uma proteção adicional às rotas de formulário aplicado, participante, resposta pública e consolidado. Um componente operacional reutilizado em modal dessas rotas não recebe o acabamento UI-04.
- As interfaces do formulário aplicado e derivadas não integram o pacote. A repaginação global dos tokens escuros permanece uma intervenção independente.
