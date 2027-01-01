import type {
  BenzeneAssessment,
  BenzenePrevention,
} from 'core/utils/benzene-assessment';
import type { BiologicalConditions } from 'core/utils/biological-annex14';
import type { RadiationConditions } from 'core/utils/radiation-conditions';
import type { TrafficAgentConditions } from 'core/utils/traffic-agent-conditions';
import type { MotorcycleConditions } from 'core/utils/motorcycle-conditions';
import type { RobberyConditions } from 'core/utils/robbery-conditions';
import type { FlammablesConditions } from 'core/utils/flammables-conditions';
import type { ExplosivesOperationConditions } from 'core/utils/explosives-operations';
import type { ExplosivesLoadingConditions } from 'core/utils/explosives-loading';
import type { ExplosivesPrimingConditions } from 'core/utils/explosives-priming';
import type { ExplosivesTransportConditions } from 'core/utils/explosives-transport';
import type { ExplosivesStorageConditions } from 'core/utils/explosives-storage';
import type { ElectricityConditions } from 'core/utils/electricity-conditions';
import { StatusEnum } from 'project/enum/status.enum';

import { DocumentGenerationSnapshot } from './document-generation-snapshot.types';

import { QuantityTypeEnum } from 'core/constants/maps/quantity-risks';
import { IEpi } from 'core/interfaces/api/IEpi';

import {
  RiskRecTextTypeEnum,
  RiskRecTypeEnum,
} from './../../../project/enum/RiskRecType.enum';
import { IDocumentData } from './IDocumentData';
import { IExam } from './IExam';
import { IGho } from './IGho';
import { IHierarchy } from './IHierarchy';
import { IGenerateSource, IRecMed, IRiskFactors } from './IRiskFactors';
import { ExposureTypeEnum } from 'core/enums/exposure.enum';
import {
  WorkspaceProbabilityAuthority,
  WorkspaceProbabilityCriteria,
  WorkspaceProbabilityOrigin,
} from 'core/utils/workspace-probability-evaluation.util';

/** Critérios de evidência quantitativa de ruído (API). */
export type NoiseQuantityEvidenceCriterion =
  | 'NHO01_Q3'
  | 'NR15_Q5'
  | 'IMPACT_NR15'
  | 'IMPACT_NHO01';

export type NoiseQuantityEvidenceSource = 'ltcatq3' | 'nr15q5' | 'impactPeak';

/**
 * Snapshot autoritativo do canal que determinou o RO quantitativo de ruído.
 * Produzido pela API — o client apenas formata para exibição.
 */
export type NoiseQuantityEvidence = {
  criterion: NoiseQuantityEvidenceCriterion;
  source: NoiseQuantityEvidenceSource;
  value: string;
  unit: string;
  band: number;
  riskLevel: number;
};

export type PericulosidadeInterpretation = {
  version: 1;
  considerSumula364: boolean;
  mode?: 'TST_364' | 'CLT_193_LITERAL' | 'PROFESSIONAL';
  professionalBasis?: string;
  customConclusion?: string;
  reviewedAt?: string;
  reviewedByUserId?: number;
};

