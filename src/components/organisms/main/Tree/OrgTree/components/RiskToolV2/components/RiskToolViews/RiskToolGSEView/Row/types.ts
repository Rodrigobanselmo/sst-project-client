import { IGhoState } from 'store/reducers/hierarchy/ghoSlice';

import { IGho } from 'core/interfaces/api/IGho';
import { IRiskData } from 'core/interfaces/api/IRiskData';
import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';

export interface SideRowProps {
  risk: IRiskFactors;
  riskData?: IRiskData;
  riskGroupId: string;
  cleanHierarchy?: boolean;
  showDivider?: boolean;
  readOnly?: boolean;
  showOrigin?: boolean;
  showEditHereAction?: boolean;
}
