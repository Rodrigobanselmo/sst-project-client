import {
  normalizeElectricityConditionsDraft,
  selectedElectricalHypotheses,
} from 'core/utils/electricity-conditions';
import { validElectricityConditions } from 'core/utils/electricity-evaluation';

/** Guard the persisted contract, allowing missing technical facts to remain pending. */
export function electricityWizardStepError(
  step: number,
  value: any,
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
    !selectedElectricalHypotheses(value?.activities || []).length
  )
    return 'Adicione uma atividade de eletricidade à seleção antes de avançar. A sugestão da IA precisa ser adicionada à seleção.';
  if (step === 2) {
    try {
      const conditions = normalizeElectricityConditionsDraft(
        value?.electricityConditions,
        value?.activities || [],
      );
      if (conditions && !validElectricityConditions(conditions))
        return 'Condições elétricas inválidas. Revise os campos informados.';
    } catch (error) {
      return (error as Error).message;
    }
  }
}
