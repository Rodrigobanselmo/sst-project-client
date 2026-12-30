/** Quantitative vibration assessment: characterization is consulted, never matched to an operation. */
export const ANNEX8_WIZARD_STEPS = [
  { label: 'Caracterização e exposição' },
  { label: 'Fundamentação' },
  { label: 'Revisão final' },
] as const;
export function annex8WizardStepError(next: number, accepted: boolean) {
  return next > 1 && !accepted
    ? 'Revise a fundamentação e confirme a avaliação antes da revisão final.'
    : undefined;
}