export type IRiskDataActivities = {
  annex7Assessment?: import('core/utils/annex7-assessment').Annex7Assessment;
  annex9Assessment?: import('core/utils/annex9-assessment').Annex9Assessment;
  annex10Assessment?: import('core/utils/annex10-assessment').Annex10Assessment;
  nr15ActivityReview?: import('core/utils/nr15-activity-review').Nr15ActivityReview;
  radiationReview?: import('core/utils/radiation-review').RadiationReview;
  annex6Review?: import('core/utils/annex6-review').Annex6Review;
  annex5Review?: import('core/utils/annex5-review').Annex5Review;
  annex4Review?: import('core/utils/annex4-review').Annex4Review;
  annex3Review?: import('core/utils/annex3-review').Annex3Review;
  annex2Review?: import('core/utils/annex2-review').Annex2Review;
  annex1Review?: import('core/utils/annex1-review').Annex1Review;
  benzeneAssessment?: BenzeneAssessment;
  benzenePrevention?: BenzenePrevention;
  biologicalConditions?: BiologicalConditions;
  periculosidadeInterpretation?: PericulosidadeInterpretation;
  radiationConditions?: RadiationConditions;
  trafficAgentConditions?: TrafficAgentConditions;
  motorcycleConditions?: MotorcycleConditions;
  robberyConditions?: RobberyConditions;
  flammablesConditions?: FlammablesConditions;
  explosivesStorageConditions?: ExplosivesStorageConditions;
  explosivesTransportConditions?: ExplosivesTransportConditions;
  explosivesPrimingConditions?: ExplosivesPrimingConditions;
  explosivesLoadingConditions?: ExplosivesLoadingConditions;
  explosivesOperationConditions?: ExplosivesOperationConditions;
  electricityConditions?: ElectricityConditions;
  activities: {
    description?: string;
    subActivity?: string;
    activityType?: string;
  }[];
  asbestosAssessment?: import('core/utils/asbestos-conclusion').AsbestosAssessment;
  realActivity?: string;
};

export interface IRiskDataRecDerivedMeasureRead {
  derivedRecMedId: string;
  sourceRecMedId: string;
  workspaceId: string;
  riskFactorDataRec: { status: StatusEnum };
}

export interface IRiskData {
  quantitativeMeasurement?: string;
  quantitativeProbability?: { probability: number | null; allowed: number[]; riskLevel: number; severity: number; reason: string; origin: string };
  assessmentPeriod?: import('@v2/features/sst-operational/assessment-period-actions').AssessmentPeriodPresentation;
  id: string;
  probability?: number;
  probabilityAfter?: number;
  probabilityCriteria?: WorkspaceProbabilityCriteria | null;
  /** SHARED = histórico do GSE. WORKSPACE = avaliação do estabelecimento. Null fora do GSE qualitativo. */
  probabilityAuthority?: WorkspaceProbabilityAuthority | null;
  /** ESTIMATE, MANUAL ou PROMOTION. Nulo na avaliação histórica. */
  probabilityOrigin?: WorkspaceProbabilityOrigin | null;
  criteriaAdoptedAt?: string | Date | null;
  /** Controles da próxima estimativa neste estabelecimento, já filtrados pela API. */
  controlsForWorkspaceProbabilityEstimate?: {
    adms?: IRecMed[] | null;
    engs?: IRecMed[] | null;
    epis?: IEpi[] | null;
  } | null;
  companyId: string;
  riskId: string;
  homogeneousGroupId?: string;
  endDate?: Date;
  startDate?: Date;
  hierarchyId?: string;
  riskFactorGroupDataId: string;
  /** Contexto de overlay/cálculo; não é identidade do RFD. */
  workspaceId?: string | null;
  hierarchy?: IHierarchy;
  homogeneousGroup?: IGho;
  generateSources?: IGenerateSource[];
  adms?: IRecMed[];
  recs?: IRecMed[];
  engs?: IRecMed[];
  epis?: IEpi[];
  exams?: IExam[];
  isQuantity?: boolean;
  exposure?: ExposureTypeEnum;
  standardExams?: boolean;
  json?: IRiskDataJsonQui | IRiskDataJsonNoise;
  activities?: IRiskDataActivities;
  riskFactor?: IRiskFactors;
  origin?: string;
  applicableJobs?: Array<{ id: string; name: string }>;
  appliesToEntireGse?: boolean;
  originKind?: 'GSE' | 'CHARACTERIZATION' | 'HIERARCHY';
  originId?: string;
  originName?: string;
  originTypeLabel?: string;
  resolutionSource?: string;
  isDirect?: boolean;
  canEditOnThisEntity?: boolean;
  openOrigin?: {
    kind: 'CHARACTERIZATION' | 'GSE';
    id: string;
    workspaceId?: string;
  } | null;
  ro?: string;
  level?: number;
  intervention?: string;
  /**
   * Snapshot autoritativo das evidências que determinaram o level quantitativo (ruído).
   * Somente leitura — não enviar como input metodológico no upsert.
   */
  determiningEvidences?: NoiseQuantityEvidence[] | null;
  /**
   * Snapshot metodológico qualitativo (Fase 1C / API).
   * CUSTOM: autoridade de label/cor/classification; level = ponte operacional.
   * null / ausente = legado SYSTEM (SimpleSST).
   */
  matrixSource?: 'SYSTEM' | 'CUSTOM' | null;
  matrixVersionId?: string | null;
  matrixClassificationId?: string | null;
  matrixEvaluatedAt?: string | Date | null;
  evaluatedSeverity?: number | null;
  resolvedLabel?: string | null;
  resolvedColor?: string | null;
  classificationPresentationColor?: string | null;
  residualClassificationPresentationColor?: string | null;
  pinnedAxisLevelColors?: Array<{ value: number; color: string }> | null;
  pinnedAxisLevels?: Array<{
    axis: string;
    value: number;
    label: string;
    criteriaByCoverage: Array<{ coverageKey: string; criterion: string }>;
  }> | null;
  evaluatedCoverageKey?: string | null;
  resolvedLegacyBand?: number | null;
  residualClassificationId?: string | null;
  residualLabel?: string | null;
  residualColor?: string | null;
  residualLegacyBand?: number | null;
  dataRecs?: IRiskDataRec[];
  riskFactorDataRecDerivedMeasures?: IRiskDataRecDerivedMeasureRead[];
  created_at: Date;
  updated_at: Date;
}

