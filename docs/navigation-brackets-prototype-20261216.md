> Histórico do protótipo local. A autorização de publicação de 17/12/2026 promoveu os dois modos para produção; as restrições de ambiente descritas abaixo documentam etapas anteriores. Consulte `navigation-release-20261217.md` para o estado de liberação.

# Prévia local — navegação original com colchetes

Branch: `prototype/navigation-brackets-20261216`. Base: `db54d8a04`.
Iniciar neste checkout: `npm run dev:navigation-prototype` (porta 3001).
A porta 3000 e o checkout operacional permanecem intactos.

Somente `NODE_ENV=development` com `NEXT_PUBLIC_NAVIGATION_BRACKETS_PROTOTYPE=1` ativa a prévia. Produção continua com a apresentação original.

## Comportamento vigente

A prévia usa a mesma instância de LegacyCompanyWorkspaceContextualNav nas duas apresentações. O botão de comparação ativa estilos e uma apresentação local dos seletores. Hierarquia, catálogo, permissões, links, parâmetros de estabelecimento, modal da central, ações dos editores e decisões de exibição na página são os originais.

Os nós visíveis recebem colchetes abertos para cima, fundo transparente, tipografia de 12 px e altura mínima de 32 px. Os acionadores originais tinham 44 px. As conexões usam medidas CSS locais, com fallback exatamente igual ao original fora da prévia. A seleção usa a cor dinâmica da empresa e preserva foco de teclado. Na prévia, os seletores de módulos/seções abrem como um ramo vertical ligado ao acionador: opções empilhadas com colchetes e conectores em L, sem cabeçalho, cartões grandes ou rodapé. A lista usa os mesmos destinos e callbacks, preservando shallow, fechamento ao selecionar, Escape e clique externo. O modal da central e seus favoritos permanecem originais. Na comparação sem prévia, os seletores continuam abrindo suas caixas de cartões originais.

A árvore experimental, setas diagonais, rolagem artificial de 128 px e exploração com Voltar foram removidas. Os commits anteriores guardam essas experiências, mas seus componentes não fazem parte da versão atual.

## Testar e desfazer

Abrir Caracterização, clicar na seta ao lado do nome e escolher GSE, Riscos ou outra seção. As páginas e suas linhas aparecem conforme a estrutura original. Comparar com navegação atual alterna a apresentação dos mesmos controles. Nenhum dado é salvo pela comparação.

Para abandonar a experiência, encerrar o servidor da porta 3001 e continuar no localhost:3000. Sem migrations, mudança de API ou publicação. Código e documentação ficam em commits separados.

## Verificação

TypeScript e lint passaram. Os sete testes existentes de navigation-hierarchy.spec.ts passaram. No navegador desktop, conferidos menu original de Caracterização, escolha de GSE, seleção atual, abertura/fechamento e comparação de estilos. Nos dois modos de comparação, os rótulos e controles permaneceram idênticos; os acionadores mediram 32 px com colchetes e 44 px no original.

CompanyWorkspaceContextualNav.spec.ts falha na primeira asserção porque espera 8 itens e o catálogo retorna 12. A mesma falha foi reproduzida no checkout operacional original, sem esta adaptação; o teste não foi alterado nesta demanda. Modo escuro e telas pequenas ainda precisam de avaliação visual antes de homologação.

## Abertura em organograma vertical

A aparência de ramo é ativada pelo contexto CompactNavigationPreviewContext exclusivamente dentro do wrapper de desenvolvimento. CompactNavigationBranch usa a âncora e os callbacks do seletor original. Verificados no navegador interno em tema escuro: abertura ligada a Caracterização, lista vertical com sete opções, seleção de GSE, reabertura e fechamento por Escape. TypeScript e lint passaram.


## Níveis internos e largura dos colchetes

O padrão compacto inclui o seletor de registro e as páginas internas dos GSEs e dos Elementos Caracterizados. O seletor de registro abre a mesma ramificação vertical, com busca e paginação reais, mantendo os callbacks existentes de troca e retorno. A comparação com a navegação atual restaura o seletor original.

Os itens de páginas deixam de preencher colunas iguais: cada colchete acompanha o nome, ícone e área do favorito. As páginas internas também usam largura pelo conteúdo.

Validação desta etapa: TypeScript, ESLint dos seis componentes e sete testes de hierarquia passaram. No navegador local, foram conferidos os colchetes dos níveis internos de GSE, a busca de registro e a troca para a página Dados. Elementos Caracterizados compartilham os componentes; sua interação específica não foi repetida nesta etapa. Sem publicação.


