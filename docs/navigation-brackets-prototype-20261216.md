# Protótipo local de navegação por colchetes

Branch: `prototype/navigation-brackets-20261216`. Base: `db54d8a04`.
Iniciar neste checkout: `npm run dev:navigation-prototype` (porta 3001).
A porta 3000 permanece com o sistema anterior.

Somente `NODE_ENV=development` com `NEXT_PUBLIC_NAVIGATION_BRACKETS_PROTOTYPE=1` ativa a prévia. Builds de produção usam a navegação anterior.

## Testar

Os dois primeiros níveis permanecem horizontais. Do terceiro em diante, cada nível é uma lista vertical conectada ao nó de origem: a linha desce do segundo nível; os ramos mais profundos abrem à direita. Descendentes são posicionados fora do fluxo dos irmãos, sem empurrá-los. Clicar novamente recolhe o ramo. Caminho atual restaura a localização; a seta ↗ ao lado do grupo abre sua página e destinos terminais têm links reais. A área tem 128 px fixos, com rolagem interna. A exploração com Voltar e substituição de opções foi retirada após avaliação do usuário. Perfil permanece no menu do usuário e Geral está no fim da faixa.

O catálogo principal vem do menu filtrado por acesso. Caracterização só é ampliada se estiver disponível nesse catálogo. Especialistas de IA respeita a condição MASTER existente. URLs são reconstruídas com empresa e estabelecimento atuais; não há IDs de registros fictícios.

## Ramificações de Caracterização

- Riscos: Visão geral (Lista, Mapa de Presença, Dados Técnicos → Físicos e Químicos / Demais Fatores), Vínculo de riscos (Por entidade, Por risco, Avançada), Priorização (Risco real / residual), Inventário de riscos, Importação (Riscos gerais / FRPS).
- GSE: Gestão de GSEs, Assistente de GSE; registro de GSE e páginas Fatores de Riscos, Dados e Cargos.
- Elementos Caracterizados: registro e páginas Fatores de Riscos, Dados, Cargos, Rastreabilidade Técnica e Áudios e Vídeos.
- Exames, Protocolos, Produtos Químicos (Produtos, Cenários de uso, Priorização) e Especialistas de IA quando permitido.

Os ramos de registro permitem conhecer as opções sem selecionar dados fictícios. Ao abrir um GSE/elemento real na página, os controles originais de seleção, páginas e histórico são montados na área de exploração. As proteções, os estados desabilitados e a navegação do editor permanecem sob responsabilidade dos componentes existentes. Abas IA ocultas não são reintroduzidas. Nenhuma análise IA é disparada pela exploração.

## Desfazer

Comparar com navegação atual alterna a apresentação imediatamente. Para abandonar a experiência, encerrar o servidor da porta 3001 e continuar no localhost:3000. Nenhuma alteração foi aplicada no checkout operacional; sem migrations, alteração de API ou publicação. Código funcional e documentação têm commits separados.

## Validação

TypeScript, lint e teste de árvore (escopo, destinos, ramificações, resolução de query e ausência de registros fictícios). No navegador, conferidos avanço/retorno até Dados Técnicos, abertura real de Demais Fatores, ramo de vínculos, estrutura de Produtos Químicos e Elementos, abertura de GSE existente e troca para Dados sem salvar. Medição de 128 px e posições idênticas das duas primeiras faixas em diferentes profundidades. A lista de elementos da empresa usada estava vazia; edição de elemento real continua pendente de verificação. Aparência inspecionada em desktop no modo claro; modo escuro e telas pequenas ainda precisam de avaliação visual antes de homologação.

Teste do catálogo: `node_modules/.bin/esbuild src/components/organisms/main/CompanyFlow/navigation-prototype-tree.spec.ts --bundle --platform=node --packages=external --outfile=/tmp/navigation-prototype-tree-spec.cjs` e `node /tmp/navigation-prototype-tree-spec.cjs`.

## Revisão visual posterior

Restaurada a árvore de listas verticais a partir do terceiro nível. TypeScript e lint passaram; no navegador, conferidos o empilhamento dos filhos de Caracterização, a expansão de Riscos e a estabilidade dos níveis anteriores com o nó visível, preservando 128 px.
