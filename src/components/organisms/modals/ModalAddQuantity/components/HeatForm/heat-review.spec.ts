import assert from 'node:assert/strict';
import { calculateHeat, emptyHeatAssessment } from 'core/utils/heat-assessment';
import { heatWizardSections } from './heat-wizard-flow';
import { checklist, heatAttention, reviewNotices } from './heat-review';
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
const certificate = 'Calibração em 16/11/2026 · Vencimento em 16/11/2027';
const test = { ...a, calibration: certificate };
const calculated = calculateHeat(test);
const sectionsBefore = heatWizardSections(test, 'Teste');
const notices = (date: string) => reviewNotices(test, calculated, date);
assert.equal(notices('2026-06-18').alerts.length, 1);
assert.match(notices('2026-06-18').alerts[0].message, /posterior/);
assert.equal(notices('2026-11-16').alerts.length, 0);
assert.equal(notices('2027-11-16').alerts.length, 0);
assert.match(notices('2027-11-17').alerts[0].message, /venceu/);
assert.equal(notices('').calibration.status, 'info');
assert.deepEqual(heatWizardSections(test, 'Teste'), sectionsBefore);
assert.equal(
  checklist(sectionsBefore, calculated, test).filter((x) => x.problems.length)
    .length,
  0,
);
assert.deepEqual(heatAttention(test, calculated), []);
const hot = {
  ...test,
  acclimatization: 'NO' as const,
  situations: [{ ...s, readings: Array(5).fill('28,47') }],
};
const separated = reviewNotices(hot, calculateHeat(hot), '2026-06-18');
assert.deepEqual(
  separated.alerts.map((x) => x.id),
  ['equipment'],
);
assert.deepEqual(
  separated.findings.map((x) => x.id),
  ['nr15', 'nr9', 'nho06'],
);
const draft = { ...hot, representative: false, stabilized: false };
const pendingRows = checklist(
  heatWizardSections(draft, 'Teste'),
  calculateHeat(draft),
  draft,
).filter((x) => x.problems.length);
assert.equal(pendingRows.length, 1);
assert.equal(pendingRows[0].problems.length, 2);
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

import { newCollectionHint } from './heat-review';
for (const date of ['', '2027-01-02']) {
  for (const readingsPending of [true, false]) {
    for (const applied of [true, false]) {
      const hint = newCollectionHint({ date, readingsPending, applied });
      assert.equal(hint.includes('1.1'), !date);
      assert.equal(hint.includes('1.3'), readingsPending);
      assert.equal(hint.includes('aplicações'), applied);
    }
  }
}
