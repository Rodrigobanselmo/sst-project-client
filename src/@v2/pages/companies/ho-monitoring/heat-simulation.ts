import type { HeatPolicy } from 'core/utils/heat-pgr-policy';
import {
  calculateHeat,
  emptyHeatAssessment,
  heatNumber,
  type HeatAssessment,
} from 'core/utils/heat-assessment';
import { resolveHeatPolicy } from 'core/utils/heat-pgr-policy';
import { HEAT_ACTIVITIES } from 'core/utils/heat-tables';
export const policyLabels: Record<HeatPolicy['mode'], string> = {
  NR9: 'NR-9 — Anexo III (padrão)',
  NR9_STRICTER_NR15: 'NR-15 — Anexo 3, se mais restritiva que a NR-9',
  NR9_STRICTER_NHO06:
    'NHO 06 — Fundacentro (2025), se mais restritiva que a NR-9',
  MOST_RESTRICTIVE: 'Mais restritivo entre NR-9, NR-15 e NHO 06',
};
export const rates = [...new Set(HEAT_ACTIVITIES.map((a) => a.watts))].sort(
  (a, b) => a - b,
);
export type Scenario = Pick<
  HeatAssessment,
  | 'acclimatization'
  | 'environment'
  | 'artificialSource'
  | 'routine'
  | 'clothing'
  | 'hood'
> & { raw: string; watts: string; u: string; mode: HeatPolicy['mode'] };
export function initialScenario(mode: Scenario['mode']): Scenario {
  return {
    mode,
    raw: '24,1377',
    watts: '333',
    u: '',
    acclimatization: 'NO',
    environment: 'CLOSED',
    artificialSource: 'NO',
    routine: 'DAILY',
    clothing: 'UNIFORM',
    hood: false,
  };
}
// One hypothetical 60-minute exposure. Never expose this synthetic assessment to persistence.
export function simulateHeat(s: Scenario, current: HeatPolicy) {
  const watts = HEAT_ACTIVITIES.find((x) => String(x.watts) === s.watts);
  const raw = heatNumber(s.raw);
  const u = heatNumber(s.u);
  if (!watts || raw === null || (s.u.trim() && (u == null || u <= 0)))
    return null;
  const a = emptyHeatAssessment(true, 'DIRECT');
  const {
    routine,
    acclimatization,
    environment,
    artificialSource,
    clothing,
    hood,
  } = s;
  Object.assign(a, {
    routine,
    acclimatization,
    environment,
    artificialSource,
    clothing,
    hood,
    representative: true,
    stabilized: true,
    instrument: 'Simulação',
    calibration: 'Simulação',
    measurementUncertainty: s.u.trim(),
    uncertaintySource: s.u.trim() ? 'Simulação' : '',
  });
  Object.assign(a.situations[0], {
    time: '08:00',
    endTime: '08:59',
    task: 'Simulação',
    location: 'Simulação',
    minutes: '60',
    activityId: watts.id,
    directValue: s.raw.trim(),
    declared: true,
  });
  return {
    result: calculateHeat(a),
    current: resolveHeatPolicy(a, current),
    trial: resolveHeatPolicy(a, { mode: s.mode, revision: 0 }),
  };
}
