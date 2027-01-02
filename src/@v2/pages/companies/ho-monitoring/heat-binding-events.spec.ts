import { strict as assert } from 'node:assert';
import { bindingEvents } from './heat-binding-events';
import type { HeatSource } from './ho-heat-records';

const history = Object.freeze([
  { change: 'CORRECTION', effectiveThrough: '2026-02-01' },
  {
    change: 'NEW_MEASUREMENT',
    fieldOrigin: { revision: 1 },
    effectiveFrom: '2026-01-01',
    effectiveThrough: '2026-05-31',
    measurement: { measuredOn: '2025-12-01' },
  },
]);
function events(today: string, pending = false, effectiveFrom?: string) {
  return bindingEvents(
    {
      json: {
        fieldOrigin: { revision: 2, pending },
        heatAssessment: { reviewed: true },
        heatMeasurementTimeline: { history, effectiveFrom },
      },
    } as unknown as HeatSource,
    today,
  );
}
assert.deepEqual(
  events('2026-05-31', false, '2026-06-01').map((e) => e.status),
  ['Vigente', 'Programada'],
);
assert.deepEqual(
  events('2026-06-01', false, '2026-06-01').map((e) => e.status),
  ['Encerrada', 'Vigente'],
);
assert.equal(
  events('2026-06-01', true, '2026-06-01')[1].status,
  'Aplicação a conferir',
);
assert.match(
  events('2026-06-01').find((e) => e.origin?.revision === 2)!.period,
  /Início não registrado/,
);
assert.deepEqual(bindingEvents({} as HeatSource), []);
