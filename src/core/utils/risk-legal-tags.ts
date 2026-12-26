import type { IRiskFactors } from 'core/interfaces/api/IRiskFactors';

type LegalTagSource = Partial<
  Pick<
    IRiskFactors,
    | 'otherAppendix'
    | 'activities'
    | 'grauInsalubridade'
    | 'esocialCode'
    | 'esocial'
  >
>;
/** Catalogue links only: neither exposure nor the assessment conclusion defines these tags. */
export function riskLegalTags(risk: LegalTagSource): string[] {
  const activities = risk.activities || [];
  const has = (type: string) =>
    activities.some((activity) => activity.activityType === type);
  const percentage = (
    { MIN: '10%', MED: '20%', MAX: '40%' } as Record<string, string>
  )[risk.grauInsalubridade || ''];
  const degrees = new Set([risk.grauInsalubridade, ...activities
    .filter((activity) => activity.activityType === 'INSALUBRIDADE')
    .map((activity) => activity.grauInsalubridade)]
    .filter((degree) => ['MIN', 'MED', 'MAX'].includes(degree || '')));
  const degreeByActivity = degrees.size > 1;
  const code = risk.esocial?.id || risk.esocialCode || '';
  return [
    /NR\s*[-–]?\s*16\b/i.test(risk.otherAppendix || '') || has('PERICULOSIDADE')
      ? 'Periculosidade'
      : null,
    ['MIN', 'MED', 'MAX'].includes(risk.grauInsalubridade || '') ||
    has('INSALUBRIDADE')
      ? degreeByActivity
        ? 'Insalubridade · grau por atividade'
        : percentage
        ? `Insalubridade · ${percentage}`
        : 'Insalubridade'
      : null,
    /^(01|02|03|04)\.\d{2}\.\d{3}$/.test(code) ||
    has('NOCIVIDADE_PREVIDENCIARIA')
      ? 'Nocividade previdenciária'
      : null,
  ].filter((label): label is string => !!label);
}
