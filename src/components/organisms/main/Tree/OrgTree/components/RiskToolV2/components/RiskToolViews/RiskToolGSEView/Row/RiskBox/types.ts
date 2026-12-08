import { IRiskData } from 'core/interfaces/api/IRiskData';
import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';

export interface RiskToolGSEViewRowRiskBoxProps {
  hide?: boolean;
  isRepresentAll?: boolean;
  data: IRiskFactors;
  riskData?: IRiskData;
  riskGroupId: string;
  expanded?: boolean;
  onToggleExpand?: () => void;
  /** Borda externa vem do wrapper do bloco; remove borda própria. */
  framed?: boolean;
  readOnly?: boolean;
  showOrigin?: boolean;
  showOriginActions?: boolean;
  showEditHereAction?: boolean;
  /** Substitui chip e nome do fator (visualização por risco: nome do GSE). */
  headerTitle?: string;
  hideRiskAiButton?: boolean;
  hideRiskTypeTag?: boolean;
}
