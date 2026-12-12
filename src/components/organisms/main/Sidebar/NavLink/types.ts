import { ElementType } from 'react';

import { LinkProps } from '@mui/material';

import { ModalEnum } from 'core/enums/modal.enums';

export interface INavLinkProps extends LinkProps {
  icon: ElementType;
  hideMarker?: boolean;
  href?: string;
  /** Prefixo opcional para matcher de item ativo. */
  activePrefix?: string;
  /**
   * Força o estado ativo sem prefixo largo.
   * Uso restrito ao pai-link Home da Gestão da Empresa.
   */
  forceActive?: boolean;
  modalName?: ModalEnum;
  text: string;
  description: string;
  image?: string;
  deep?: number;
  imageType?: 'cat' | 'esocial';
  shouldMatchExactHref?: boolean;
  isAlwaysClose?: boolean;
  canOpen?: boolean;
  /** Quando definido, controla expansão do submenu conforme a rota atual. */
  forceShowSubItems?: boolean;
  /** Itens principais de um mesmo grupo (ex.: Cadastro), alinhados entre si. */
  isMenuPeer?: boolean;
  /** Quando false, evita deslocamento do toggle de expansão em submenus pares. */
  expandToggleOffset?: boolean;
}
