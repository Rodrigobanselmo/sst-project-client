/** Scenario-bound professional adoption of the NR-16 Annex V assessment. */
export type Annex5Review = { version: 1; accepted: boolean; context: string };
export function isAnnex5Risk(risk: any) {
  return risk?.otherAppendix === 'NR 16 Anexo 5' || risk?.periculosidade === 'MOTOCICLETA_5' || risk?.activities?.some((a: any) => a.activityType === 'PERICULOSIDADE' && a.normativeCode === 'NR16_V_3.1');
}
function canonical(value: any): any {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(k => value[k] !== undefined).map(k => [k, canonical(value[k])]));
  return value;
}
export function annex5ReviewContext(risk: any, row: any) {
  const a = row.activities || {};
  const c = a.periculosidadeInterpretation || {};
  return JSON.stringify(canonical({version: 1, riskId: risk?.id || row.riskId, exposure: row.exposure || null,
    realActivity: a.realActivity || '', activities: a.activities || [], motorcycleConditions: a.motorcycleConditions || null,
    interpretation: {mode: c.mode || (c.considerSumula364 === false ? 'CLT_193_LITERAL' : 'TST_364'), professionalBasis: c.professionalBasis || '', customConclusion: c.customConclusion || ''},
    sources: (row.generateSources || []).map((s: any) => s.name || '').sort(),
  }));
}
export function validAnnex5Review(v: any): v is Annex5Review {
  return !!v && typeof v === 'object' && !Array.isArray(v) && v.version === 1 && typeof v.accepted === 'boolean' && typeof v.context === 'string' && v.context.length <= 100000 && Object.keys(v).every(k => ['version','accepted','context'].includes(k)) && (!v.accepted || v.context.length > 0);
}
export function annex5ReviewAccepted(risk: any, row: any) {
  const v = row.activities?.annex5Review;
  return validAnnex5Review(v) && v.accepted && v.context === annex5ReviewContext(risk,row);
}
