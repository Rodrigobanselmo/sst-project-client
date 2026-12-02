/* eslint-disable @typescript-eslint/no-explicit-any */
import { ElementType, MouseEvent, ReactNode } from 'react';

import { BoxProps } from '@mui/material';
import { ISTagButtonProps } from 'components/atoms/STagButton/types';
import Fuse from 'fuse.js';

import { IMenuSearchOption, SMenuSearchProps } from '../SMenuSearch/types';

export type IAnchorEvent = (EventTarget & HTMLDivElement) | null;

export interface ISTagSearchSelectProps
  extends BoxProps,
    Partial<ISTagButtonProps> {
  text: string;
  tooltipTitle?: ReactNode;
  bg?: string;
  placeholder?: string;
  isLoading?: boolean;
  large?: boolean;
  asyncLoad?: boolean;
  selected?: (string | number)[];
  lockSelected?: boolean;
  preserveOptionOrder?: boolean;
  keys?: Fuse.FuseOptionKey<any>[];
  preventOpen?: boolean;
  handleSelectMenu?: (option: any, e: MouseEvent<HTMLLIElement>) => void;
  handleMultiSelectMenu?: (
    option: any,
    list: (string | number)[],
    e: MouseEvent<HTMLLIElement>,
  ) => void;
  options: IMenuSearchOption[];
  startAdornment?: (option: any) => ReactNode;
  onClose?: () => void;
  endAdornment?: (option: any) => ReactNode;
  optionsFieldName?: { valueField?: string; contentField?: string };
  icon?: ElementType<any> | null;
  iconItem?: ElementType<any>;
  multiple?: boolean;
  /**
   * Encaminhado ao SMenuSearch. Só altera o fluxo que passar o valor.
   * Padrão do menu: confirmar ao fechar quando `multiple`.
   */
  confirmSelectionOnClose?: boolean;
  onEnter?: (value: string) => void;
  additionalButton?: (e: MouseEvent<HTMLButtonElement>) => void;
  renderFilter?: () => React.ReactNode;
  /** Altura máxima da lista rolável do menu (padrão definido em SMenuSearch). */
  listMaxHeight?: number | string;
  error?: boolean;
  onSearch?: (value: string) => void;
  /** Encaminhado ao Fuse do SMenuSearch. */
  transformSearch?: (value: string) => string;
  renderContent?: (option: IMenuSearchOption) => ReactNode;
  renderButton?: (option: {
    large: boolean | undefined;
    icon: React.ElementType<any> | null | undefined;
    error: boolean | undefined;
    text: string;
    onClick: (e: MouseEvent<HTMLDivElement>) => void;
  }) => ReactNode;
  /** Encaminhado ao SMenuSearch/MUI Menu deste seletor. Não altera o padrão global. */
  menuProps?: Partial<Omit<SMenuSearchProps, 'isOpen' | 'close' | 'anchorEl'>>;
}
