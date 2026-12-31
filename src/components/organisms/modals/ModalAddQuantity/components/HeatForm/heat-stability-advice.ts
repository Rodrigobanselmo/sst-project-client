import {
  heatNumber,
  heatSensors,
  HeatSituation,
} from 'core/utils/heat-assessment';

// Two successive unsuccessful checks trigger guidance only. Ignore a row still being entered.
export function heatStabilityAdvice(s: HeatSituation) {
  if (
    s.mode !== 'DETAILED' ||
    !s.sensors ||
    (s.solar !== 'YES' && s.solar !== 'NO')
  )
    return null;
  const rows = s.sensors;
  let end = rows.length;
  while (end > 0) {
    const row = rows[end - 1];
    if (
      heatNumber(row.tbn) !== null &&
      heatNumber(row.tg) !== null &&
      (s.solar !== 'YES' || heatNumber(row.tbs) !== null)
    )
      break;
    end--;
  }
  if (end < 6) return null;
  const check = (n: number) =>
    heatSensors({ ...s, sensors: rows.slice(n - 5, n) });
  const current = check(end);
  if (current.incomplete || current.count >= 5) return null;
  const previous = check(end - 1);
  if (previous.incomplete || previous.count >= 5) return null;
  return {
    end,
    sensors: current.averages
      .filter((sensor) => !sensor.stable)
      .map((sensor) => sensor.key.toUpperCase()),
  };
}
