import assert from 'node:assert/strict';
import { assess, type Sample } from 'core/utils/impact-assessment';
import {
  decide,
  invalidate,
  openChecks,
  restoreChecks,
  type ImpactEntry,
} from './impact-review-state';

const sample: Sample = {
  fields: {
    name: 'Simulação',
    day: '2026-12-16',
    task: 'Teste',
    operator: 'Teste',
    instrument: 'M',
    instrumentVersion: '2',
    calibrator: 'C',
    calibratorVersion: '1',
    frequency: 'Ocasional',
    concurrent: 'Não',
    protection: 'Ausente',
    position: 'Próximo ao ouvido',
    duration: '0,2',
    interval: '2',
    representative: '1',
    before: '94',
    after: '94',
    integrity: '1',
    linear: '1',
    peak: '1',
    min: '90',
    max: '155',
    class: '1',
    nr: '1',
    nho: '1',
    circuit: 'LINEAR',
  },
  rows: [
    { name: 'A', nr: '126', peak: '138', total: '200' },
    { name: 'B', nr: '121', peak: '124', total: '10' },
  ],
};
const policy = { mode: 'MOST_RESTRICTIVE', revision: 1 } as const;
const devices = [
  { id: 'M', revision: 2 },
  { id: 'C', revision: 1 },
];
const entry: ImpactEntry = {
  review: true,
  adopt: true,
  actor: 7,
  at: '2026-12-17T12:00:00Z',
  rev: 2,
  sample,
  policy,
  equipment: devices,
  result: assess(sample, policy.mode),
};
assert.deepEqual(entry.result.problems, []);
const original = {
  id: 'A',
  revision: 5,
  quantity: { measurements: [entry], links: ['X'] },
};
const snapshot = JSON.stringify(original);
const context = {
  original,
  current: JSON.parse(snapshot) as typeof original,
  index: 0,
  devices,
  policy,
  sample,
  result: entry.result,
  links: ['X'],
  reason: '',
  applying: false,
};
const initial = openChecks(entry);
const cleared = invalidate(initial);
const edit = (nr: string, second = '121', comments = '') => {
  const next = {
    fields: { ...sample.fields, comments },
    rows: sample.rows.map((row, i) => ({ ...row, nr: i ? second : nr })),
  };
  return { ...context, sample: next, result: assess(next, policy.mode) };
};
const pending = { origin: 'invalidated', review: false, adopt: false };

const changed = restoreChecks(cleared, edit('128'));
assert.deepEqual(changed, pending);
console.log('1. Alteração de leitura invalida as duas declarações');
assert.deepEqual(restoreChecks(invalidate(changed), edit('126')), initial);
console.log('2. Reversão integral recupera a revisão original');
assert.deepEqual(restoreChecks(cleared, edit('126', '120')), pending);
console.log('3. Reversão parcial não restaura mesmo com os mesmos máximos');
for (const key of ['review', 'adopt'] as const) {
  const manual = decide(initial, key, false);
  assert.equal(manual[key === 'adopt' ? 'review' : 'adopt'], true);
  const altered = restoreChecks(invalidate(manual), edit('128'));
  assert.deepEqual(restoreChecks(invalidate(altered), edit('126')), {
    ...(key === 'adopt' ? { withdrawn: true } : {}),
    origin: 'manual',
    review: false,
    adopt: false,
  });
}
console.log('4. Retiradas voluntárias impedem a restauração automática');
const both = restoreChecks(cleared, edit('128', '121', 'Nota'));
const note = restoreChecks(invalidate(both), edit('126', '121', 'Nota'));
assert.deepEqual(note, pending);
assert.deepEqual(restoreChecks(invalidate(note), edit('126')), initial);
console.log('5. Leitura e observações precisam voltar integralmente');

for (const patch of [
  { index: 1 },
  { links: [] },
  { applying: true },
  { reason: 'Correção' },
  { devices: [] },
  { devices: [devices[0], { id: 'C', revision: 2 }] },
  { policy: { ...policy, revision: 3 } },
  { current: { ...original, id: 'B' } },
  { current: { ...original, revision: 6 } },
  { current: undefined },
  { sample: { ...sample, rows: [...sample.rows].reverse() } },
  { result: { ...entry.result, level: 1 } },
  ...[{ actor: 0 }, { review: false }, { at: '' }, { rev: 3 }].map((p) => ({
    original: {
      ...original,
      quantity: { ...original.quantity, measurements: [{ ...entry, ...p }] },
    },
  })),
])
  assert.deepEqual(restoreChecks(cleared, { ...context, ...patch }), pending);
for (const draft of [openChecks(entry, true), openChecks()])
  assert.deepEqual(restoreChecks(invalidate(draft), context), {
    origin: 'draft',
    review: false,
    adopt: false,
  });
const noAdoption = { ...entry, adopt: false };
const sheet = {
  ...original,
  quantity: { ...original.quantity, measurements: [noAdoption] },
};
assert.deepEqual(
  restoreChecks(invalidate(openChecks(noAdoption)), {
    ...context,
    original: sheet,
    current: sheet,
  }),
  openChecks(noAdoption),
);
assert.equal(JSON.stringify(original), snapshot);
