import {
  heatCollectionPeriod,
  heatReadingSchedule,
  HeatSituation,
  withHeatEnd,
} from 'core/utils/heat-assessment';

export function heatTimePlan(rows: HeatSituation[]) {
  const situations = rows.slice();
  const changes: { index: number; before: string; after: string }[] = [];
  let previous: HeatSituation | undefined;
  for (const [index, current] of rows.entries()) {
    const schedule = heatReadingSchedule(current);
    if (schedule.from === null) continue;
    if (previous) {
      const pair = heatCollectionPeriod([previous, current]);
      const suggestion = pair.adjustments[1];
      if (pair.errors[1] && !suggestion) return null;
      if (suggestion) {
        situations[index] = withHeatEnd({
          ...current,
          time: suggestion.time,
          nextDay: suggestion.nextDay || undefined,
        });
        changes.push({
          index,
          before: schedule.at(0) + ' – ' + schedule.lastTime,
          after: suggestion.label + ' – ' + suggestion.end,
        });
      }
    }
    previous = situations[index];
  }
  return { situations, changes };
}
