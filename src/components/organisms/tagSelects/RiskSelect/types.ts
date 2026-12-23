import type { ActionButtonAppearance } from '@v2/components/atoms/SActionButton/SActionButton.styles';
import { ReactNode } from 'react';

import { BoxProps, MenuProps } from '@mui/material';

import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';

export interface ITypeSelectProps extends BoxProps {
  polished?: boolean;
  /** Restrict a workflow to eligible origins; an empty array shows no options. */
  allowedRiskIds?: string[];
  riskTypeAppearance?: 'solid' | 'glass';
  actionAppearance?: ActionButtonAppearance;
  hideRiskIcon?: boolean;
  actionIcon?: ReactNode;
  /** Fixed operational command label; selection remains in the menu and title. */
  actionLabel?: string;
  linkageContext?: {
    companyId: string;
    workspaceId?: string;
    companyName: string;
    workspaceName?: string;
  };
  selectedRiskIds?: (string | number)[];
  large?: boolean;
  multiple?: boolean;
  handleSelect?: (selectedIds: (string | number)[] | IRiskFactors) => void;
  text?: string;
  active?: boolean;
  disabled?: boolean;
  error?: boolean;
  bg?: string;
  borderActive?: 'error' | 'info' | 'warning' | 'success';
  tooltipTitle?: ReactNode;
  representAll?: boolean;
  menuProps?: Partial<Omit<MenuProps, 'open' | 'onClose' | 'anchorEl'>> & { catalogueLayout?: boolean };
}
