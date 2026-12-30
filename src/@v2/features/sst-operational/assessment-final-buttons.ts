import type { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';

/** Finishing a review closes it; persisting an edited assessment stays an explicit action. */
export function assessmentFinalButtons(
  buttons: IModalButton[],
  onClose: () => void,
  loading: boolean,
  saveAction?: IModalButton,
): IModalButton[] {
  const saves = saveAction ? [saveAction] : buttons.filter((button) => button.type === 'submit');
  const hasUnsavedAssessment = saves.length > 0;
  return [
    ...buttons
      .filter((button) => button.text === 'Voltar')
      .map((button) => ({ ...button, appearance: 'brand-light' as const })),
    ...saves
      .map((button) => ({ ...button, appearance: 'brand-heavy' as const })),
    {
      text: 'Concluir',
      type: 'button',
      appearance: hasUnsavedAssessment ? 'glass' : 'brand-heavy',
      onClick: onClose,
      disabled: loading,
    },
  ];
}
