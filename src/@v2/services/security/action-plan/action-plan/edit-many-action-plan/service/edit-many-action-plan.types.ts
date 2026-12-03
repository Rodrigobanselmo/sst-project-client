import { ActionPlanStatusEnum } from '@v2/models/security/enums/action-plan-status.enum';
import { CommentTextTypeEnum } from '@v2/models/security/enums/comment-text-type.enum';

export interface EditManyActionPlanParams {
  companyId: string;
  ids: {
    grouped?: boolean;
    recommendationId: string;
    riskDataId: string;
    workspaceId: string;
  }[];

  responsibleId?: number | null;
  validDate?: Date | null;
  status?: ActionPlanStatusEnum;
  comment?: {
    text?: string;
    textType?: CommentTextTypeEnum;
  };
}