export interface IRiskDataRec {
  id: string;
  responsibleName: string;
  endDate: Date;
  comment: IRiskDataRecComment[];
  status: StatusEnum;
  recMedId: string;
  riskFactorDataId: string;
  workspaceId?: string;
  created_at: Date;
  updated_at: Date;
  companyId: string;
}

export interface IRiskDataRecComment {
  id: string;
  text: string;
  type: RiskRecTypeEnum;
  textType: RiskRecTextTypeEnum;
  riskFactorDataRecId: string;
  updated_at: Date;
  created_at: Date;
}

export interface IRiskDataJsonQui {
  chemicalMeasurementVersion?: number;
  chemicalMeasurementTimeline?: import('core/utils/chemical-measurement-history').MeasurementTimeline;
  chemicalResults?: Record<string, import('core/utils/chemical-measurement').ChemicalResult>;
  legacyChemicalMeasurement?: Record<string, unknown>;
  stel?: string;
  twa?: string;
  nr15lt?: string;
  stelValue?: string;
  twaValue?: string;
  nr15ltValue?: string;
  type: QuantityTypeEnum;
}

export interface IRiskDataJsonNoise {
  ltcatq3?: string;
  ltcatq5?: string;
  nr15q3?: string;
  nr15q5?: string;
  impactPeak?: string;
  impactCircuit?: 'FAST_C' | 'LINEAR';
  impactMethod?: 'NR15' | 'NHO01';
  impactCount?: string;
  type: QuantityTypeEnum;
}

export interface IRiskGroupData {
  id: string;
  name: string;
  created_at: Date;
  companyId: string;
  status: StatusEnum;
  data?: IRiskData[];
}

export interface IRiskDocument {
  id: string;
  name: string;
  description: string;
  fileUrl: string;
  version: string;
  documentDataId: string;
  documentData: IDocumentData;
  created_at: Date;
  updated_at: Date;
  documentDate?: string | Date | null;
  documentCreatedAt?: string | Date | null;
  validityYears?: number | null;
  validityMonths?: number | null;
  validityEndSnapshot?: string | Date | null;
  companyId: string;
  status: StatusEnum;
  workspaceId: string;
  workspaceName: string;
  officialRevisionSeries?: number | null;
  approvedBy?: string | null;
  elaboratedBy?: string | null;
  revisionBy?: string | null;
  generationSnapshot?: DocumentGenerationSnapshot | null;
  canRegenerate?: boolean;
  regenerationBlockReason?: string | null;
  attachments?: IPgrDocAttachment[];
}

export interface IPgrDocAttachment {
  id: string;
  name: string;
  url: string;
  created_at: Date;
  deleted_at: Date;
  updated_at: Date;
  riskFactorDocumentId: string;
}
