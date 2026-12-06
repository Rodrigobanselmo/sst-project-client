import type { ActionButtonAppearance } from '@v2/components/atoms/SActionButton/SActionButton.styles';

/** Central policy for modal footer actions; independent of legacy MUI variant. */
export function modalActionAppearance({
  text,
  arrowBack,
  primary,
  appearance,
}: {
  text?: unknown;
  arrowBack?: boolean;
  primary: boolean;
  appearance?: ActionButtonAppearance;
}): ActionButtonAppearance {
  if (appearance) return appearance;
  const label =
    typeof text === 'string' ? text.trim().toLocaleLowerCase('pt-BR') : '';
  if (arrowBack || label === 'cancelar' || label === 'voltar')
    return 'brand-light';
  if (label === 'fechar') return 'glass';
  return primary ? 'brand-heavy' : 'glass';
}
