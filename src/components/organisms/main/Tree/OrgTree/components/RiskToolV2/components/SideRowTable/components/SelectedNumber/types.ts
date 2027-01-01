export interface SelectedNumberProps {
  informationalExclamation?: string;
  handleHelp?: () => void;
  handleSelect?: (number: number) => void;
  selectedTooltip?: React.ReactNode;
  selectedNumber?: number;
  disabledGtEqual?: number;
  disabledReason?: string;
  getDisabledReason?: (number: number) => string | undefined;
  disabledNumbers?: number[];
}
