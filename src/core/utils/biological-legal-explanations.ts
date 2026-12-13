import type { BiologicalReview } from './biological-review';
export type BiologicalLegalExplanation = {
  status:
    | 'LISTED'
    | 'NO_SPECIFIC_ENTRY'
    | 'SEPARATE_IDENTITY'
    | 'SCENARIO_DEPENDENT';
  reference: string;
  condition: string;
  sources: string[];
};
export type BiologicalLegalExplanations = {
  version: 'BIO_LEGAL_RATIONALES_20261213';
  reviewedAt: string;
  nr15: BiologicalLegalExplanation;
  previdenciary: BiologicalLegalExplanation;
};
const valid = (
  v: BiologicalLegalExplanation | undefined,
): v is BiologicalLegalExplanation =>
  !!v &&
  [
    'LISTED',
    'NO_SPECIFIC_ENTRY',
    'SEPARATE_IDENTITY',
    'SCENARIO_DEPENDENT',
  ].includes(v.status) &&
  typeof v.reference === 'string' &&
  typeof v.condition === 'string' &&
  !!v.condition.trim() &&
  Array.isArray(v.sources) &&
  !!v.sources.length &&
  v.sources.every((s) => typeof s === 'string' && s.startsWith('https://'));

/** Legal explanations are visible independently of whether a positive tag exists. */
export function biologicalLegalEntries(review: BiologicalReview) {
  const r = review.legalExplanations;
  if (
    r?.version === 'BIO_LEGAL_RATIONALES_20261213' &&
    valid(r.nr15) &&
    valid(r.previdenciary)
  ) {
    return [
      {
        title: 'Insalubridade · NR-15',
        ...r.nr15,
        statusLabel: statusLabel(
          r.nr15.status,
          review.referenceDegree
            ? 'Grau de referência: ' +
                (review.referenceDegree === 'MAX' ? '40%' : '20%')
            : 'Referência trabalhista',
        ),
      },
      {
        title: 'Previdência · Decreto 3.048, Anexo IV',
        ...r.previdenciary,
        statusLabel: statusLabel(
          r.previdenciary.status,
          review.esocialCode
            ? 'Código eSocial: ' + review.esocialCode
            : 'Referência previdenciária',
        ),
      },
    ];
  }
  // Compatible with the period between deploying the client and enriching the catalogue.
  return [
    {
      title: 'Fundamentação do cadastro biológico',
      reference: review.normativeReference || '',
      condition: review.condition,
      sources: review.sources,
      statusLabel:
        review.status === 'NO_SPECIFIC_ENTRY'
          ? 'Sem enquadramento específico para a descrição cadastrada'
          : review.status === 'SCENARIO_DEPENDENT'
            ? 'Enquadramento definido no cenário de uso'
            : review.legalBasis === 'NR15_ANNEX14'
              ? 'Referência trabalhista · Anexo 14'
              : 'Referência previdenciária · Anexo IV',
    },
  ];
}
function statusLabel(
  status: BiologicalLegalExplanation['status'],
  listed: string,
) {
  return status === 'LISTED'
    ? listed
    : status === 'SEPARATE_IDENTITY'
      ? 'Referência mantida em cadastro independente'
      : status === 'SCENARIO_DEPENDENT'
        ? 'Enquadramento definido no cenário de uso'
        : 'Sem enquadramento específico para a descrição cadastrada';
}
