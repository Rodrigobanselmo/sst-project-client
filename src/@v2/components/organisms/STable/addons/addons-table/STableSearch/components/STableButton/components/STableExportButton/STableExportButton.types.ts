import { STableButtonProps } from '../../STableButtonProps.types';

export type STableExportMenuItem = {
  id: string;
  label: string;
  onClick: () => Promise<void> | void;
};

export type STableExportButtonProps = {
  onClick?: (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => Promise<void>;
  menuItems?: STableExportMenuItem[];
  text?: string;
  disabled?: boolean;
  /** Opt-in visual (ex.: pílula de utilidade). Default: color=info legado. */
  tableButtonProps?: Partial<STableButtonProps>;
};
