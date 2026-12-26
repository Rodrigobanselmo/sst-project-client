/** Scenario-bound adoption for the NR-16 Annex I editor. Legacy assessments remain readable. */
export type Annex1Review = { version: 1; accepted: boolean; context: string };
export function isAnnex1Risk(risk: any) {
  return (
    risk?.otherAppendix === 'NR 16 Anexo 1' ||
    risk?.activities?.some((a: any) => /^NR16_I_/.test(a.normativeCode || ''))
  );
}
function canonical(value: any): any {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .filter((k) => value[k] !== undefined)
        .map((k) => [k, canonical(value[k])]),
    );
  return value;
}
export function annex1ReviewContext(risk: any, row: any) {
  const a = row.activities || {};
  const choice = a.periculosidadeInterpretation || {};
  return JSON.stringify(
    canonical({
      version: 1,
      riskId: risk?.id || row.riskId,
      exposure: row.exposure || null,
      realActivity: a.realActivity || '',
      activities: a.activities || [],
      interpretation: {
        mode:
          choice.mode ||
          (choice.considerSumula364 === false ? 'CLT_193_LITERAL' : 'TST_364'),
        professionalBasis: choice.professionalBasis || '',
        customConclusion: choice.customConclusion || '',
      },
      conditions: [
        'explosivesStorageConditions',
        'explosivesTransportConditions',
        'explosivesPrimingConditions',
        'explosivesLoadingConditions',
        'explosivesOperationConditions',
      ].map((k) => a[k] || null),
      sources: (row.generateSources || []).map((s: any) => s.name || '').sort(),
    }),
  );
}
export function validAnnex1Review(v: any): v is Annex1Review {
  return (
    !!v &&
    typeof v === 'object' &&
    !Array.isArray(v) &&
    v.version === 1 &&
    typeof v.accepted === 'boolean' &&
    typeof v.context === 'string' &&
    v.context.length <= 100000 &&
    Object.keys(v).every((k) =>
      ['version', 'accepted', 'context'].includes(k),
    ) &&
    (!v.accepted || v.context.length > 0)
  );
}
export function annex1ReviewAccepted(risk: any, row: any) {
  const v = row.activities?.annex1Review;
  return (
    validAnnex1Review(v) &&
    v.accepted &&
    v.context === annex1ReviewContext(risk, row)
  );
}
