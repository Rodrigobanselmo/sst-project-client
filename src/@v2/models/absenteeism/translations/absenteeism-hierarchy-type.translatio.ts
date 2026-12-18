import { resolveHierarchyTypeLabel } from 'core/constants/maps/hierarchy-type-labels';
import { HierarchyEnum } from 'core/enums/hierarchy.enum';
import { AbsenteeismHierarchyTypeEnum } from '@v2/services/absenteeism/dashboard/browse-absenteeism-hierarchy/service/browse-absenteeism-hierarchy.service';

type OrderByTranslationMap = Record<AbsenteeismHierarchyTypeEnum, string>;

export const AbsenteeismHierarchyTypeTranslation: OrderByTranslationMap = {
  [AbsenteeismHierarchyTypeEnum.WORKSPACE]: 'Estabelecimento',
  [AbsenteeismHierarchyTypeEnum.DIRECTORY]: 'Diretoria',
  [AbsenteeismHierarchyTypeEnum.MANAGEMENT]: 'Gerência',
  [AbsenteeismHierarchyTypeEnum.SECTOR]: 'Setor',
  [AbsenteeismHierarchyTypeEnum.SUB_SECTOR]: 'Subsetor',
  [AbsenteeismHierarchyTypeEnum.OFFICE]: 'Cargo',
  [AbsenteeismHierarchyTypeEnum.SUB_OFFICE]: 'Cargo desenvolvido',
  [AbsenteeismHierarchyTypeEnum.HOMOGENEOUS_GROUP]: 'Grupo homogêneo',
};

const ABSENTEEISM_HIERARCHY_TYPES = new Set<string>([
  HierarchyEnum.DIRECTORY,
  HierarchyEnum.MANAGEMENT,
  HierarchyEnum.SECTOR,
  HierarchyEnum.SUB_SECTOR,
  HierarchyEnum.OFFICE,
  HierarchyEnum.SUB_OFFICE,
]);

export function resolveAbsenteeismHierarchyTypeLabel(
  type: AbsenteeismHierarchyTypeEnum | string,
  companyLabels?: unknown,
): string {
  if (ABSENTEEISM_HIERARCHY_TYPES.has(type)) {
    return resolveHierarchyTypeLabel(type, companyLabels);
  }
  return (
    AbsenteeismHierarchyTypeTranslation[type as AbsenteeismHierarchyTypeEnum] ??
    String(type)
  );
}
