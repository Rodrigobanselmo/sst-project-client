import { isRadiationRisk } from './radiation-conditions';
/** Scenario-bound professional adoption of the NR-16 radiation assessment. */
export type RadiationReview = { version: 1; accepted: boolean; context: string };
export function isRadiationReviewRisk(risk: any) {
  return isRadiationRisk(risk) || risk?.activities?.some((a: any) => a.activityType === 'PERICULOSIDADE' && /^NR16_RAD_/.test(a.normativeCode || ''));
}
function canonical(value: any): any {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(k => value[k] !== undefined).map(k => [k, canonical(value[k])]));
  return value;
}
export function radiationReviewContext(risk: any, row: any) {
  const a = row.activities || {};
  const c = a.periculosidadeInterpretation || {};
  return JSON.stringify(canonical({version: 1, riskId: risk?.id || row.riskId, exposure: row.exposure || null,
    realActivity: a.realActivity || '', activities: a.activities || [], radiationConditions: radiationConditionsForReview(a) || null,
    interpretation: {mode: c.mode || (c.considerSumula364 === false ? 'CLT_193_LITERAL' : 'TST_364'), professionalBasis: c.professionalBasis || '', customConclusion: c.customConclusion || ''},
    sources: (row.generateSources || []).map((s: any) => s.name || '').sort(),
  }));
}
export function validRadiationReview(v: any): v is RadiationReview {
  return !!v && typeof v === 'object' && !Array.isArray(v) && v.version === 1 && typeof v.accepted === 'boolean' && typeof v.context === 'string' && v.context.length <= 100000 && Object.keys(v).every(k => ['version','accepted','context'].includes(k)) && (!v.accepted || v.context.length > 0);
}
export function radiationReviewAccepted(risk: any, row: any) {
  const v = row.activities?.radiationReview;
  return validRadiationReview(v) && v.accepted && v.context === radiationReviewContext(risk,row);
}

/** Match save cleanup: irrelevant operation drafts never invalidate the same selected scenario. */
export function radiationConditionsForReview(a: any) {
  const c = a?.radiationConditions;
  if (!c || !Array.isArray(c.operations) || c.operations.some((o:any)=>!o || typeof o !== 'object') || !Array.isArray(a.activities)) return c;
  return {...c, operations:c.operations.filter((o:any)=>a.activities?.some((s:any)=>s.normativeCode===o.code))};
}
