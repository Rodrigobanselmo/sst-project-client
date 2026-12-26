# Release consolidada NR-15, NR-16 e exemplos GAIA — 26/12/2026

Escopo aprovado: todas as frentes desenvolvidas e homologadas desde a publicação API 216353abe / client a2e207b48. Complementos NR-16 (Anexos I a VI e radiações), NR-15 (Anexos 13/14 e carvão), fluxos de revisão e prévia, redação pericial, enquadramento por atividade, navegação e padronização visual, ordenação e divisores de risco, catálogos e campos básicos, referências, correção de proporção de fotos no relatório.

API: 53 arquivos de implementação/testes reconciliados contra origin/master; client: 79 contra origin/main. Os arquivos locais idênticos ao remoto já estão publicados e não são reenviados. Excluídos exclusivamente os guardas do ambiente local, next-env.d.ts automático, scripts históricos de preparação e variantes canceladas/arquivadas pelo usuário. Nenhuma frente aprovada atual omitida. Sem alteração de schema ou migration em relação à versão publicada (606 migrations na última implantação bem-sucedida).

Dados delimitados: 86 exemplos NR-15/NR-16 da GAIA, 135 avaliações e dependências; 126 fatores de catálogo referenciados/revisados; hierarquias com nomes profissionais e exclusão lógica de cargos sem uso. 25 novas fotos identificadas como geradas por IA e cenários hipotéticos. Recomendações a implantar e projeções didáticas permanecem identificadas; nenhuma eficácia real ou implantação fabricada. Funcionários e dados de outras avaliações/empresas preservados por guardas.

Validação: build API, TypeScript client, 5.024 testes Jest API (55 suítes), 52 testes Jest client (6 suítes), suítes node:test complementares, nove guardas de transferência e ensaio local com rollback. Build client de produção com webpack aprovado, incluindo geração das páginas. Relatório de fotos validado anteriormente em prévia real de 41 páginas com 25 legendas completas e proporções originais.

Publicação: API/master e deploy primeiro. Transferência exclusivamente pelo workflow gaia-reviewed-20261226, em INSPECT → PRECHECK (rollback) → APPLY → VERIFY; fingerprint e hash impedem aplicação com ensaio obsoleto. Mídia imutável por SHA-256 e acesso público verificado. Client/main somente após implantação API bem-sucedida e etapa de migrations confirmada. Documentação em commit separado do funcional.

Evidências completas locais: reports/all-fronts-publication-20261226. O resultado final registra SHAs e runs; este documento descreve escopo e critérios, não presume sucesso antes das confirmações operacionais.
