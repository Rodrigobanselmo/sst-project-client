import { PermissionCompanyEnum } from 'project/enum/permissionsCompany';

/** Commercial eSocial service must be chosen explicitly for a new company. */
export function newCompanyPermissions(permissions?: readonly string[] | null) {
  return (permissions || []).filter(
    (permission) => permission !== PermissionCompanyEnum.esocial,
  );
}