## Seletores circulares

As expansões verticais do protótipo usam uma roleta com até quatro linhas de 30 px. Listas com mais de uma opção repetem a sequência nos dois sentidos; a posição é recentralizada por ciclos completos sem mudar as opções visíveis. A rolagem não navega: clique ou Enter confirma o destino e carrega sua derivação. As opções mantêm ícones e colchetes; as linhas do organograma permanecem na derivação da página, não dentro da roleta. O fundo transparente foi preservado.

Os seletores de registros compartilham a roleta, mantendo busca, carregamento adicional e retorno. Os gatilhos compactos também mostram o ícone da opção atual. A comparação com a navegação original continua disponível.

Validação: TypeScript, lint dos componentes e diff check passaram. Conferidos no navegador: altura de 120 px com quatro opções, rolagem sem mudança de URL, passagem do último para o primeiro por teclado e confirmação de GSE por clique, exibindo suas páginas. Sem publicação.


## Roleta na linha da navegação

A janela agora tem cinco posições de 30 px: duas acima, uma central e duas abaixo. O centro coincide com o centro do gatilho original; enquanto aberta, a roleta substitui visualmente o gatilho, mantendo seu espaço na linha. A primeira linha recebeu 60 px de espaço superior no modo compacto para acomodar as opções acima. Seletores com poucas opções continuam circulares; o caso de opção única fica centralizado. Busca de registros fica acima da janela.

Preservados destaque central, encaixe suave e confirmação somente por ativação explícita. Verificado no navegador: cinco opções visíveis, diferença de zero pixels entre centro da opção e centro do gatilho, deslocamento para GSE sem mudar URL e carregamento das páginas de GSE após clique. TypeScript e lint passaram. Apenas no protótipo local.


## Conexões em circuito

No modo compacto de Caracterização, as hastes verticais delimitadoras são ocultadas e o caminho selecionado é conectado por traços que saem da lateral direita de um item e chegam à esquerda do próximo, com degraus ortogonais quando mudam de altura. O circuito acompanha a posição real dos itens, incluindo mudanças de página, registros com nomes diferentes, redimensionamento e rolagem.

As opções irmãs permanecem disponíveis; o traço segue a opção selecionada de cada nível. Colchetes, roletas e comparação com a versão original foram preservados. Validação: TypeScript, lint e sete testes de hierarquia passaram. Conferidos no navegador os seis níveis do GSE, atualização da ligação para Dados e roleta de cinco posições. Apenas local, sem publicação.


## Derivações por cima dos filhos

O circuito de pai para grupo agora usa uma linha horizontal acima dos filhos e derivações até o topo de cada item, incluindo opções irmãs. O grupo de páginas do GSE recebe duas derivações; as páginas do registro recebem três. A opção selecionada determina de qual pai sai a próxima ramificação. Isso substitui a regra de contornar o lado direito do nome para chegar à esquerda do filho.

Foi reservado um intervalo de 12 px entre níveis para acomodar a linha sem passar nos textos e nos colchetes. A mesma linha é calculada a partir das posições reais; filhos que quebram em outra linha recebem outra derivação externa. Os dois primeiros seletores e a subida para GSE preservam suas ligações laterais.

Quatro testes de geometria cobrem duas e três derivações, nome longo, subida e quebra de linha. Conferidos no navegador o registro GSE Matriz 02, seus grupos de páginas e a roleta de cinco posições. Apenas no protótipo local, sem publicação.


## GSE e páginas na mesma linha

Em desktop, GSE, Gestão de GSEs e Assistente de GSE ficam alinhados. O ramo sai da direita de GSE, sobe para a linha acima dos filhos e desce até cada opção. Os registros e suas páginas continuam abaixo. Em telas menores, o agrupamento vertical é preservado. Mantidos colchetes, roletas e comparação original. Conferidos alinhamento na tela e cinco testes de geometria; lint passou. Apenas local.


## Seletores no nível selecionado

No fluxo de Caracterização do protótipo, Módulos da empresa é um rótulo fixo. A roleta de módulos ocupa a posição de Caracterização; a roleta de seções ocupa a posição de GSE/Riscos/Elementos Caracterizados. A abertura centraliza o destino atual na posição definitiva da navegação, sem repetir rótulos de pais nos gatilhos. Preservada a confirmação explícita e o comportamento original no modo de comparação.

