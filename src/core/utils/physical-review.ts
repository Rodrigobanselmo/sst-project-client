import type { RiskInsalubritySource } from './risk-insalubrity';

export type PhysicalReview = {
  version: 'PHYSICAL_LEGAL_REVIEW_20261213';
  identity: { id: string; name: string };
  nr15: {
    status: 'LISTED' | 'NO_SPECIFIC_ENTRY';
    annex: string | null;
    subject: string;
    referenceDegree: 'MED' | 'MAX' | null;
    condition: string;
    source: string;
    reference: string;
  };
  previdenciary: {
    status: 'LISTED' | 'NO_SPECIFIC_ENTRY';
    esocialCode: string | null;
    reference: string | null;
    condition: string;
    sources: string[];
  };
};
export function physicalReview(
  risk: RiskInsalubritySource,
): PhysicalReview | null {
  if (risk.type !== 'FIS') return null;
  const r = risk.json?.physicalReview as PhysicalReview | undefined;
  if (
    !r ||
    r.version !== 'PHYSICAL_LEGAL_REVIEW_20261213' ||
    !r.identity ||
    r.identity.name !== risk.name ||
    !['LISTED', 'NO_SPECIFIC_ENTRY'].includes(r.nr15?.status) ||
    !['LISTED', 'NO_SPECIFIC_ENTRY'].includes(r.previdenciary?.status) ||
    !['MED', 'MAX', null].includes(r.nr15.referenceDegree) ||
    (risk.grauInsalubridade || null) !== r.nr15.referenceDegree ||
    (risk.esocialCode || null) !== r.previdenciary.esocialCode ||
    typeof r.nr15.condition !== 'string' ||
    typeof r.previdenciary.condition !== 'string'
  )
    return null;
  return r;
}
export function physicalInsalubrity(risk: RiskInsalubritySource) {
  const r = physicalReview(risk);
  if (!r || r.nr15.status !== 'LISTED' || !r.nr15.referenceDegree) return null;
  return {
    label: 'Insalubre · ' + (r.nr15.referenceDegree === 'MAX' ? '40%' : '20%'),
    detail: r.nr15.reference + '. ' + r.nr15.condition,
    annex: r.nr15.annex || undefined,
  };
}
