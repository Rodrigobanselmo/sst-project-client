import type { EntityCategoryPickerProps } from '../RiskToolTopButtons/EntityCategoryPicker';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { IGhoState } from 'store/reducers/hierarchy/ghoSlice';

import { IGho } from 'core/interfaces/api/IGho';
import { IHierarchy } from 'core/interfaces/api/IHierarchy';

import { ViewsDataEnum } from '../../utils/view-data-type.constant';
import { ViewTypeEnum } from '../../utils/view-risk-type.constant';
import { IHierarchyTreeMapObject } from '../RiskToolViews/RiskToolRiskView/types';

export interface SideHeaderProps {
  toolbarCommands?: boolean;
  entityPickerProps?: Omit<EntityCategoryPickerProps, 'renderToolbar'>;
  scrollWithTable?: boolean;
  isAddLoading?: boolean;
  riskInit?: boolean;
  loadingCopy?: boolean;
  actions?: React.ReactNode;
  ghoQuery: IGho[];
  inputRef: any;
  /** Grupo de dados de risco atual (escopo da sincronização com o plano). */
  riskGroupId: string;
  companyId?: string;
  viewDataType: ViewsDataEnum;
  viewType: ViewTypeEnum;
  handleCopyGHO: (data: IGho | IHierarchyTreeMapObject | IHierarchy) => void;
  handleAddGHO: () => Promise<void>;
  handleEditGHO: (data: IGho) => void;
  handleSelectGHO: (
    gho: IGho | null,
    hierarchies: string[],
  ) =>
    | {
        payload: Partial<IGhoState>;
        type: string;
      }
    | undefined;
  hideGhoPicker?: boolean;
  lockedGhoName?: string;
  disableEditGho?: boolean;
}
