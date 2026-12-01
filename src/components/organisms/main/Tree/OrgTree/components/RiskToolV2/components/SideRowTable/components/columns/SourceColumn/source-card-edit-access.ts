export function canEditSourceCard(params: {
  readOnly?: boolean;
  isMaster: boolean;
  canUpdate: boolean;
  system?: boolean;
  sourceCompanyId?: string;
  companyId?: string;
  userCompanyId?: string;
}): boolean {
  if (params.readOnly || !params.canUpdate) return false;
  if (params.isMaster) return true;
  if (params.system || !params.sourceCompanyId) return false;
  return (
    params.sourceCompanyId === params.companyId ||
    params.sourceCompanyId === params.userCompanyId
  );
}
