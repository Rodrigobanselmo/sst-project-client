import { FormRoutes } from '@v2/constants/routes/forms.routes';
import { HierarchyTypeEnum } from '@v2/models/security/enums/hierarchy-type.enum';
import { RiskTypeEnum } from '@v2/models/security/enums/risk-type.enum';
import { bindUrlParams } from '@v2/utils/bind-ul-params';
import { api } from 'core/services/apiClient';
import { BrowseFormQuestionsAnswersRisksParams } from './browse-form-questions-answers-risks.types';

export type Result = {
  privacyByGroup?: Record<string, Record<string, { eligible: boolean; minParticipants: number; message?: string }>>;
  aiEligibilityByEntity?: Record<string, Record<string, { eligible: boolean; minParticipants: number; message?: string }>>;
  // entityId -> riskId --> values
  entityRiskMap: Record<
    string,
    Record<string, { values: number[]; probability: number }>
  >;
  // entityId -> { id: string; type: HierarchyEnum; name: string }
  entityMap: Record<
    string,
    { id: string; type: HierarchyTypeEnum; name: string; companyId: string }
  >;
  /** Setores elegíveis para novos agrupamentos (ACTIVE + uso no escopo da campanha). */
  eligibleEntityMap?: Record<
    string,
    {
      id: string;
      type: HierarchyTypeEnum;
      name: string;
      companyId: string;
      establishment?: string;
      companyName?: string;
  companyFantasy?: string;
      participantCount?: number;
      hierarchyPath?: { id: string; name: string; type: string }[];
    }
  >;
  // riskId -> { id: string; name: string; type: RiskEnum; subTypes: { sub_type: { id: number; name: string } }[] }
  riskMap: Record<
    string,
    {
      id: string;
      name: string;
      severity: number;
      type: RiskTypeEnum;
      subTypes: { sub_type: { id: number; name: string } }[];
    }
  >;
  // Grouped data for indicators (groups as single entities)
  groupedEntityRiskMap: Record<
    string,
    Record<string, { values: number[]; probability: number }>
  >;
  groupedEntityMap: Record<string, { id: string; name: string; type: string }>;
  hierarchyGroups: Array<{ id: string; name: string; hierarchyIds: string[] }>;
  entityEstablishmentMap?: Record<string, string>;
  inventoryStatusByKey?: Record<string, boolean>;
};

export async function browseFormQuestionsAnswersRisks({
  companyId,
  applicationId,
}: BrowseFormQuestionsAnswersRisksParams): Promise<Result | null> {
  const response = await api.get<Result>(
    bindUrlParams({
      path: FormRoutes.FORM_QUESTIONS_ANSWERS.PATH_RISKS,
      pathParams: { companyId, applicationId },
    }),
  );

  return response.data;
}
