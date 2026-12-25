import type { RiskInsalubritySource } from './risk-insalubrity';
export type ChemicalLegalReview = {
  version: 'CHEMICAL_LEGAL_RATIONALES_20261213';
  nr15: {
    status: string;
    reference: string;
    condition: string;
    sources: string[];
    referenceDegree: string | null;
  };
  previdenciary: {
    status: 'CODE_IDENTIFIED' | 'NOT_IDENTIFIED';
    reference: string;
    condition: string;
    sources: string[];
    esocialCode: string | null;
  };
};
export function chemicalLegalReview(
  risk: RiskInsalubritySource,
): ChemicalLegalReview | null {
  if (risk.type !== 'QUI') return null;
  const r = risk.json?.chemicalLegalReview as ChemicalLegalReview | undefined;
  if (!r || r.version !== 'CHEMICAL_LEGAL_RATIONALES_20261213') return null;
  for (const part of [r.nr15, r.previdenciary]) {
    if (
      !part ||
      typeof part.status !== 'string' ||
      typeof part.reference !== 'string' ||
      typeof part.condition !== 'string' ||
      !part.condition ||
      !Array.isArray(part.sources) ||
      !part.sources.length ||
      part.sources.some(
        (s) =>
          typeof s !== 'string' ||
          (!s.startsWith('https://') &&
            !/^\/biblioteca\/(?!.*\.\.)[a-zA-Z0-9_./\-]+(?:#[a-zA-Z0-9_=.%\-]+)?$/.test(
              s,
            )),
      )
    )
      return null;
  }
  // Do not display a stale positive explanation after a catalogue code changes.
  if ((risk.esocialCode || null) !== r.previdenciary.esocialCode) return null;
  if (!['CODE_IDENTIFIED', 'NOT_IDENTIFIED'].includes(r.previdenciary.status))
    return null;
  if (
    (r.previdenciary.status === 'CODE_IDENTIFIED') !==
    !!r.previdenciary.esocialCode
  )
    return null;
  return r;
}
export function chemicalNr15Status(review: ChemicalLegalReview) {
  const degree = { MIN: '10%', MED: '20%', MAX: '40%' }[
    review.nr15.referenceDegree || ''
  ];
  if (review.nr15.status === 'NO_SPECIFIC_ENTRY')
    return 'Sem enquadramento específico nos anexos químicos revisados';
  if (['REVIEW_REQUIRED', 'IDENTITY_REVIEW'].includes(review.nr15.status))
    return 'Revisão pendente — sem conclusão automática';
  if (review.nr15.status === 'LISTED_NO_DEGREE')
    return 'Asfixiante simples · sem grau percentual';
  if (review.nr15.status === 'ZERO_EXPOSURE')
    return 'Nenhuma exposição permitida · NR-15';
  if (review.nr15.status === 'BENZENE_13A') return 'Referência ao Anexo 13-A';
  return degree
    ? 'Grau de referência: ' + degree
    : 'Grau vinculado à atividade';
}
