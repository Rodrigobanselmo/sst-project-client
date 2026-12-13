import type { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { biologicalReview } from './biological-review';

export const ESOCIAL_UNASSESSED = '__ESOCIAL_UNASSESSED__';
export const ESOCIAL_NOT_IDENTIFIED = '__ESOCIAL_NOT_IDENTIFIED__';
export const isEsocialClassificationOption = (id?: string) =>
  id === ESOCIAL_UNASSESSED || id === ESOCIAL_NOT_IDENTIFIED;

type ClassificationRisk = Partial<
  Pick<IRiskFactors, 'esocialCode' | 'esocial' | 'isPPP' | 'json'>
> & { type?: string | null };
export function riskEsocialClassification(risk: ClassificationRisk) {
  const code = risk.esocial?.id || risk.esocialCode;
  if (code && !isEsocialClassificationOption(code))
    return {
      label: code,
      code,
      status: 'CODE_IDENTIFIED' as const,
      source: 'EXISTING_CODE',
    };
  if (biologicalReview(risk)?.legalBasis === 'NR15_ANNEX14')
    return {
      label: 'Não se aplica · cadastro NR-15',
      status: 'NOT_IDENTIFIED' as const,
      source: 'BIOLOGICAL_LEGAL_BASIS',
    };
  const explicit = risk.json?.esocialClassification as
    | { status?: string; source?: string }
    | undefined;
  if (explicit?.status === 'NOT_IDENTIFIED')
    return {
      label:
        explicit.source === 'PPP_UNCHECKED_INITIAL_RULE'
          ? 'Sem código eSocial identificado — provisório'
          : 'Sem código eSocial identificado',
      status: 'NOT_IDENTIFIED' as const,
      source: explicit.source || 'MANUAL',
    };
  if (explicit?.status === 'UNASSESSED')
    return {
      label: 'Não avaliado',
      status: 'UNASSESSED' as const,
      source: 'MANUAL',
    };
  if (risk.isPPP === false)
    return {
      label: 'Sem código eSocial identificado — provisório',
      status: 'NOT_IDENTIFIED' as const,
      source: 'PPP_UNCHECKED_INITIAL_RULE',
    };
  return {
    label: 'Não avaliado',
    status: 'UNASSESSED' as const,
    source: 'DEFAULT',
  };
}
