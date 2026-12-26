import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { IUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { ProbabilityCountSource } from 'components/organisms/modals/ModalAddProbability/qualitative-probability.util';

import { IRiskDataRow } from '../../../types';

export interface EpiColumnProps {
  handleSelect: (values: Partial<IUpsertRiskData>, context?: any, onSaved?: (row: any) => void) => void | Promise<void>;
  readOnly?: boolean;
  handleRemove?: (values: Partial<IUpsertRiskData>) => void;
  handleHelp?: (dataSelect: Partial<IUpsertRiskData>) => void;
  data?: IRiskDataRow;
  risk?: IRiskFactors | null;
  planWorkspaceId?: string;
  probabilityCountSource?: ProbabilityCountSource;
}
