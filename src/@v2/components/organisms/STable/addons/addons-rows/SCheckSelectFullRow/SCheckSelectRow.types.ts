import type { CheckboxProps } from '@mui/material';
import { TablesSelectEnum } from '../../../hooks/useTableSelect';

type SelectionAppearanceProps = Pick<
  CheckboxProps,
  | 'icon'
  | 'checkedIcon'
  | 'indeterminateIcon'
  | 'indeterminate'
  | 'inputProps'
  | 'disabled'
  | 'checked'
>;

export type SSelectRowProps = SelectionAppearanceProps & {
  id: string;
  table: TablesSelectEnum;
};

export type SSelectHRowProps = SelectionAppearanceProps & {
  ids: string[];
  table: TablesSelectEnum;
};
