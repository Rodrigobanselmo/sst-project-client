import type { GridNavigationItem } from './GridNavigationSelector';

/** Keep wizard indices and disabled guards when showing pages through a picker. */
export function getRecordPageNavigationItems({
  pages,
  activeStep,
  loading,
  goToStep,
}: {
  pages: Array<{
    option: { label: string; disabled?: boolean };
    index: number;
  }>;
  activeStep: number;
  loading: boolean;
  goToStep: (index: number) => unknown;
}): GridNavigationItem[] {
  return pages.map(({ option, index }) => ({
    id: String(index),
    label: option.label,
    href: '#',
    disabled: loading || option.disabled,
    onClick: () => {
      if (!loading && !option.disabled && index !== activeStep)
        void goToStep(index);
    },
  }));
}
