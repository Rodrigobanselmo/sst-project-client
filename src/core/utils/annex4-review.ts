import { selectedElectricalHypotheses, SEP_AREAS } from './electricity-conditions';
/** Scenario-bound professional adoption of the NR-16 Annex IV assessment. */
export type Annex4Review = { version: 1; accepted: boolean; context: string };
export function isAnnex4Risk(risk: any) {
  const ref = (v: any) => /NR\s*[-–]?\s*16.*Anexo\s*4/i.test(v || '');
  return ref(risk?.otherAppendix) || risk?.activities?.some((a: any) => a.activityType === 'PERICULOSIDADE' && (/^NR16_IV_/.test(a.normativeCode || '') || ref(a.description) || ref(a.normativeReference)));
}
function canonical(value: any): any {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(k => value[k] !== undefined).map(k => [k, canonical(value[k])]));
  return value;
}
export function annex4ReviewContext(risk: any, row: any) {
  const a = row.activities || {};
  const c = a.periculosidadeInterpretation || {};
  return JSON.stringify(canonical({version: 1, riskId: risk?.id || row.riskId, exposure: row.exposure || null,
    realActivity: a.realActivity || '', activities: a.activities || [], electricityConditions: annex4Conditions(a) || null,
    interpretation: {mode: c.mode || (c.considerSumula364 === false ? 'CLT_193_LITERAL' : 'TST_364'), professionalBasis: c.professionalBasis || '', customConclusion: c.customConclusion || ''},
    sources: (row.generateSources || []).map((s: any) => s.name || '').sort(),
  }));
}
export function validAnnex4Review(v: any): v is Annex4Review {
  return !!v && typeof v === 'object' && !Array.isArray(v) && v.version === 1 && typeof v.accepted === 'boolean' && typeof v.context === 'string' && v.context.length <= 100000 && Object.keys(v).every(k => ['version','accepted','context'].includes(k)) && (!v.accepted || v.context.length > 0);
}
export function annex4ReviewAccepted(risk: any, row: any) {
  const v = row.activities?.annex4Review;
  return validAnnex4Review(v) && v.accepted && v.context === annex4ReviewContext(risk,row);
}

export function normalizeAnnex4ConditionsDraft(
  draft: any,
  activities: any[],
  exposure?: string,
) {
  const selected = selectedElectricalHypotheses(activities);
  if (!selected.length) return undefined;
  const value: any = { ...draft, version: 1 };
  delete value.exposureNature;
  for (const key of ['current', 'system', 'energy', 'exposureNature'])
    if (value[key] === '') delete value[key];
  for (const key of ['proximity', 'lowVoltage', 'sep'])
    if (value[key]) {
      value[key] = { ...value[key] };
      for (const field of Object.keys(value[key]))
        if (value[key][field] === '') delete value[key][field];
    }
  for (const [name, min, max] of [['voltageV', 0, 1000000]] as const) {
    const raw = value[name];
    if (raw === '' || raw === undefined) delete value[name];
    else {
      const parsed = Number(String(raw).replace(',', '.'));
      if (!Number.isFinite(parsed) || parsed <= min || parsed > max)
        throw new Error('Informe uma tensão válida, em volts.');
      value[name] = parsed;
    }
  }
  if (!selected.includes('PROXIMITY')) delete value.proximity;
  if (!selected.includes('LOW_VOLTAGE')) delete value.lowVoltage;
  if (!selected.includes('SEP')) delete value.sep;
  if (value.proximity) {
    value.proximity = { ...value.proximity };
    const raw = value.proximity.distanceM;
    if (raw === '' || raw === undefined) delete value.proximity.distanceM;
    else {
      const parsed = Number(String(raw).replace(',', '.'));
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10000)
        throw new Error('Informe uma distância válida, em metros.');
      value.proximity.distanceM = parsed;
    }
  }
  if (value.lowVoltage?.elementaryOperation !== 'YES' && value.lowVoltage) {
    value.lowVoltage = { ...value.lowVoltage };
    delete value.lowVoltage.equipmentCompliant;
  }
  if (
    value.sep?.area &&
    (!value.sep.group ||
      !(
        (SEP_AREAS[value.sep.group as keyof typeof SEP_AREAS] ||
          []) as readonly string[]
      ).includes(value.sep.area))
  ) {
    value.sep = { ...value.sep };
    delete value.sep.area;
  }
  return value;
}

/** Invalid input remains pending in the preview; it must not crash the editor. */
export function annex4Conditions(a: any) {
  try { return normalizeAnnex4ConditionsDraft(a?.electricityConditions, a?.activities || []); }
  catch { return a?.electricityConditions; }
}
