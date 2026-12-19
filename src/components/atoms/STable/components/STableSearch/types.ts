import { ReactNode } from 'react';

import { BoxProps, SxProps, Theme } from '@mui/material';
import { SButtonProps } from 'components/atoms/SButton/types';
import { SInputProps } from 'components/atoms/SInput/types';

import { IFilterIconProps } from '../STableFilter/STableFilterIcon/types';

export type STableButtonProps = Omit<SButtonProps, 'color'> & {
  addText?: ReactNode;
  icon?: any;
  color?: string;
  tooltip?: string;
};

export type STableSearchProps = SInputProps & {
  roundedActions?: boolean;
  commandActions?: boolean;
  onAddClick?: () => void;
  addDisabled?: boolean;
  addDisabledReason?: string;
  addText?: ReactNode;
  /** Renders after export/import controls and before the filter icon (e.g. Colunas). */
  toolbarBeforeFilter?: ReactNode;
  /** Inline addon after Adicionar (e.g. switch). Grouped with the other actions. Default: empty. */
  toolbarAfterAdd?: ReactNode;
  /** Inline addon after Atualizar/Upload (e.g. Reset). Grouped with the other actions. Default: empty. */
  toolbarAfterReload?: ReactNode;
  /** When true, `toolbarBeforeFilter` is grouped with Filtrar. */
  pinToolbarWithFilter?: boolean;
  controlsAfterSearch?: boolean;
  toolbarSx?: SxProps<Theme>;
  /** Opt-in optical glass shell. Default false; protected form routes always retain the previous finish. */
  glass?: boolean;
  /** Atualizar / Upload usam fill de identidade. Default: cinza legado. */
  identitySquareActions?: boolean;
  filterButtonSx?: SxProps<Theme>;
  /** Opt-in: Aplicar / Limpar no rodapé do painel de filtro. Default: false. */
  showFilterPanelActions?: boolean;
  filterProps?: IFilterIconProps;
  onExportClick?: () => void;
  onImportClick?: () => void;
  onReloadClick?: () => void;
  loadingReload?: boolean;
  /** Bottom margin of the toolbar row. Default: 10. */
  mb?: number;
  // onImportClick?: () => void;
  boxProps?: Partial<BoxProps>;
  icon?: any;
  color?: string;
  sm?: boolean;
};
