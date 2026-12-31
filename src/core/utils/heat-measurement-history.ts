const keys = [
  'ibtug',
  'mw',
  'clothesType',
  'isAcclimatized',
  'heatAssessment',
  'measuredOn',
  'selectedMeasurement',
  'selectionReason',
  'heatScenarioContext',
] as const;
function canonical(v: any): any {
  return Array.isArray(v)
    ? v.map(canonical)
    : v && typeof v === 'object'
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .filter((k) => v[k] !== undefined)
            .map((k) => [k, canonical(v[k])]),
        )
      : v;
}
export function heatScenarioContext(row: any) {
  return JSON.stringify({
    exposure: row?.exposure || null,
    realActivity: row?.activities?.realActivity?.trim() || '',
  });
}
export function heatMeasurement(q: any) {
  return canonical(
    Object.fromEntries(
      keys.map((k) => [
        k,
        [
          'measuredOn',
          'selectedMeasurement',
          'selectionReason',
          'ibtug',
          'mw',
        ].includes(k)
          ? String(q?.[k] ?? '')
          : (q?.[k] ?? null),
      ]),
    ),
  );
}
export function hasHeatMeasurement(q: any) {
  return (
    q?.type === 'HEAT' &&
    (q.heatMeasurementTimeline?.version === 1 ||
      (q.ibtug !== undefined && String(q.ibtug).trim() !== '') ||
      q.heatAssessment?.situations?.some((s: any) =>
        s.directValue?.trim() || (s.samples ?? []).concat(s.sensors ?? []).some((r: any) => [r?.tbn, r?.tg, r?.tbs].some(v => String(v ?? "").trim())) || s.readings?.some((v: any) => String(v ?? '').trim() !== ''),
      ))
  );
}
export function heatMeasurementFingerprint(q: any) {
  return JSON.stringify([
    heatMeasurement(q),
    q?.heatMeasurementTimeline?.revision || 0,
  ]);
}
export function heatMeasurementChanges(before: any, after: any) {
  const changes: Array<{ field: string; before: any; after: any }> = [];
  const visit = (b: any, a: any, field: string) => {
    if (JSON.stringify(b) === JSON.stringify(a)) return;
    if ((b && typeof b === 'object') || (a && typeof a === 'object')) {
      for (const key of new Set([
        ...Object.keys(b || {}),
        ...Object.keys(a || {}),
      ]))
        visit(b?.[key], a?.[key], field ? field + '.' + key : key);
    } else changes.push({ field, before: b ?? null, after: a ?? null });
  };
  visit(heatMeasurement(before), heatMeasurement(after), '');
  return changes;
}
