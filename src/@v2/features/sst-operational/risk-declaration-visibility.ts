import { PermissionCompanyEnum } from 'project/enum/permissionsCompany';

export function companyEsocialServiceEnabled(
  company: { id?: string; permissions?: readonly string[] } | undefined,
  companyId: string,
): boolean {
  return (
    !!companyId &&
    company?.id === companyId &&
    company.permissions?.includes(PermissionCompanyEnum.esocial) === true
  );
}

export function riskDeclarationVisibility(
  serviceEnabled: boolean,
  json: unknown,
) {
  const declaration =
    json && typeof json === 'object' && !Array.isArray(json)
      ? (json as { sstDeclaration?: unknown }).sstDeclaration
      : undefined;
  const hasSavedDeclaration =
    !!declaration &&
    typeof declaration === 'object' &&
    !Array.isArray(declaration) &&
    Object.keys(declaration).length > 0;
  return {
    sectionTitle: serviceEnabled ? 'Diagnósticos e eSocial' : 'Diagnósticos',
    showEditor: serviceEnabled,
    showSavedConsultation: !serviceEnabled && hasSavedDeclaration,
  };
}
