# Publicação integral homologada — GAIA — 30/12/2026

Autorização expressa do usuário: publicar todo o código homologado e levar à operação todos os elementos caracterizados e dados da GAIA local, com exemplos, controles, recomendações, fotos, avaliações e históricos.

Escopo funcional: Anexos NR-15 físicos, químicos e biológicos; redação técnica e paridade de apresentação tela/Word; revisão e neutralização específicas; periculosidade; histórico quantitativo de radiação e vibração; fluxos de edição, EPIs e diagnósticos recolhíveis; documentos bibliográficos e imagem do Anexo 6. A revisão final do Anexo 5 inclui todas as doses aplicáveis, período comum, técnicas dosimétricas, pendências concretas sem narrativa obrigatória, separação entre novas medições e correções, salvamento idempotente e fundamentação pericial homologada.

As mudanças foram transportadas para checkouts isolados a partir de origin/master (API) e origin/main (client). A área de trabalho e o servidor local foram preservados. next-env.d.ts não integra o commit funcional. Sem mudança de schema, migrations, dependências, credenciais, configuração de deploy ou workflows operacionais existentes; novo workflow restrito ao transporte GAIA, com inspeção, ensaio com rollback, aplicação e verificação.

## Inventário dos dados

- CompanyCharacterization: 93
- HomogeneousGroup: 93
- RiskFactorData: 154
- CompanyCharacterizationPhoto: 164
- CompanyCharacterizationFile: 2
- _HomogeneousGroupToWorkspace: 93
- HierarchyOnHomogeneous: 104
- _GenerateSourceToRiskFactorData: 153
- _engs: 166
- _adms: 182
- _EpiToRiskFactorData: 21
- RecMedOnRiskData: 594
- RiskFactorDataRec: 554
- RiskFactorDataMatrixLog: 378
- RiskFactorDataWorkspaceEvaluation: 105
- RiskFactorProbability: 36
- RiskFactorDataRecPhoto: 2
- RiskFactorDataRecComments: 4
- Hierarchy: 110
- _HierarchyToWorkspace: 110
- RiskFactors: 86
- RiskFactorGroupData: 1
- GenerateSource: 146
- rec_med_catalog_pair: 668
- RecMed: 1456
- Epi: 21
- CharacterizationPhotoRecommendation: 2
- RiskFactorDataRecDerivedMeasure: 1
- SystemFile: 2

Mídias: 147 arquivos únicos conferidos por SHA-256; 27 arquivos locais preparados para armazenamento operacional. Catálogos e dependências relacionados são transportados, sem criar/remapear revisores nem forjar aceites. Históricos existentes são preservados; conflitos interrompem o transporte. Remoções limitam-se a vínculos diretos das avaliações autorizadas para refletir o estado local; não excluem cadastros ou históricos.

## Validação

API: build aprovado; 133 suites/6.472 testes Jest aprovados; duas suites Node verificadas, com ajuste de localização dos helpers de paridade entre checkouts. Client: build webpack aprovado (Turbopack não aceita node_modules simbólico fora da raiz do checkout de validação), 18 suites/165 testes Jest e verificação de renderização direta aprovados. O produto não teve sua configuração alterada por essa limitação local. Pacote de dados: seis travas de segurança testadas; ensaio local completo revertido, sem diferenças além das 27 URLs locais.

Não gerar documentos ocupacionais nesta publicação. Ordem: API/deploy/migrations, dados GAIA (INSPECT/PRECHECK/APPLY/VERIFY) e client; verificar mídia e fontes no domínio oficial. Resultados finais de operação serão acrescentados após execução.
