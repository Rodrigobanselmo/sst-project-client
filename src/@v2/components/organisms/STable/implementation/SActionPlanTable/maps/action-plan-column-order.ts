import { ActionPlanColumnsEnum } from '../enums/action-plan-columns.enum';

export const ACTION_PLAN_LINKS_COLUMN_ORDER = [
  ActionPlanColumnsEnum.CHECK_BOX,
  ActionPlanColumnsEnum.ID,
  ActionPlanColumnsEnum.RECOMMENDATION,
  ActionPlanColumnsEnum.OPERATIONAL_GROUP,
  ActionPlanColumnsEnum.RISK,
  ActionPlanColumnsEnum.ORIGIN,
  ActionPlanColumnsEnum.LEVEL,
  ActionPlanColumnsEnum.EXPOSED_WORKERS,
  ActionPlanColumnsEnum.RESPONSIBLE,
  ActionPlanColumnsEnum.VALID_DATE,
  ActionPlanColumnsEnum.STATUS,
  ActionPlanColumnsEnum.COMMENT,
  ActionPlanColumnsEnum.GENERATE_SOURCE,
  ActionPlanColumnsEnum.EFFECTIVENESS,
  ActionPlanColumnsEnum.CREATED_AT,
  ActionPlanColumnsEnum.UPDATED_AT,
] as const;

// Both views keep the recommendation as the leading content column.
export const ACTION_PLAN_GROUPED_COLUMN_ORDER =
  ACTION_PLAN_LINKS_COLUMN_ORDER.filter(
    (column) => column !== ActionPlanColumnsEnum.OPERATIONAL_GROUP,
  );
