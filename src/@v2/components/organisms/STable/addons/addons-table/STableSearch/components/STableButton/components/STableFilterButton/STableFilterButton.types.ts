import { STableButtonProps } from '../../STableButtonProps.types';

export type STableFilterButtonProps = {
  rounded?: boolean;
  onClick?: () => void;
  text?: string;
  popperTile?: string;
  children: React.ReactNode;
  /** Opt-in visual (ex.: pílula de utilidade). Default: visual legado. */
  tableButtonProps?: Partial<STableButtonProps>;
};
