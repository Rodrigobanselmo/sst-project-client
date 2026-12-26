/** Scenario-bound professional adoption of the NR-16 Annex II assessment. */
export type Annex2Review = { version: 1; accepted: boolean; context: string };
export function isAnnex2Risk(risk: any) {
  return risk?.otherAppendix === 'NR 16 Anexo 2' || risk?.activities?.some((a: any) => /^NR16_II_/.test(a.normativeCode || ''));
}
function canonical(value: any): any {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(k => value[k] !== undefined).map(k => [k, canonical(value[k])]));
  return value;
}
export function annex2ReviewContext(risk: any, row: any) {
  const a = row.activities || {};
  const c = a.periculosidadeInterpretation || {};
  return JSON.stringify(canonical({version: 1, riskId: risk?.id || row.riskId, exposure: row.exposure || null,
    realActivity: a.realActivity || '', activities: a.activities || [], flammablesConditions: a.flammablesConditions || null,
    interpretation: {mode: c.mode || (c.considerSumula364 === false ? 'CLT_193_LITERAL' : 'TST_364'), professionalBasis: c.professionalBasis || '', customConclusion: c.customConclusion || ''},
    sources: (row.generateSources || []).map((s: any) => s.name || '').sort(),
  }));
}
export function validAnnex2Review(v: any): v is Annex2Review {
  return !!v && typeof v === 'object' && !Array.isArray(v) && v.version === 1 && typeof v.accepted === 'boolean' && typeof v.context === 'string' && v.context.length <= 100000 && Object.keys(v).every(k => ['version','accepted','context'].includes(k)) && (!v.accepted || v.context.length > 0);
}
export function annex2ReviewAccepted(risk: any, row: any) {
  const v = row.activities?.annex2Review;
  return validAnnex2Review(v) && v.accepted && v.context === annex2ReviewContext(risk,row);
}