Conferidos no navegador o rótulo fixo, a roleta de módulos em Caracterização e a roleta de seções em GSE, com suas opções corretas. TypeScript, lint e diff check passaram. Apenas local.


## Categorias e demais ramificações

A primeira posição agora seleciona Módulos da empresa, Cadastros Técnicos, Bibliotecas e Curadoria, Administração ou Geral, nessa ordem, omitindo categorias sem destinos permitidos. Perfil permanece fora dessa roleta. Ao escolher outra categoria, abre seu primeiro destino permitido; confirmar a categoria atual preserva a página e o registro. As opções vêm do catálogo já filtrado por permissões.

Em Riscos, cada página/visualização/família ocupa o lugar do item selecionado, com sua própria roleta. Os percentuais de alinhamento da antiga grade de opções foram retirados dessa apresentação. Em Elementos Caracterizados, a seção, o registro e as páginas internas usam o mesmo princípio; índices originais do Wizard, páginas bloqueadas e estado de carregamento são preservados. O grupo explícito de páginas do GSE permanece como na revisão anterior.

Conferidos no navegador: categorias, troca para Cadastros Técnicos e seus níveis, Riscos → Visão geral → Dados Técnicos → Físicos e Químicos, além da seção Elementos Caracterizados. Não há elementos cadastrados na Matriz usada na conferência; a abertura de um registro real e suas páginas não pôde ser repetida nela. Dois testes cobrem os índices e bloqueios do seletor interno; três testes cobrem categorias, permissões e preservação do registro atual. TypeScript, lint e diff check passaram. Apenas local, sem publicação.


## Abertura por hover

As roletas compactas abrem ao manter o mouse sobre o item por 220 ms. Ao sair da área conjunta do gatilho e do painel, fecham após 140 ms, sem confirmar o item central. A passagem do gatilho para o painel não deve fechar a lista. A confirmação continua somente pela ativação explícita da opção. Após confirmar, a roleta não reabre sob o cursor até haver saída e reentrada.

A apresentação flutuante usa Popper sem bloquear os outros menus, a rolagem da página ou roubar foco na abertura por mouse. Clique e teclado continuam disponíveis; setas abrem e focam a opção atual, Escape fecha. O seletor de registros compartilha o comportamento, mantendo os estados desabilitados e os callbacks existentes.

Validação no navegador: abertura sem clique, fechamento ao sair com URL preservada, rolagem provisória sem navegação, confirmação por clique, ausência de reabertura após confirmar, nova abertura após reentrada, teclado e Escape. TypeScript, lint dos componentes e diff check passaram. Somente no protótipo local, sem publicação.

## Todos os níveis em uma linha horizontal

A prévia agora apresenta um único item selecionado por nível em uma faixa horizontal sem quebra de linha. Isso substitui os ramos verticais e suas derivações superiores. Colchetes e ligações curtas entre níveis permanecem; quando faltar largura, a faixa permite rolagem horizontal. Os seletores continuam usando as rotas, permissões e callbacks existentes. A comparação com a navegação original continua disponível.

Todos os seletores locais, inclusive páginas internas do GSE, usam a roleta na posição do item atual. Hover com atraso abre, sair fecha sem navegar, e somente ativar uma opção confirma a troca. A escolha atualiza os níveis dependentes à direita. A navegação por teclado preserva a lista aberta até a confirmação ou o fechamento, sem fechamento acidental por reposicionamento do layout.

Conferidos no navegador os seis níveis do GSE com centros alinhados em 191 px, incluindo registro de nome longo e página interna. Rolar de Fatores de Riscos para Dados preservou a página até o clique; o clique confirmou Dados. Conferidas também as derivações de Riscos para Dados Técnicos e Vínculo de riscos, com substituição dos níveis à direita. TypeScript, lint, diff check e os cinco testes focados de categorias e páginas internas passaram. Somente no protótipo local, mesma branch, sem publicação.

## Alternância de estilo e faixa livre da roleta

O controle de comparação e o aviso superior foram substituídos por um ícone no extremo direito da própria linha. O ícone representa o modo atual (Navegação clássica ou Navegação por roleta); nome acessível e tooltip informam o modo e a troca disponível. A alternância preserva os componentes e as rotas existentes. A alteração continua restrita ao opt-in de desenvolvimento.

