/** Shared review contract for NR-15 editors without a specialized activity wizard. */
export type Nr15ActivityReview = {
  version: 1;
  accepted: boolean;
  context: string;
};
export function isNr15ActivityRisk(risk: any) {
  return (
    ['FIS', 'QUI'].includes(risk?.type) &&
    ((typeof risk?.insalubridade === 'string' &&
      /[0-9]/.test(risk.insalubridade)) ||
      (risk?.activities || []).some(
        (a: any) => a.activityType === 'INSALUBRIDADE',
      ) ||
      /^(?:[1-9]|1[0-4])$/.test(risk?.appendix || ''))
  );
}
export function validNr15ActivityReview(v: any) {
  return (
    !!v &&
    typeof v === 'object' &&
    !Array.isArray(v) &&
    v.version === 1 &&
    typeof v.accepted === 'boolean' &&
    typeof v.context === 'string' &&
    v.context.length <= 100000 &&
    (!v.accepted || !!v.context) &&
    Object.keys(v).every((k) => ['version', 'accepted', 'context'].includes(k))
  );
}
function canonical(v: any): any {
  if (v instanceof Date) return v.toISOString();
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === 'object')
    return Object.fromEntries(
      Object.keys(v)
        .sort()
        .filter((k) => v[k] !== undefined)
        .map((k) => [k, canonical(v[k])]),
    );
  return v;
}
export function nr15ActivityReviewContext(risk: any, row: any) {
  const a = row?.activities || {};
  return JSON.stringify(
    canonical({
      version: 1,
      riskId: risk?.id || row?.riskId,
      realActivity: a.realActivity || '',
      ...(a.annex7Assessment !== undefined && {annex7Assessment:a.annex7Assessment}),
      ...(a.annex8Assessment !== undefined && {annex8Assessment:a.annex8Assessment}),
      ...(a.annex9Assessment !== undefined && {annex9Assessment: a.annex9Assessment}),
      ...(a.annex10Assessment !== undefined && {annex10Assessment: a.annex10Assessment}),
      activities: a.activities || [],
      exposure: row?.exposure || null,
      isQuantity: row?.isQuantity || false,
      json: row?.json || null,
      probability: row?.probability ?? null,
      generateSources: row?.generateSources || [],
      adms: row?.adms || [],
      engs: row?.engsToRiskFactorData || [],
      epis: row?.epiToRiskFactorData || [],
      catalogue: {
        appendix: risk?.appendix,
        degree: risk?.grauInsalubridade,
        activities: risk?.activities,
        json: risk?.json,
      },
    }),
  );
}
export function nr15ActivityReviewAccepted(risk: any, row: any) {
  const v = row?.activities?.nr15ActivityReview;
  return (
    validNr15ActivityReview(v) &&
    v.accepted &&
    v.context === nr15ActivityReviewContext(risk, row)
  );
}
