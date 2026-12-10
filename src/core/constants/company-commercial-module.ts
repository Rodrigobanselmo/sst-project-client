import { PermissionCompanyEnum } from '../../project/enum/permissionsCompany';
import type { CompanyWorkspaceContextualNavId } from './company-primary-navigation.constants';

export const CONTEXTUAL_NAV_COMMERCIAL_MODULE: Partial<
  Record<CompanyWorkspaceContextualNavId, PermissionCompanyEnum>
> = {
  programs: PermissionCompanyEnum.document,
  'document-archive': PermissionCompanyEnum.document,
  absenteeism: PermissionCompanyEnum.absenteeism,
  forms: PermissionCompanyEnum.forms,
  cat: PermissionCompanyEnum.cat,
  esocial: PermissionCompanyEnum.esocial,
};

export function companyHasCommercialModule(
  permissions: readonly string[] | null | undefined,
  code: PermissionCompanyEnum,
) {
  return !!permissions?.includes(code);
}

/** Direct dashboard routes of the six commercial modules. Shared cadastro stays open. */
export function commercialModuleForDashboardPath(path: string): PermissionCompanyEnum | null {
  const value = (path || '').split('?')[0];
  if (/\/formularios(\/|$)/.test(value)) return PermissionCompanyEnum.forms;
  if (/\/esocial(\/|$)/.test(value)) return PermissionCompanyEnum.esocial;
  if (/(^|\/)cat(\/|$)/.test(value)) return PermissionCompanyEnum.cat;
  if (/\/absenteismo(\/|$)/.test(value)) return PermissionCompanyEnum.absenteeism;
  if (/\/agenda(-block)?(\/|$)/.test(value)) return PermissionCompanyEnum.schedule;
  if (/\/documentos(\/|$)/.test(value)) return PermissionCompanyEnum.document;
  return null;
}