A faixa horizontal reserva 72 px acima e abaixo dos gatilhos, mantendo a legenda Central de navegação fora da área das opções superiores. Na tela de Funcionários, a roleta ocupa de 92 a 242 px e o campo de pesquisa começa em 257 px, sem sobreposição. Conferidas a posição do ícone na ponta direita e a troca de ida e volta entre os dois modos. Lint, TypeScript e diff check passaram. Sem publicação.

## Revisão dos níveis em rotas externas

A identificação local de Módulos da empresa passou a usar também o resolvedor de rotas dos módulos, em ambos os modos, em vez de depender exclusivamente da correspondência do catálogo lateral. O nome do módulo atual é preservado no gatilho mesmo quando ele não está entre as opções de troca do catálogo filtrado por permissões. Não foram adicionados destinos nem permissões.

Conferência visual nos modos clássico e roleta: Monitoramento de HO → Campanhas; Gestão da empresa → Alertas → Empresas; Programas e Laudos → Criação de documentos → PGR; Cadastros Técnicos → Matrizes de Risco; Módulos da empresa → Plano de Ação, com Visão geral / Visualização PGR / Revisão e aprovação disponíveis no controle complementar da página. Essa amostra cobre as montagens compartilhadas principais; não representa abertura manual de cada página e de cada registro do sistema. Apenas no protótipo local, sem publicação.

## Plano de Ação com todos os níveis no mesmo estilo

Os seletores internos do Plano de Ação agora são filhos da navegação contextual, compartilhando o modo selecionado e a faixa horizontal. No modo roleta, Módulos da empresa → Plano de Ação → Visão geral → Vínculos/Ações ficam alinhados, sem títulos e conectores verticais antigos. No modo clássico, os seletores em cards permanecem disponíveis. Fora do opt-in local, os filhos são renderizados ao lado da navegação original, sem aplicar a apresentação experimental.

Conferidos no navegador os quatro centros alinhados, a seleção provisória sem troca até o clique, a troca entre Vínculos e Ações, a substituição por Visualização PGR removendo o nível dependente, e a alternância para o modo clássico. Apenas local, sem publicação.

## Formulários, Absenteísmo, eSocial e breadcrumb externo

Formulários (incluindo Biblioteca) e Absenteísmo passam os seletores internos como filhos da navegação contextual, compartilhando o modo e a faixa horizontal; os títulos e conectores antigos são ocultados somente no modo roleta. eSocial já usa a faixa compartilhada e agora apresenta Visão geral como destino explícito quando nenhum evento está selecionado, sem título redundante na roleta. Canais de comunicação usa a barra compartilhada e não possui outro seletor de níveis fora dela; sua lista de canais é conteúdo operacional.

O breadcrumb usa, apenas no opt-in local, a identificação canônica do módulo como alternativa quando a rota externa não corresponde ao catálogo lateral. Isso inclui Módulos da empresa antes de Caracterização no Assistente de GSE, preservando os segmentos especializados seguintes. Modo clássico e produção preservam sua apresentação; não foram ampliadas permissões.

Validação: lint, TypeScript, diff check e sete testes existentes de hierarquia/alinhamento de breadcrumb passaram. A conferência visual final desta revisão NÃO foi concluída: as tentativas no Assistente, Absenteísmo e Formulários ficaram em carregamento incompleto ou timeout do navegador local. Não há evidência visual suficiente para declarar validadas as quatro telas nesta revisão. Somente local, sem publicação.

## Retomada visual com API local ativa

A API compilada existente foi iniciada na porta 3330, com configuração development e banco localhost, sem migrations, build de API ou publicação. Conferidos visualmente Formulários Aplicados, Biblioteca → Perguntas e Canais de comunicação nos modos clássico e roleta, com seus breadcrumbs completos. Conferido também Módulos da empresa → Caracterização → GSE → Assistente de GSE no breadcrumb e na navegação dos dois modos.

Encontrado e corrigido o rótulo duplicado do módulo atual quando sua opção está ausente do catálogo filtrado: a prévia usa o nome canônico da rota para exibir o módulo, sem adicionar permissões nem destinos. Lint, TypeScript e diff check passaram.

Limitação restante: Absenteísmo retorna 403 nas consultas da lista e do total da timeline; tanto endereço direto quanto link do menu retornaram a /novo/empresa. eSocial apresentou brevemente seus níveis e breadcrumb, mas também redirecionou para /novo/empresa antes de permitir concluir a conferência dos dois modos. Não foram modificados controles de acesso para contornar esses bloqueios. A validação completa dessas duas rotas permanece pendente de acesso válido na sessão local.
