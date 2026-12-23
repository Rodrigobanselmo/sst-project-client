import {
  biologicalCodes,
  validBiologicalActivities,
} from 'core/utils/biological-annex14';
import { biologicalLegacyActivities } from 'core/utils/biological-legacy-activities';

/** Same scope and normalization as the existing biological editor/persistence. */
export function isBiologicalActivityRisk(risk: any): boolean {
  return biologicalCodes(risk).length > 0;
}

/** Validate the draft contract, without requiring a positive or complete diagnostic. */
export function biologicalWizardStepError(
  step: number,
  value: any,
  risk: any,
): string | undefined {
  if (step === 0 && (value?.realActivity || '').length > 8000)
    return 'Reduza a atividade real para até 8.000 caracteres.';
  if (
    step === 0 &&
    value?.activities?.some((a: any) => a.optionalReferenceId) &&
    !value?.realActivity?.trim()
  )
    return 'Descreva a atividade real para as referências selecionadas.';
  if (
    step === 1 &&
    !value?.activities?.some((a: any) => a.activityType === 'INSALUBRIDADE')
  )
    return 'Adicione uma atividade à seleção antes de avançar. Se quiser usar a sugestão da IA, clique em “Adicionar à seleção”.';
  if (step === 2) {
    const activities = biologicalLegacyActivities(
      risk,
      value?.activities || [],
    );
    const conditions = value?.biologicalConditions;
    const draft = {
      ...value,
      activities,
      ...(conditions
        ? {
            biologicalConditions: {
              ...conditions,
              operations: Array.isArray(conditions.operations)
                ? conditions.operations.filter((o: any) =>
                    activities.some((a: any) => a.normativeCode === o.code),
                  )
                : conditions.operations,
            },
          }
        : {}),
    };
    if (!validBiologicalActivities(draft, risk))
      return 'Condições do Anexo 14 inválidas. Revise as atividades e os campos.';
  }
}
