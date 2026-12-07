import { ReactNode } from 'react';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { ElementType, MouseEvent } from 'react';

import { MenuProps } from '@mui/material';
import Fuse from 'fuse.js';

export interface IMenuSearchOption extends Record<string, any> {
  value?: string | number;
  name?: string;
  checked?: boolean;
  /** Já vinculado: visível, mas não pode ser selecionado de novo. */
  locked?: boolean;
  /**
   * Motivo do bloqueio por correspondência ou vínculo.
   * Não é impresso na linha: o seletor mostra um ícone e a mensagem no tooltip.
   */
  lockedLabel?: string;
  hideWithoutSearch?: boolean;
  icon?: ElementType<any>;
}

export interface SMenuSearchProps extends Omit<MenuProps, 'open' | 'onClose'> {
  isOpen: boolean;
  /** Janela ampla para seleção de itens do catálogo no inventário. */
  catalogueLayout?: boolean;
  /** Company-themed compact entity selector. */
  polishedLayout?: boolean;
  circularCheckboxes?: boolean;
  isLoading?: boolean;
  width?: (string | number)[] | string | number;
  keys?: Fuse.FuseOptionKey<any>[];
  close: () => void;
  handleSelect: (
    option: IMenuSearchOption | string[],
    event: MouseEvent<HTMLLIElement>,
  ) => void;
  onSearch?: (value: string) => void;
  onEnter?: (value: string) => void;
  icon?: ElementType<any>;
  endAdornment?: (option: any) => ReactNode;
  startAdornment?: (option: IMenuSearchOption) => ReactNode;
  placeholder?: string;
  options: IMenuSearchOption[];
  selected?: (string | number)[];
  /**
   * Quando true, itens em `selected` ficam visíveis/marcados e não podem
   * ser clicados de novo (já vinculados no RiskTool).
   */
  lockSelected?: boolean;
  /** Mantém a ordem recebida em `options` (RecSelect já ordena por recType). */
  preserveOptionOrder?: boolean;
  optionsFieldName?: { valueField?: string; contentField?: string };
  multiple?: boolean;
  /**
   * Quando `multiple` é true, o fechamento do menu (Escape/clique fora)
   * confirma a seleção. Passe `false` para confirmar só no botão CONFIRMAR.
   * Padrão: true (comportamento atual do checklist e demais usos).
   */
  confirmSelectionOnClose?: boolean;
  additionalButton?: (e: MouseEvent<HTMLButtonElement>) => void;
  renderFilter?: () => React.ReactNode;
  /** Altura máxima da área rolável de itens (padrão: 350px). */
  listMaxHeight?: number | string;
  handleMultiSelectMenu?: (
    option: any,
    list: (string | number)[],
    e: MouseEvent<HTMLLIElement>,
  ) => void;
  asyncLoad?: boolean;
  /** Normaliza a query antes do Fuse (ex.: compactar CAS). Não aplicar em todo texto. */
  transformSearch?: (value: string) => string;
  renderContent?: (option: IMenuSearchOption) => ReactNode;
}
