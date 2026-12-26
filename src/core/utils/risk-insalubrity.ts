import { physicalInsalubrity } from './physical-review';
import {
  biologicalClassification,
  biologicalReview,
} from './biological-review';
export type RiskInsalubritySource = {
  activities?: { normativeCode?: string; activityType?: string }[];
  name?: string | null;
  esocialCode?: string | null;
  type?: string | null;
  grauInsalubridade?: string | null;
  cas?: string | null;
  json?: { [key: string]: unknown } | null;
};
export type Nr15ChemicalReview = {
  version: string;
  status: string;
  annex: string;
  subject: string;
  condition: string;
  possibleDegrees: string[];
  referenceDegree: string | null;
  degreeDefinition?: 'ACTIVITY_LINKED';
  identity: { cas: string | null; name: string };
  eligibility?: {
    version: string;
    decision: 'ELIGIBLE' | 'NOT_ESTABLISHED' | 'IDENTITY_REVIEW';
    family: string;
  };
};
const percentages: Record<string, number> = { MIN: 10, MED: 20, MAX: 40 };
const statuses: Record<string, string> = {
  GRADED: 'Grau de referência identificado',
  CONDITIONAL_ACTIVITY: 'Enquadramento condicionado à atividade',
  NO_SPECIFIC_ENTRY: 'Sem enquadramento específico · NR-15 (11–13)',
  REVIEW_REQUIRED: 'Enquadramento a confirmar',
  IDENTITY_REVIEW: 'Identidade química a confirmar',
  LISTED_NO_DEGREE: 'Asfixiante simples · sem grau percentual',
  ZERO_EXPOSURE: 'Nenhuma exposição permitida · NR-15',
  BENZENE_13A: 'Benzeno · referência ao Anexo 13-A',
};
export function nr15ChemicalReview(
  risk: RiskInsalubritySource,
): Nr15ChemicalReview | null {
  // This expressly listed physical operation remains FIS; other physical agents stay outside this review.
  const telegraphy = risk.type === 'FIS' && risk.activities?.some((activity) =>
    activity.activityType === 'INSALUBRIDADE' &&
    activity.normativeCode === 'NR15_A13_COMPLETION_MORSE',
  );
  if (risk.type && risk.type !== 'QUI' && !telegraphy) return null;
  const physical = risk.json?.physicalReview as {
    version?: string;
    identity?: { name?: string };
    nr15?: { annex?: string; status?: string; referenceDegree?: string; condition?: string; subject?: string };
  } | undefined;
  if (telegraphy && (physical?.version !== 'PHYSICAL_LEGAL_REVIEW_20261213' ||
      physical.identity?.name !== risk.name || physical.nr15?.annex !== '13' ||
      physical.nr15.status !== 'LISTED' || physical.nr15.referenceDegree !== 'MED' ||
      !physical.nr15.condition || !physical.nr15.subject)) return null;
  const value = telegraphy ? {
    version: 'NR15_CHEMICAL_REVIEW_20261212',
    status: 'CONDITIONAL_ACTIVITY',
    annex: '13',
    subject: physical!.nr15!.subject,
    condition: physical!.nr15!.condition,
    referenceDegree: 'MED',
    possibleDegrees: ['MED'],
    identity: { name: risk.name, cas: risk.cas || null },
  } : risk.json?.nr15ChemicalReview;
  if (!value || typeof value !== 'object') return null;
  const r = value as Partial<Nr15ChemicalReview>;
  if (
    r.version !== 'NR15_CHEMICAL_REVIEW_20261212' ||
    !r.status ||
    !statuses[r.status] ||
    typeof r.annex !== 'string' ||
    typeof r.subject !== 'string' ||
    typeof r.condition !== 'string' ||
    !Array.isArray(r.possibleDegrees) ||
    r.possibleDegrees.some((g) => !percentages[g]) ||
    !r.identity ||
    typeof r.identity.name !== 'string' ||
    !(r.identity.cas === null || typeof r.identity.cas === 'string') ||
    !(
      r.referenceDegree === null ||
      (typeof r.referenceDegree === 'string' && percentages[r.referenceDegree])
    )
  )
    return null;
  if (
    r.eligibility &&
    (r.eligibility.version !== 'NR15_ELIGIBILITY_17_20261212' ||
      !['ELIGIBLE', 'NOT_ESTABLISHED', 'IDENTITY_REVIEW'].includes(
        r.eligibility.decision,
      ) ||
      typeof r.eligibility.family !== 'string')
  )
    return null;
  if (
    r.degreeDefinition !== undefined &&
    r.degreeDefinition !== 'ACTIVITY_LINKED'
  )
    return null;
  return r as Nr15ChemicalReview;
}
export function riskInsalubrity(
  risk: RiskInsalubritySource,
): { label: string; detail: string; annex?: string } | null {
  if (risk.type === 'FIS') return physicalInsalubrity(risk);
  if (risk.type === 'BIO')
    return biologicalReview(risk)?.legalBasis === 'NR15_ANNEX14'
      ? biologicalClassification(risk)
      : null;
  if (risk.type !== 'QUI') return null;
  const review = nr15ChemicalReview(risk);
  const degree = risk.grauInsalubridade || null;
  if (!review && risk.json?.nr15ChemicalReview)
    return {
      label: 'Revisão NR-15 pendente',
      detail: 'Os dados da revisão precisam ser conferidos.',
    };
  if (!review)
    return percentages[degree || '']
      ? {
          label: 'Insalubre · ' + percentages[degree!] + '%',
          detail:
            'Grau cadastrado. A caracterização depende das condições de trabalho e da avaliação técnica.',
        }
      : null;
  if (
    (review.identity.cas || '').trim() !== (risk.cas || '').trim() ||
    review.referenceDegree !== degree
  )
    return {
      label: 'Revisão NR-15 pendente',
      detail:
        'A identidade ou o grau mudou após a revisão. Conferir novamente o enquadramento.',
    };
  if (review.degreeDefinition === 'ACTIVITY_LINKED')
    return {
      label: 'Insalubre — grau vinculado à atividade',
      detail: 'NR-15 · Anexo ' + review.annex + '. ' + review.condition,
      annex: review.annex,
    };
  const graded =
    review.status === 'GRADED' ||
    (review.status === 'CONDITIONAL_ACTIVITY' &&
      review.possibleDegrees.length === 1);
  const eligible = review.eligibility?.decision === 'ELIGIBLE';
  const unconfirmed = review.eligibility?.decision === 'NOT_ESTABLISHED';
  return {
    label: eligible
      ? 'Elegível à insalubridade' +
        (graded && degree && percentages[degree]
          ? ' · ' + percentages[degree] + '%'
          : '')
      : unconfirmed
        ? 'Elegibilidade NR-15 a confirmar'
        : graded && degree && percentages[degree]
          ? 'Insalubre · ' +
            percentages[degree] +
            '%' +
            (review.status === 'CONDITIONAL_ACTIVITY' ? ' (cond.)' : '')
          : statuses[review.status],
    detail:
      'NR-15 · Anexo ' +
      review.annex +
      ' · ' +
      review.subject +
      '. ' +
      review.condition,
    annex: review.annex,
  };
}

