import { MedTypeEnum } from 'project/enum/medType.enum';
import { RecTypeEnum } from 'project/enum/recType.enum';
import { GrauInsalubridadeEnum, RiskEnum } from 'project/enum/risk.enums';
import { StatusEnum } from 'project/enum/status.enum';

import { IEsocialTable24 } from './IEsocial';
import { IHierarchy } from './IHierarchy';
import { IRiskData } from './IRiskData';
import { IExamToRisk } from './IExam';

export enum ActivityTypeEnum {
  PERICULOSIDADE = 'PERICULOSIDADE',
  INSALUBRIDADE = 'INSALUBRIDADE',
  NOCIVIDADE_PREVIDENCIARIA = 'NOCIVIDADE_PREVIDENCIARIA',
}

export type RiskFactorActivities = {
  description: string;
  grauInsalubridade?: GrauInsalubridadeEnum | null;
  normativeCode?: string;
  normativeReference?: string;
  activityType?: ActivityTypeEnum;
  subActivities?: {
    description: string;
  }[];
};

export interface IRecMed {
  id: string;
  recName: string;
  medName: string;
  riskId: string;
  riskSubTypeId?: number | null;
  riskScopes?: { riskId: string; riskSubTypeId: number | null }[] | null;
  companyId: string;
  system: boolean;
  status: StatusEnum;
  medType?: MedTypeEnum;
  recType?: RecTypeEnum;
  /** Origem do vínculo neste fator. EXISTING_CONTROL é correspondência de controle existente. */
  origin?: 'STANDARD' | 'EXISTING_CONTROL';
  linkedControlRecMedId?: string | null;
  created_at: string;
  engsRiskData: IEngsRiskData;
  isAll: boolean;
}

export interface IEngsRiskData {
  recMedId: string;
  riskFactorDataId?: string;
  efficientlyCheck?: boolean;
  recMed?: IRecMed;
}

export interface IRecMedRiskData {
  recMedId: number;
  riskFactorDataId?: string;
  efficientlyCheck?: boolean;
  recMed?: IRecMed;
}

export interface IAdmMeasures {
  id: string;
  name: string;
  riskId: string;
  companyId: string;
  system: boolean;
  status: StatusEnum;
  created_at: string;
}

export interface IGenerateSource {
  id: string;
  name: string;
  riskId: string;
  companyId: string;
  system: boolean;
  status: StatusEnum;
  created_at: string;
  recMeds?: IRecMed[];
  isAll: boolean;
}

export interface IRecMedCreate {
  recName?: string;
  medName?: string;
  riskId?: string;
  status?: StatusEnum;
  localId?: string | number;
}

export interface IGenerateSourceCreate {
  name?: string;
  riskId?: string;
  status?: StatusEnum;
  localId?: string | number;
}

export interface IRiskDocInfo {
  id: number;
  riskId: string;
  companyId: string;
  hierarchyId: string;
  hierarchy: IHierarchy;
  created_at: Date;

  isAso: boolean;
  isPGR: boolean;
  isPCMSO: boolean;
  isPPP: boolean;
}
export interface IRiskFactors {
  id: string;
  name: string;
  type: RiskEnum;
  system: boolean;
  severity: number;
  representAll: boolean;
  recMed: IRecMed[];
  generateSource: IGenerateSource[];
  companyId: string;
  appendix: string;
  propagation: string[];
  created_at: string;
  status: StatusEnum;
  /** Soft-delete; se preenchido, estado efetivo é INACTIVE mesmo com status ACTIVE legado. */
  deleted_at?: string | Date | null;
  exame?: string;
  symptoms?: string;
  /** Órgãos-alvo ou partes do corpo potencialmente afetadas. */
  affectedRegion?: string;
  /** Vias de absorção / entrada no organismo. */
  absorptionRoutes?: string;
  method?: string;
  unit?: string;
  cas?: string;
  /** Índice textual já persistido no RiskFactor; usado só para busca no seletor. */
  search?: string;
  breather?: string;
  nr15lt?: string;
  vmp?: string;
  twa?: string;
  stel?: string;
  acgihCeiling?: string;
  ipvs?: string;
  nioshRel?: string;
  nioshStel?: string;
  nioshCeiling?: string;
  oshaPel?: string;
  oshaStel?: string;
  oshaCeiling?: string;
  aihaWeel?: string;
  aihaWeelStel?: string;
  aihaWeelCeiling?: string;
  /**
   * Metadata opcional do RiskFactor (ex.: json.ipvs com unit/reference).
   * Leitura via API; writers devem fazer merge, nunca overwrite.
   */
  json?: {
    asbestosAcgihReview?: {
      version: 1;
      sources: { title: string; url: string }[];
    };
    rsdata?: unknown;
    ipvs?: {
      unit?: string;
      reference?: string;
      origin?: string;
    };
    limits?: unknown;
    [key: string]: unknown;
  } | null;
  pv?: string;
  pe?: string;
  isEmergency?: boolean;
  carnogenicityACGIH?: string;
  carnogenicityLinach?: string;
  activities?: RiskFactorActivities[];
  otherAppendix?: string;
  synonymous?: string[];
  coments?: string;
  grauInsalubridade?: GrauInsalubridadeEnum;

  isAso: boolean;
  isPGR: boolean;
  isPCMSO: boolean;
  isPPP: boolean;

  examToRisk?: IExamToRisk[];
  docInfo?: IRiskDocInfo[];
  riskFactorData?: IRiskData[];
  subTypes: {
    sub_type: {
      id: string;
      name: string;
    };
  }[];

  quantitativeLimitApplicable?: boolean;
  esocialCode: string;
  esocial?: IEsocialTable24;
}
