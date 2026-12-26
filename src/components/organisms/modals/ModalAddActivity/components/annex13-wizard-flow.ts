import { coalPermanenceReviewError, isCoalTstOccasionalNegative } from 'core/utils/coal-permanence';
import { annex13DeclarationReviewed } from 'core/utils/annex13-declaration';
import { nr15ChemicalReview } from 'core/utils/risk-insalubrity';

/** Scope follows catalogue metadata/references, never an agent-name guess. */
export function isAnnex13ActivityRisk(risk: any): boolean {
  if (risk?.type !== 'QUI') return false;
  const review = nr15ChemicalReview(risk);
  if (review?.annex === '13') return true;
  return (risk.activities || []).some(
    (activity: any) =>
      activity.activityType === 'INSALUBRIDADE' &&
      (/^NR15_13_/.test(activity.normativeCode || '') ||
        /NR\s*-?\s*15\b[^\n]*\bAnexo\s+13\b(?!\s*-\s*A\b)/i.test(
          `${activity.normativeReference || ''} ${activity.description || ''}`,
        )),
  );
}

/** Navigation requires an adopted insalubrity activity; Agent-specific persistence criteria remain in the existing submit handler. */
export function annex13WizardStepError(step: number, value: any, risk?: any, exposure?: unknown) {
  if (step === 2 && isCoalTstOccasionalNegative(value, exposure, risk) && !annex13DeclarationReviewed(risk,value)) return 'Revise o resultado negativo e confirme o aceite final para continuar.';
  if (step === 2) {
    const coalError = coalPermanenceReviewError(value, exposure, risk);
    if (coalError) return coalError;
  }
  if (step === 2 && risk &&
    (value?.annex13Declaration?.statement?.trim() || value?.annex13Declaration?.reviewed) &&
    !annex13DeclarationReviewed(risk, value))
    return 'Revise a caracterização técnica e confirme o aceite abaixo para continuar. A atividade, o enquadramento ou a declaração pode ter sido alterado.';
  if (
    step === 1 &&
    !value?.activities?.some((a: any) => a.activityType === 'INSALUBRIDADE')
  )
    return 'Adicione uma atividade à seleção antes de avançar. Se quiser usar a sugestão da IA, clique em “Adicionar à seleção”.';
  if (step === 0 && (value?.realActivity || '').length > 8000)
    return 'Reduza a atividade real para até 8.000 caracteres.';
  if (
    step === 0 &&
    value?.activities?.some((a: any) => a.optionalReferenceId) &&
    !value?.realActivity?.trim()
  )
    return 'Descreva a atividade real para as referências selecionadas.';
}

/** Existing valid content unlocks its following step without replaying the wizard. */
export function annex13WizardReachableStep(value: any, risk?: any, exposure?: unknown) {
  if (!value?.realActivity?.trim() || annex13WizardStepError(0, value, risk, exposure)) return 0;
  if (annex13WizardStepError(1, value, risk, exposure)) return 1;
  if (annex13WizardStepError(2, value, risk, exposure)) return 2;
  return 3;
}
