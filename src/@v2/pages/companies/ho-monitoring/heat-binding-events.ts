import type { HeatSource } from './ho-heat-records';
import { heatPeriod } from 'core/utils/heat-validity';
import { chemicalMeasurementToday } from 'core/utils/chemical-measurement';
type Entry = {
  effectiveFrom?: string;
  effectiveThrough?: string;
  change?: string;
  measurement?: { measuredOn?: string; heatScenarioContext?: string };
  fieldOrigin?: { id?: string; revision?: number; pending?: boolean };
};
export function bindingEvents(
  row: HeatSource,
  today = chemicalMeasurementToday(),
) {
  const q = row.json;
  const timeline = q?.heatMeasurementTimeline;
  const history: Entry[] = timeline?.history ?? [];
  const entries: Entry[] = history.filter(
    (h) => h.change === 'NEW_MEASUREMENT' && h.effectiveThrough,
  );
  if (q?.fieldOrigin || timeline || q?.ibtug)
    entries.push({
      measurement: q,
      fieldOrigin: q.fieldOrigin,
      effectiveFrom: timeline?.effectiveFrom,
      effectiveThrough: timeline?.effectiveThrough,
    });
  return entries
    .map((item) => {
      const origin = item.fieldOrigin;
      const historical =
        !!item.effectiveThrough && item.effectiveThrough < today;
      const scheduled = !!item.effectiveFrom && item.effectiveFrom > today;
      const stale =
        item.measurement?.heatScenarioContext !==
        row.heatScenarioContextCurrent;
      const status = historical
        ? 'Encerrada'
        : origin?.pending ||
            stale ||
            !origin ||
            (!item.effectiveThrough && !q?.heatAssessment?.reviewed)
          ? 'Aplicação a conferir'
          : scheduled
            ? 'Programada'
            : 'Vigente';
      return {
        status,
        origin,
        day: item.measurement?.measuredOn,
        period: heatPeriod(item),
        start: item.effectiveFrom,
      };
    })
    .sort((a, b) => (a.start ?? '').localeCompare(b.start ?? ''));
}
