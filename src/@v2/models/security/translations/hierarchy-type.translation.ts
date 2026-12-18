import { CANONICAL_HIERARCHY_TYPE_LABELS } from 'core/constants/maps/hierarchy-type-labels';
import { HierarchyTypeEnum } from '../enums/hierarchy-type.enum';

type HierarchyTypeTranslationMap = Record<HierarchyTypeEnum, string>;

/** Nomenclatura padrão. A empresa pode substituir via metadata.hierarchyTypeLabels. */
export const hierarchyTypeTranslation: HierarchyTypeTranslationMap = {
  [HierarchyTypeEnum.DIRECTORY]: CANONICAL_HIERARCHY_TYPE_LABELS.DIRECTORY,
  [HierarchyTypeEnum.MANAGEMENT]: CANONICAL_HIERARCHY_TYPE_LABELS.MANAGEMENT,
  [HierarchyTypeEnum.SECTOR]: CANONICAL_HIERARCHY_TYPE_LABELS.SECTOR,
  [HierarchyTypeEnum.SUB_SECTOR]: CANONICAL_HIERARCHY_TYPE_LABELS.SUB_SECTOR,
  [HierarchyTypeEnum.OFFICE]: CANONICAL_HIERARCHY_TYPE_LABELS.OFFICE,
  [HierarchyTypeEnum.SUB_OFFICE]: CANONICAL_HIERARCHY_TYPE_LABELS.SUB_OFFICE,
};
