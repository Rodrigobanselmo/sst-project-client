import { ReactNode } from 'react';
import { BoxProps } from '@mui/material';

import { IEpi } from 'core/interfaces/api/IEpi';
import { IExam } from 'core/interfaces/api/IExam';
import { IRiskData } from 'core/interfaces/api/IRiskData';
import { IRecMed, IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { IUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { ProbabilityCountSource } from 'components/organisms/modals/ModalAddProbability/qualitative-probability.util';

import { IRiskDataRow } from '../../types';

export interface RowColumnsProps extends BoxProps {
  handleSelect: (values: Partial<IUpsertRiskData>, context?: any, onSaved?: (row: any) => void) => Promise<void>;
  handleRemove: (values: Partial<IUpsertRiskData>) => Promise<void>;
  riskData?: IRiskData | IRiskDataRow;
  risk: IRiskFactors | null;
  handleEditEpi: (epi: IEpi) => Promise<void>;
  handleEditEngs: (epi: IRecMed) => Promise<void>;
  handleEditExams: (exam: IExam) => Promise<void>;
  handleHelp: (data: Partial<IUpsertRiskData>) => Promise<void>;
  recordHeading?: ReactNode;
  examsOnly?: boolean;
  isSelected?: boolean;
  hide?: boolean;
  isLoading?: boolean;
  isRepresentAll?: boolean;
  isDeleteLoading?: boolean;
  showEndDate?: boolean;
  selectedRisks?: IRiskFactors[];
  handleDeleteRiskData?: () => void;
  /** Workspace do Plano de Ação (URL ou id composto do GHO) para filtrar `dataRecs`. */
  planWorkspaceId?: string;
  probabilityCountSource?: ProbabilityCountSource;
  readOnly?: boolean;
}
