/** 05.01.001 belongs to a decision in an assessment, never the ordinary catalog path. */
export function hasSpecificEsocialCode(code?: string) {
  return /^\d{2}\.\d{2}\.\d{3}$/.test(code || '') && code !== '05.01.001';
}
export function isDecisionBound(
  value: any,
  companyId: string,
  riskId: string,
  assessmentId: string,
) {
  return (
    !!value &&
    value.companyId === companyId &&
    value.riskId === riskId &&
    value.assessmentId === assessmentId &&
    value.confirmed === true
  );
}
