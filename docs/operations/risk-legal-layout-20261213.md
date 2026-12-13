# Organização visual do enquadramento — 13/12/2026

Ordem dos campos: Grau de Insalubridade, Anexo, Código eSocial, Outras Normas. Mantidos os mesmos controles, valores e regras de edição. Fundamentações de químicos, físicos e biológicos sem linhas horizontais intermediárias; divisória vertical neutra central no desktop, incluindo a linha de campos. Em larguras menores, campos e fundamentações ficam empilhados, sem divisória vertical. Preservadas as linhas que iniciam seções principais e os títulos das atividades recolhíveis.

Conferência visual no Tolueno em desktop e 430 px: ordem correta, campos legíveis, fontes preservadas e justificativas conectadas visualmente aos campos. Ações existentes do formulário continuam nos componentes compartilhados. Sem alteração de banco, API ou migrações neste ajuste. Sem publicação.

## Identificação e classificação compacta

Tipo e Subtipo incorporados à Identificação em seletores pesquisáveis lado a lado no desktop e empilhados no celular. Eliminada a seção Classificação com todas as opções visíveis. A seleção atual recebe cor semântica compartilhada, incluindo os subtipos ergonômicos. Menus exibem nomes completos; opções de subtipo são filtradas por tipo. Ao mudar o tipo, o subtipo anterior e o vínculo legado do rascunho são limpos para impedir seleção incompatível. A ação Criar subtipo permanece junto ao seletor, com modal compartilhado e rodapé SModalButtons.

Conferidos carregamento da classificação existente, seis tipos, nomes completos dos subtipos químicos, troca para Físico limpando o subtipo em aba temporária sem salvar, modal Criar subtipo e largura 430 px. Build client aprovado em cópia isolada; ESLint e diff check aprovados. Nenhum cadastro salvo durante os testes; sem alterações no banco e sem publicação.

## Seções principais recolhíveis

RiskEditorBlock inicia expandido e permite recolher/reabrir pelo título, com setas direita/baixo, aria-expanded e aria-controls. Os campos continuam montados, preservando estado, registro no formulário e valores; ferramentas da seção são ocultadas junto ao conteúdo. Se surgir marcação de erro de validação em uma seção recolhida, ela é reaberta. O comportamento cobre todas as seções principais do editor, sem alterar os subgrupos existentes.

Conferidos clique, teclado, valor Tolueno e 19 campos montados após recolher Identificação; Efeitos e exposição e Avaliação e referências recolhidos/reabertos; título legível em 430 px. As seções foram deixadas expandidas ao final. ESLint e diff check aprovados. Sem publicação.

Preferência posterior aprovada: somente Identificação inicia expandida (`defaultExpanded` explícito); todas as outras seções iniciam recolhidas. Abertura independente, preservação dos campos e revelação de erros mantidas. Conferido em abertura nova: Identificação aberta e dez demais seções recolhidas. Sem publicação.
