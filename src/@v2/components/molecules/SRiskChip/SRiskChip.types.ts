import { RiskTypeEnum } from '@v2/models/security/enums/risk-type.enum';

export interface SRiskChipProps {
  accessibleContrast?: boolean;
  type: RiskTypeEnum;
  size?: 'md' | 'lg';
  subTypes?: { id: number; name: string }[];
}
