import type { ExamRiskCoverageFilter } from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage-decision.util';

export const examRiskViewCopy: Record<
  ExamRiskCoverageFilter,
  { title: string; description: string; guidance: string }
> = {
  analyzed: {
    title: 'Riscos analisados — visão geral',
    description:
      'Fatores de risco considerados na análise de exames do estabelecimento, incluindo os que ainda não possuem exames vinculados.',
    guidance:
      'Expanda um risco para consultar seus exames. As ações de adoção, revisão e configuração dependem da situação de cada risco.',
  },
  complete: {
    title: 'Cobertura completa',
    description:
      'Riscos sem recomendações pendentes: exames adotados ou decisões válidas de não adoção, sem exames exclusivamente locais.',
    guidance:
      'Consulte os exames e os detalhes da cobertura. Para editar um vínculo, abra o detalhamento dos vínculos de exames.',
  },
  recommendationAvailable: {
    title: 'Recomendações disponíveis',
    description:
      'Riscos com exames recomendados pela Biblioteca SimpleSST e nenhum exame adotado pela empresa.',
    guidance:
      'Expanda o risco para consultar as recomendações e completar a cobertura. Revise com IA ou adicione exames pelo (+).',
  },
  partiallyAdopted: {
    title: 'Cobertura incompleta',
    description:
      'Riscos com exames adotados e recomendações ainda pendentes. Também podem existir exames locais.',
    guidance:
      'Consulte as pendências, complete a cobertura, revise com IA ou configure os exames manualmente.',
  },
  noLibraryRecommendation: {
    title: 'Sem recomendação',
    description:
      'Riscos sem recomendação aplicável da Biblioteca SimpleSST e sem exames adotados.',
    guidance: 'Solicite uma análise com IA ou cadastre os exames manualmente.',
  },
  localOnly: {
    title: 'Exclusivamente locais',
    description:
      'Riscos com exames adotados pela empresa e sem recomendação aplicável da Biblioteca SimpleSST. Essa situação não indica, por si só, um erro.',
    guidance:
      'Consulte os vínculos, revise a compatibilidade ou solicite uma revisão com IA.',
  },
  recommendedWithoutAdoptedExam: {
    title: 'Sem nenhum exame adotado',
    description:
      'Riscos com recomendação aplicável da Biblioteca SimpleSST, mas nenhum exame adotado pela empresa. Podem coincidir com a visão de recomendações disponíveis.',
    guidance:
      'Expanda o risco para consultar as recomendações e completar a cobertura. Revise com IA ou adicione exames pelo (+).',
  },
};

