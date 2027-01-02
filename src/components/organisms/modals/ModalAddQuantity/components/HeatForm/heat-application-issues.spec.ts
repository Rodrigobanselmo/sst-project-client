import { strict as assert } from 'assert';
import { heatApplicationIssues as issues } from './heat-application-issues';
import { heatApplicationChange, type Adoption, type HeatSource } from '@v2/pages/companies/ho-monitoring/ho-heat-records';

const item: Adoption = { id: 'a', updatedAt: 'now', jobIds: [], excludedIds: [], partial: false };
const row = { id: 'a', updatedAt: 'now', name: 'Teste', json: {
  type: 'HEAT', heatMeasurementTimeline: { version: 1, effectiveFrom: '2026-06-01' },
} } as HeatSource;
const next: Adoption = { ...item, intent: 'NEW_MEASUREMENT', previousEndOn: '2026-06-01' };
assert.deepEqual(issues([], undefined, true), []);
assert.deepEqual(issues([item], [{ ...row, json: undefined } as HeatSource]), []);
assert.match(issues([item], undefined)[0].message, /Aguarde/);
assert.match(issues([item], undefined, true)[0].message, /consultar/);
assert.match(issues([item], [row])[0].message, /Escolha/);
assert.match(issues([{ ...item, updatedAt: 'old' }], [row])[0].message, /mudou/);
assert.match(issues([{ ...next, previousEndOn: '2026-05-31' }], [row])[0].message, /vigência/);
assert.match(issues([next], [row])[0].message, /motivo/);
assert.deepEqual(issues([{ ...next, reason: 'Nova coleta' }], [row]), []);
assert.deepEqual(issues([heatApplicationChange(item, { intent: 'CORRECTION' })], [row]), []);
assert.deepEqual(issues([item, { ...item, id: 'b' }], [row]).map(i => i.id), ['a', 'b']);
assert.equal(item.intent, undefined);
