# Anexo 12 — manganês e sílica homologados

O manganês mantém dois fatores existentes, identificados como respirável e inalável. Ambos oferecem limites NR-15 editáveis dos itens 1 e 2, resultados separados e atividades compatíveis. Cada fator mantém apenas o TLV ACGIH da própria fração. O limite adotado acompanha a medição; alterar o catálogo não reinterpreta medições históricas. Atividades são habilitadas conforme o resultado disponível; seleções anteriores incompatíveis continuam visíveis e impedem conclusão indevida.

Os dois fatores de sílica expressam o resultado como `100 × concentração / LT próprio da amostra`, com referencial de 100%. Não confundir percentual do LT com teor de quartzo. Frações são independentes. O guia Fundacentro de 2018 é citado como fonte de razões concentração/valor de referência no contexto de misturas, sem atribuir ao documento orientação específica de limite de 100% para sílica. Cópia integral e páginas pertinentes acessíveis em `/biblioteca/fundacentro-guia-estrategia-amostragem-2018.pdf#page=86` e `#page=96`.

Diagnósticos e relatórios compartilham critérios e redações. Fontes permanecem visíveis mesmo em avaliações inconclusivas. Sílica respirável e total foram expressamente homologadas pelo usuário em 27/12/2026; manganês e asbesto haviam sido homologados anteriormente.

Validação do complemento: builds API/client e TypeScript; 160 testes API, validação client de limites e preservação de JSON, seis guardas de transferência e 23 cenários de paridade client/API/gerador. Ensaio de atualização de quatro cadastros com rollback e preservação integral das avaliações. Schema e migrations inalterados. As demais frentes aprovadas já integram os deploys anteriores, conforme inventário consolidado de 26/12/2026.

Atualização cadastral exclusiva por workflow delimitado `annex12-homologated-20261227`, com INSPECT, PRECHECK com rollback, APPLY condicionado à preimagem atual e VERIFY. Não grava avaliações ou exemplos; preserva dados operacionais existentes. Publicação segue API em master, confirmação do deploy e migrations, depois client em main. Documentação mantida em commit separado do funcional.
