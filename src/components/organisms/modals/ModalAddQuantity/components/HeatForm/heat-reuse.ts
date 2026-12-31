import {
  emptySensorRow,
  heatReadingSchedule,
  heatPoint,
  heatNumber,
  heatSamplingPlan,
  heatSensors,
  HeatSituation,
} from 'core/utils/heat-assessment';

export function heatReuse(s: HeatSituation, total: number) {
  if (
    s.mode !== 'DETAILED' ||
    !s.sensors ||
    s.sensors.length < 20 ||
    heatReadingSchedule(s).startError
  )
    return null;
  const check = heatSensors(s);
  if (!check.solarKnown || check.incomplete || check.mean !== null) return null;
  const { step, target } = heatSamplingPlan(s, total);
  if (!target || (total > 1 && step !== 1) || (s.samples?.length ?? 0) > target)
    return null;
  let count = 0;
  const samples = Array.from({ length: target }, (_, i) => {
    const current = s.samples?.[i];
    // Both schedules share the same start. Match elapsed minutes, including across midnight.
    const source = s.sensors?.[i * step];
    if (!source || (current && Object.values(current).some((v) => v.trim())))
      return current ?? emptySensorRow();
    count++;
    return { ...source };
  });
  const remaining = samples.filter((row) => heatPoint(s, row) === null).length;
  let minuteSeries: { samples: typeof samples; differences: number } | null =
    null;
  const length = s.sensors.length;
  const outside = s.samples?.some(
    (row, i) => i * step >= length && Object.values(row).some((v) => v.trim()),
  );
  if (total === 1 && length <= 60 && heatNumber(s.minutes) === 60 && !outside) {
    let differences = 0;
    const minuteSamples = s.sensors.map((source, i) => {
      const existing = i % step === 0 ? s.samples?.[i / step] : undefined;
      const row = { ...source };
      if (existing) {
        for (const key of ['tbn', 'tg', 'tbs'] as const) {
          if (existing[key].trim()) row[key] = existing[key];
        }
        if (
          row.tbn !== source.tbn ||
          row.tg !== source.tg ||
          row.tbs !== source.tbs
        ) {
          differences++;
        }
      }
      return row;
    });
    if (minuteSamples.every((row) => heatPoint(s, row) !== null))
      minuteSeries = {
        samples: minuteSamples,
        differences,
      };
  }
  return { samples, count, step, remaining, minuteSeries, outside };
}
