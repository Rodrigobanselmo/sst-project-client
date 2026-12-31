import { heatReadingSchedule, HeatSituation } from './heat-assessment';

type Confirmation = {
  index: number | null;
  rows: { id: string; from: number | null; count: number }[];
};

// Only a confirmed suggestion for this exact start exempts the final value.
// Compare by ID so moving a situation does not transfer its justification.
export function manualHeatTimes(
  saved: HeatSituation[] = [],
  current: HeatSituation[] = [],
  confirmations: Confirmation[] = [],
) {
  const assisted = new Map<string, number>();
  for (const event of confirmations) {
    let next = 0;
    event.rows.forEach(({ id, from, count }, index) => {
      if (from === null) return;
      if (from < next && (event.index === null || event.index === index)) {
        assisted.set(id, next);
        if (event.index === null) from = next;
      }
      next = Math.max(next, from + count);
    });
  }
  const changes: {
    id: string;
    index: number;
    before: string;
    after: string;
  }[] = [];
  current.forEach((row, index) => {
    const original = saved.find((s) => s.id === row.id);
    if (!original) return;
    const before = heatReadingSchedule(original);
    const after = heatReadingSchedule(row);
    if (
      before.from === null ||
      before.from === after.from ||
      assisted.get(row.id) === after.from
    )
      return;
    changes.push({
      id: row.id,
      index,
      before: before.at(0) + ' – ' + before.lastTime,
      after:
        after.from === null
          ? 'Sem horário'
          : after.at(0) + ' – ' + after.lastTime,
    });
  });
  return changes;
}
