import {
  BENZENE_OTHER,
  benzeneSelections,
  benzeneValidationError,
} from 'core/utils/benzene-assessment';

export const BENZENE_WIZARD_STEPS = [
  {
    label: 'Atividade real',
    title: 'Qual é o trabalho executado?',
    help: 'Descreva a atividade observada. Você pode escrever ou gerar uma sugestão com IA, revisar e adotar o texto.',
  },
  {
    label: 'Enquadramento',
    title: 'Qual referência corresponde à atividade?',
    help: 'Compare o trabalho descrito com as referências disponíveis. A sugestão de IA ajuda na escolha; a seleção continua sendo sua.',
  },
  {
    label: 'Fundamentação',
    title: 'O que sustenta o posicionamento técnico?',
    help: 'Confira as condições de exposição e os controles existentes. Registre a fundamentação e, quando aplicável, confirme o posicionamento para este cenário.',
  },
  {
    label: 'Revisão final',
    title: 'Confira a avaliação antes de salvar',
    help: 'Revise o resultado e a fundamentação abaixo. Você pode voltar a qualquer etapa para corrigir os dados.',
  },
] as const;

/** Navigation validates facts/selection without forcing a diagnostic outcome or auto-confirming it. */
export function benzeneWizardStepError(
  step: number,
  value: any,
): string | undefined {
  if (
    step === 0 &&
    (!value?.realActivity?.trim() || value.realActivity.length > 8000)
  )
    return 'Descreva a atividade real com até 8.000 caracteres para avançar.';
  if (step === 1 && !benzeneSelections(value).length)
    return 'Selecione uma referência de enquadramento ou a hipótese de análise técnica para avançar.';
  if (step === 1) {
    const selected = benzeneSelections(value);
    if (
      new Set(selected.map((a) => a.normativeCode)).size !== selected.length ||
      (selected.some((a) => a.normativeCode === BENZENE_OTHER) &&
        selected.length !== 1)
    )
      return 'Revise as referências selecionadas antes de avançar.';
  }
  if (step === 2) return benzeneValidationError(value);
}

export function firstBenzeneWizardIssue(value: any, before = 3) {
  for (let step = 0; step < before; step++) {
    const message = benzeneWizardStepError(step, value);
    if (message) return { step, message };
  }
}
