import assert from 'node:assert/strict';
import { calculateHeat, emptyHeatAssessment } from 'core/utils/heat-assessment';
import { heatWizardSections } from './heat-wizard-flow';
import { checklist, heatAttention } from './heat-review';
const a = emptyHeatAssessment();
function review(name = 'Teste') {
  const before = JSON.stringify(a);
  const r = calculateHeat(a);
  const sections = heatWizardSections(a, name);
  const rows = checklist(sections, r, a);
  const alerts = heatAttention(a, r);
  assert.equal(JSON.stringify(a), before);
  assert.equal(rows.length, 8);
  assert.equal(sections[3][0].title, 'Pendências e pontos de atenção');
  return { pending: rows.filter((x) => x.problems.length), alerts };
}
assert.equal(review(' ').pending.length, 8);
Object.assign(a, {
  environment: 'CLOSED',
  artificialSource: 'YES',
  routine: 'DAILY',
  clothing: 'UNIFORM',
  acclimatization: 'YES',
  representative: true,
  stabilized: true,
  instrument: 'A',
  calibration: 'B',
});
const s = a.situations[0];
Object.assign(s, {
  time: '10:00',
  task: 'Teste',
  location: 'A',
  activityId: '80',
  minutes: '60',
  readings: Array(5).fill('23'),
});
assert.deepEqual(review(), { pending: [], alerts: [] });
a.acclimatization = 'UNKNOWN';
assert.equal(review().pending[0].id, 'clothing');
a.acclimatization = 'YES';
a.calibration = '';
assert.equal(review().pending[0].problems[0].field, 'calibration');
a.calibration = 'B';
s.readings = Array(5).fill('27');
assert(review().alerts.some((x) => x.message.includes('incerteza')));
s.minutes = '20';
a.situations.push({
  ...s,
  id: '2',
  minutes: '40',
  readings: Array(5).fill('18'),
});
assert(review().alerts.some((x) => x.message.includes('alternância')));
a.situations = [s];
Object.assign(s, {
  minutes: '60',
  endTime: '10:59',
  mode: 'VARIABLE',
  solar: 'NO',
  variableConfirmed: true,
  interval: 1,
  samples: Array.from({ length: 60 }, (_, i) => ({
    tbn: i ? '23' : '31',
    tg: i ? '23' : '31',
    tbs: '',
  })),
});
assert.equal(review().alerts.length, 1);
assert.equal(review().alerts[0].id, 'nho06');
assert.equal(review().pending.length, 0);
