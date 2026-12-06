import { dateUtils } from '@v2/utils/date-utils';
import { ActionPlanOperationalScopeEnum } from '../../enums/action-plan-operational-grouping-filter.enum';
import { ActionPlanStatusEnum } from '../../enums/action-plan-status.enum';
import { EffectivenessStatusEnum } from '../../enums/effectiveness-status.enum';
import { OriginTypeEnum } from '../../enums/origin-type.enum';
import { RecommendationTypeEnum } from '../../enums/recommendation-type.enum';
import { RiskTypeEnum } from '../../enums/risk-type.enum';
import { originTypeTranslation } from '../../translations/origin-type.translation';
import { IRiskLevelValues } from '../../types/risk-level-values.type';
import {
  ActionPlanBrowseCommentResultModel,
  IActionPlanBrowseCommentResultModel,
} from './action-plan-browse-comment-result.model';
import {
  ActionPlanEffectivenessModel,
  IActionPlanEffectivenessModel,
} from './action-plan-effectiveness.model';
import {
  ActionPlanPlanningModel,
  IActionPlanPlanningModel,
} from './action-plan-planning.model';

export type IActionPlanBrowseResultModel = {
  uuid: {
    id?: string;
    riskDataId: string;
    recommendationId: string;
    workspaceId: string;
  };
  riskGroupId?: string;
  sequentialId: number;
  createdAt: Date;
  updatedAt: Date | null;
  startDate: Date | null;
  doneDate: Date | null;
  canceledDate: Date | null;
  validDate: Date | null;
  /** Ponte numérica 1..6 (prioridade / prazo / filtros). */
  ocupationalRisk: IRiskLevelValues | null;
  matrixSource?: string | null;
  matrixVersionId?: string | null;
  matrixClassificationId?: string | null;
  matrixEvaluatedAt?: string | Date | null;
  resolvedLabel?: string | null;
  resolvedColor?: string | null;
  classificationPresentationColor?: string | null;
  resolvedLegacyBand?: number | null;
  recommendation: { name: string; type: RecommendationTypeEnum };
  generateSources: { id: string; name: string }[];
  risk: {
    id: string;
    name: string;
    type: RiskTypeEnum;
    subTypes?: { id: number; name: string }[];
    severity?: number | null;
  };
  origin: { id: string; name: string; type: OriginTypeEnum };
  status: ActionPlanStatusEnum;
  responsible: { id: string; name: string } | null;
  comments: IActionPlanBrowseCommentResultModel[];
  planning?: IActionPlanPlanningModel;
  effectiveness?: IActionPlanEffectivenessModel;
  exposedWorkersCount?: number;
  populationPriority?: 'HIGH' | 'MEDIUM' | 'LOW' | null;
  operationalActionId?: string;
  operationalGroupLabel?: string | null;
  operationalScope?: ActionPlanOperationalScopeEnum | null;
  actionApplicationsCount?: number;
};

export class ActionPlanBrowseResultModel {
  uuid: {
    id?: string;
    riskDataId: string;
    recommendationId: string;
    workspaceId: string;
  };
  riskGroupId?: string;
  sequentialId: number;
  createdAt: Date;
  updatedAt: Date | null;
  startDate: Date | null;
  doneDate: Date | null;
  canceledDate: Date | null;
  validDate: Date | null;
  ocupationalRisk: IRiskLevelValues;
  matrixSource: string | null;
  matrixVersionId: string | null;
  matrixClassificationId: string | null;
  matrixEvaluatedAt: string | Date | null;
  resolvedLabel: string | null;
  resolvedColor: string | null;
  classificationPresentationColor: string | null;
  resolvedLegacyBand: number | null;
  recommendation: { name: string; type: RecommendationTypeEnum };
  generateSource: { id: string; name: string }[];
  risk: {
    id: string;
    name: string;
    type: RiskTypeEnum;
    subTypes?: { id: number; name: string }[];
    severity: number | null;
  };
  origin: { id: string; name: string; type: OriginTypeEnum };
  status: ActionPlanStatusEnum;
  responsible: { id: string; name: string } | null;
  comments: ActionPlanBrowseCommentResultModel[];
  planning: ActionPlanPlanningModel;
  effectiveness: ActionPlanEffectivenessModel;
  exposedWorkersCount: number;
  populationPriority: 'HIGH' | 'MEDIUM' | 'LOW' | null;
  operationalActionId: string;
  operationalGroupLabel: string | null;
  operationalScope: ActionPlanOperationalScopeEnum | null;
  actionApplicationsCount: number;