/** Asfixia is identified independently from the legal percentage assigned to the agent. */
export function riskAsphyxiant(risk: RiskInsalubritySource): {
  label: string;
  detail: string;
} | null {
  if (risk.type !== 'QUI') return null;
  // Already identified in the catalogue; exact CAS, never a generic gas/name match.
  // CO: CDC/NIOSH HETA-2007-0199-3075, Appendix B.
  // Cyanogen: EPA manual, https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=9101CSVK.TXT
  if (['630-08-0', '460-19-5'].includes((risk.cas || '').trim())) {
    return {
      label: 'Asfixiante químico',
      detail:
        'Classificação toxicológica de asfixiante químico já identificada no catálogo; independente do grau de insalubridade.',
    };
  }
  const review = nr15ChemicalReview(risk);
  if (
    review?.status !== 'LISTED_NO_DEGREE' ||
    (review.identity.cas || '').trim() !== (risk.cas || '').trim()
  )
    return null;
  return {
    label: 'Asfixiante simples',
    detail: review.subject + '. ' + review.condition,
  };
}

export function hasActivityLinkedInsalubrity(
  risk: RiskInsalubritySource,
): boolean {
  const review = nr15ChemicalReview(risk);
  return (
    risk.type === 'QUI' &&
    review?.degreeDefinition === 'ACTIVITY_LINKED' &&
    (review.identity.cas || '').trim() === (risk.cas || '').trim()
  );
}
