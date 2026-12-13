import type { BiologicalLegalExplanations } from './biological-legal-explanations';
export type BiologicalRiskSource = {
  type?: string | null;
  name?: string | null;
  grauInsalubridade?: string | null;
  esocialCode?: string | null;
  json?: { [key: string]: unknown } | null;
};
export type BiologicalReview = {
  version: 'BIO_LEGAL_BASES_20261213';
  legalBasis: 'NR15_ANNEX14' | 'RPS_ANNEX_IV' | 'UNSPECIFIED';
  status:
    | 'LISTED'
    | 'REVIEW_REQUIRED'
    | 'CONSOLIDATED'
    | 'NO_SPECIFIC_ENTRY'
    | 'SCENARIO_DEPENDENT';
  identity: { id: string; name: string };
  referenceDegree: 'MAX' | 'MED' | null;
  esocialCode: string | null;
  condition: string;
  legalExplanations?: BiologicalLegalExplanations;
  normativeReference: string | null;
  sources: string[];
};
export function biologicalReview(
  risk: BiologicalRiskSource,
): BiologicalReview | null {
  if (risk.type !== 'BIO') return null;
  const r = risk.json?.biologicalReview as
    | Partial<BiologicalReview>
    | undefined;
  if (
    !r ||
    r.version !== 'BIO_LEGAL_BASES_20261213' ||
    !['NR15_ANNEX14', 'RPS_ANNEX_IV', 'UNSPECIFIED'].includes(
      r.legalBasis || '',
    ) ||
    ![
      'LISTED',
      'REVIEW_REQUIRED',
      'CONSOLIDATED',
      'NO_SPECIFIC_ENTRY',
      'SCENARIO_DEPENDENT',
    ].includes(r.status || '') ||
    !r.identity ||
    typeof r.identity.name !== 'string' ||
    (risk.name != null && r.identity.name !== risk.name) ||
    typeof r.condition !== 'string' ||
    !Array.isArray(r.sources) ||
    r.sources.some((s) => typeof s !== 'string' || !s.startsWith('https://'))
  )
    return null;
  if (
    r.legalBasis === 'NR15_ANNEX14' &&
    (!['MED', 'MAX'].includes(r.referenceDegree || '') || r.esocialCode != null)
  )
    return null;
  if (
    r.legalBasis === 'RPS_ANNEX_IV' &&
    (r.referenceDegree !== null ||
      !/^03\.01\.00[1-7]$/.test(r.esocialCode || ''))
  )
    return null;
  return r as BiologicalReview;
}
export function biologicalClassification(
  risk: BiologicalRiskSource,
): { label: string; detail: string; annex?: string } | null {
  if (risk.type !== 'BIO' || !risk.json?.biologicalReview) return null;
  const r = biologicalReview(risk);
  if (
    !r ||
    (r.referenceDegree || null) !== (risk.grauInsalubridade || null) ||
    (r.esocialCode || null) !== (risk.esocialCode || null)
  )
    return {
      label: 'Revisão biológica pendente',
      detail:
        'A identidade ou os campos legais mudaram após a revisão. Conferir a base antes de classificar.',
    };
  if (r.legalBasis === 'NR15_ANNEX14')
    return {
      label:
        'Insalubre · ' +
        (r.referenceDegree === 'MAX' ? '40%' : '20%') +
        ' · NR-15',
      detail: (r.normativeReference || '') + '. ' + r.condition,
      annex: '14',
    };
  if (r.legalBasis === 'RPS_ANNEX_IV')
    return {
      label: 'Previdenciário · Anexo IV',
      detail: (r.normativeReference || '') + '. ' + r.condition,
    };
  return null;
}
