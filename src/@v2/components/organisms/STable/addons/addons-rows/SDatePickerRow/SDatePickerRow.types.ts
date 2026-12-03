import { ReactNode } from 'react';

export type SDatePickerRowProps = {
  borderRadius?: string;
  textColor?: string;
  onChange: (date: Date | null) => void;
  onClear?: () => void;
  date: Date | null;
  emptyDate?: string;
  loading?: boolean;
};
