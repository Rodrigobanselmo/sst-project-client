/** Scenario-bound professional adoption of the NR-16 Annex III assessment. */
export type Annex3Review = { version: 1; accepted: boolean; context: string };
export function isAnnex3Risk(risk: any) {
  return risk?.otherAppendix === 'NR 16 Anexo 3' || risk?.activities?.some((a: any) => /^NR16_III_3_[1-9]$/.test(a.normativeCode || ''));
}
function canonical(value: any): any {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(k => value[k] !== undefined).map(k => [k, canonical(value[k])]));
  return value;
}
export function annex3ReviewContext(risk: any, row: any) {
  const a = row.activities || {};
  const c = a.periculosidadeInterpretation || {};
  return JSON.stringify(canonical({version: 1, riskId: risk?.id || row.riskId, exposure: row.exposure || null,
    realActivity: a.realActivity || '', activities: a.activities || [], robberyConditions: a.robberyConditions || null,
    interpretation: {mode: c.mode || (c.considerSumula364 === false ? 'CLT_193_LITERAL' : 'TST_364'), professionalBasis: c.professionalBasis || '', customConclusion: c.customConclusion || ''},
    sources: (row.generateSources || []).map((s: any) => s.name || '').sort(),
  }));
}
export function validAnnex3Review(v: any): v is Annex3Review {
  return !!v && typeof v === 'object' && !Array.isArray(v) && v.version === 1 && typeof v.accepted === 'boolean' && typeof v.context === 'string' && v.context.length <= 100000 && Object.keys(v).every(k => ['version','accepted','context'].includes(k)) && (!v.accepted || v.context.length > 0);
}
export function annex3ReviewAccepted(risk: any, row: any) {
  const v = row.activities?.annex3Review;
  return validAnnex3Review(v) && v.accepted && v.context === annex3ReviewContext(risk,row);
}
