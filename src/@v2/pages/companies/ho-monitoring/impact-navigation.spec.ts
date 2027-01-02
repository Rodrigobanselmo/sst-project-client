import assert from 'node:assert/strict';
import { assess, type Fields } from 'core/utils/impact-assessment';
import {
  impactNavigation,
  impactReview,
  impactShortcutField,
} from './impact-navigation';
const groups = [7, 2, 5, 5].map((n) =>
  Array.from({ length: n }, (_, i) => String(i)),
);
function items(fields: Fields, reviewed = false) {
  const sample = { fields, rows: [{ name: 'A' }] };
  const result = assess(sample, 'MOST_RESTRICTIVE');
  const before = JSON.stringify(result);
  const nav = impactNavigation(
    groups,
    sample,
    result,
    [],
    reviewed,
    false,
    0,
    false,
    false,
  );
  assert.equal(JSON.stringify(result), before);
  assert.equal(
    nav.flat().flatMap((row) => row.alerts).length,
    result.alerts.length,
  );
  return nav.flat();
}
for (const [nr, nho, ids] of [
  ['0', '0', '31,35'],
  ['1', '0', '31,32,35'],
  ['0', '1', '31,33,35'],
  ['1', '1', '31,32,33,34,35'],
]) {
  const rows = items({ nr, nho });
  assert.equal(
    rows
      .filter((x) => x.id.startsWith('3'))
      .map((x) => x.id)
      .join(','),
    ids,
  );
  assert.equal(rows[0].number, '1.1');
  assert.equal(rows.at(-1)?.number, '4.5');
}
const initial = items({});
for (const id of ['11', '12', '13', '14', '15', '17', '21', '22', '42'])
  assert.equal(initial.find((x) => x.id === id)?.state, 'pending');
assert.equal(
  items({ name: 'Teste' }).find((x) => x.id === '11')?.statusLabel,
  'Em andamento',
);
assert.equal(
  items({ operator: 'Teste' }).find((x) => x.id === '12')?.state,
  'complete',
);
assert.equal(
  items({ concurrent: 'Sim' }, true).find((x) => x.id === '21')?.alerts.length,
  1,
);
assert.equal(items({}, true).find((x) => x.id === '42')?.state, 'complete');

const demo = {
  fields: { nr: '1', circuit: 'LINEAR', nho: '1' },
  rows: [{ nr: '145', peak: '138', total: '200' }],
};
const outcome = assess(demo, 'MOST_RESTRICTIVE');
const reviewGroups = impactNavigation(
  groups,
  demo,
  outcome,
  ['Medidor', 'Medidor'],
  false,
  true,
  1,
  true,
  false,
);
const report = impactReview(reviewGroups, outcome);
assert.equal(report.professional.length, 2);
assert.equal(report.filling.filter((x) => x.message === 'Medidor').length, 1);
assert.equal(report.alerts.filter((x) => x.critical).length, 1);
assert.equal(
  report.alerts.filter((x) => x.kind === 'Ultrapassagem de limite').length,
  2,
);
assert.equal(
  report.pending.length,
  report.filling.length +
    report.professional.length +
    report.application.length,
);
assert.equal(
  impactShortcutField('13', 'Calibrador · Atualize a seleção de equipamentos.'),
  'calibrator',
);
for (const applying of [false, true]) {
  const sample = { fields: {}, rows: [] };
  const result = assess(sample, 'MOST_RESTRICTIVE');
  const report = impactReview(
    impactNavigation(
      groups,
      sample,
      result,
      [],
      true,
      false,
      1,
      applying,
      false,
    ),
    result,
  );
  assert.equal(report.application.length, Number(applying));
  assert.equal(report.professional.length, 0);
}
