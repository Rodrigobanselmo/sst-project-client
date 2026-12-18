import { CharacterizationTypeEnum } from 'project/enum/characterization-type.enum';
import { EnvironmentTypeEnum } from 'project/enum/environment-type.enum';

import {
  isSupportedHierarchyType,
  resolveHierarchyTypeLabel,
} from 'core/constants/maps/hierarchy-type-labels';
import { HierarchyEnum } from 'core/enums/hierarchy.enum';
import { HomoTypeEnum } from 'core/enums/homo-type.enum';

export const originRiskMap: Record<string, { name: string; type: string }> = {
  [EnvironmentTypeEnum.GENERAL]: {
    name: 'Visão Geral',
    type: 'Ambiente',
  },
  [EnvironmentTypeEnum.ADMINISTRATIVE]: {
    name: 'Ambiente Administrativo',
    type: 'Ambiente',
  },
  [EnvironmentTypeEnum.OPERATION]: {
    name: 'Ambiente Operacional',
    type: 'Ambiente',
  },
  [EnvironmentTypeEnum.SUPPORT]: {
    name: 'Ambiente de Apoio',
    type: 'Ambiente',
  },
  [CharacterizationTypeEnum.ACTIVITIES]: {
    name: 'Atividade',
    type: 'Mão de Obra',
  },
  [CharacterizationTypeEnum.EQUIPMENT]: {
    name: 'Equipamento',
    type: 'Mão de Obra',
  },
  [CharacterizationTypeEnum.WORKSTATION]: {
    name: 'Posto de Trabalho',
    type: 'Mão de Obra',
  },
  [HomoTypeEnum.ENVIRONMENT]: {
    name: 'Ambiente',
    type: 'Ambiente',
  },
  [HomoTypeEnum.WORKSTATION as any]: {
    name: 'Posto de Trabalho',
    type: 'Mão de Obra',
  },
  [HomoTypeEnum.ACTIVITIES as any]: {
    name: 'Atividade',
    type: 'Mão de Obra',
  },
  [HomoTypeEnum.GSE]: {
    name: 'GSE',
    type: 'Grupo Similar de Exposição',
  },
  [HomoTypeEnum.EQUIPMENT as any]: {
    name: 'Equipamento',
    type: 'Mão de Obra',
  },
  [HierarchyEnum.DIRECTORY]: {
    name: 'Diretoria',
    type: 'Nível Hierarquico',
  },
  [HierarchyEnum.MANAGEMENT]: { name: 'Gerência', type: 'Nível Hierarquico' },
  [HierarchyEnum.SECTOR]: { name: 'Setor', type: 'Nível Hierarquico' },
  [HierarchyEnum.SUB_SECTOR]: { name: 'Subsetor', type: 'Nível Hierarquico' },
  [HierarchyEnum.OFFICE]: { name: 'Cargo', type: 'Nível Hierarquico' },
  [HierarchyEnum.SUB_OFFICE]: {
    name: 'Cargo desenvolvido',
    type: 'Nível Hierarquico',
  },
};

export function resolveOriginRiskName(
  type: string | number | null | undefined,
  companyLabels?: unknown,
): string {
  if (type === null || type === undefined || type === '') return '';
  const key = String(type);
  if (isSupportedHierarchyType(key)) {
    return resolveHierarchyTypeLabel(key, companyLabels);
  }
  return originRiskMap[key]?.name || '';
}