  constructor(params: IActionPlanBrowseResultModel) {
    this.uuid = params.uuid;
    this.riskGroupId = params.riskGroupId;
    this.sequentialId = params.sequentialId;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
    this.startDate = params.startDate;
    this.doneDate = params.doneDate;
    this.canceledDate = params.canceledDate;
    this.ocupationalRisk = params.ocupationalRisk || 0;
    this.matrixSource = params.matrixSource ?? null;
    this.matrixVersionId = params.matrixVersionId ?? null;
    this.matrixClassificationId = params.matrixClassificationId ?? null;
    this.matrixEvaluatedAt = params.matrixEvaluatedAt ?? null;
    this.resolvedLabel = params.resolvedLabel ?? null;
    this.resolvedColor = params.resolvedColor ?? null;
    this.classificationPresentationColor =
      params.classificationPresentationColor ?? null;
    this.resolvedLegacyBand = params.resolvedLegacyBand ?? null;
    this.status = params.status;
    this.validDate = params.validDate ? new Date(params.validDate) : null;
    this.generateSource = params.generateSources;
    this.recommendation = params.recommendation;
    this.risk = {
      ...params.risk,
      severity: params.risk.severity ?? null,
    };
    this.responsible = params.responsible;
    this.origin = params.origin;
    this.comments = params.comments.map(
      (comment) => new ActionPlanBrowseCommentResultModel(comment),
    );
    this.planning = new ActionPlanPlanningModel(
      params.planning ?? { monitoringMethod: null, resultCriteria: null },
    );
    this.effectiveness = new ActionPlanEffectivenessModel(
      params.effectiveness ?? {
        status: EffectivenessStatusEnum.NOT_EVALUATED,
        date: null,
        comment: null,
        evaluatedBy: null,
      },
    );
    this.exposedWorkersCount = params.exposedWorkersCount ?? 0;
    this.populationPriority = params.populationPriority ?? null;
    this.operationalActionId =
      params.operationalActionId ?? params.uuid.recommendationId;
    this.operationalGroupLabel = params.operationalGroupLabel ?? null;
    this.operationalScope = params.operationalScope ?? null;
    this.actionApplicationsCount = Number(params.actionApplicationsCount ?? 1);
  }

  get hasMultipleApplications() {
    return this.actionApplicationsCount > 1;
  }

  get formatedDoneAt() {
    return this.validDate
      ? dateUtils(this.validDate).format('DD/MM/YYYY')
      : 'SEM PRAZO';
  }

  get formatedCreatedAt() {
    return dateUtils(this.createdAt).format('DD/MM/YYYY');
  }

  get formatedUpdatedAt() {
    return this.updatedAt
      ? dateUtils(this.updatedAt).format('DD/MM/YYYY')
      : this.formatedCreatedAt;
  }

  get id() {
    return `${this.uuid.riskDataId}--${this.uuid.recommendationId}--${this.uuid.workspaceId}`;
  }

  get originType() {
    return originTypeTranslation[this.origin.type];
  }

  get generateSourceNames() {
    return this.generateSource.map((source) => source.name).join(', ');
  }

  static fromId(id: string) {
    const [riskDataId, recommendationId, workspaceId] = id.split('--');
    return {
      riskDataId,
      recommendationId,
      workspaceId,
    };
  }
}
