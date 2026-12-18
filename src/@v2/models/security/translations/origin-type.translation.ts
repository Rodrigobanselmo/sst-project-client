import { resolveHierarchyTypeLabel } from 'core/constants/maps/hierarchy-type-labels';
import { HierarchyEnum } from 'core/enums/hierarchy.enum';
import { OriginTypeEnum } from '../enums/origin-type.enum';

type OriginTypeTranslationMap = Record<OriginTypeEnum, string>;

const HIERARCHY_ORIGIN_TYPES = new Set<string>(Object.values(HierarchyEnum));

export const originTypeTranslation: OriginTypeTranslationMap = {
  [OriginTypeEnum.HOMOGENEOUS_GROUP]: 'Grupo similar de exposição',
  [OriginTypeEnum.DIRECTORY]: 'Diretoria',
  [OriginTypeEnum.MANAGEMENT]: 'Gerência',
  [OriginTypeEnum.SECTOR]: 'Setor',
  [OriginTypeEnum.SUB_SECTOR]: 'Subsetor',
  [OriginTypeEnum.OFFICE]: 'Cargo',
  [OriginTypeEnum.SUB_OFFICE]: 'Cargo desenvolvido',
  [OriginTypeEnum.WORKSTATION]: 'Posto de Trabalho',
  [OriginTypeEnum.EQUIPMENT]: 'Equipamento',
  [OriginTypeEnum.ACTIVITIES]: 'Atividade',
  [OriginTypeEnum.GENERAL]: 'Visão Geral',
  [OriginTypeEnum.SUPPORT]: 'Ambiente de Apoio',
  [OriginTypeEnum.OPERATION]: 'Ambiente Operacional',
  [OriginTypeEnum.ADMINISTRATIVE]: 'Ambiente Administrativo',
};

export function resolveOriginTypeLabel(
  type: OriginTypeEnum | string,
  companyLabels?: unknown,
): string {
  if (HIERARCHY_ORIGIN_TYPES.has(type)) {
    return resolveHierarchyTypeLabel(type, companyLabels);
  }
  return originTypeTranslation[type as OriginTypeEnum] ?? String(type);
}
