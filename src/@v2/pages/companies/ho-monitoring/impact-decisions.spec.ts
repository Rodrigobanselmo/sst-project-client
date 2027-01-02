import assert from 'node:assert/strict';
import { assess } from 'core/utils/impact-assessment';
import {
  openChecks,
  decide,
  invalidate,
  type ImpactEntry,
  type ImpactChecks,
} from './impact-review-state';
import {
  auditFor,
  decisionText,
  planDecisions,
  type DecisionAudit,
  type HistoryEvent,
} from './impact-decisions';

const sample = {
  fields: {
    name: 'Teste',
    nr: '1',
    circuit: 'LINEAR',
    day: '2026-12-16',
    task: 'Teste',
    operator: 'Coletor',
    instrument: 'M',
    calibrator: 'C',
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
    min: '90',
    max: '155',
  },
  rows: [{ name: 'A', nr: '126' }],
};
const policy = { mode: 'NR15', revision: 0 } as const;
const result = assess(sample, policy.mode);
assert.deepEqual(result.problems, []);
const stamp = { rev: 1, actor: 7, at: '2026-12-17T12:00:00Z' };
const confirmation = {
  active: true,
  action: 'CONFIRM' as const,
  confirmation: stamp,
  invalidatedBy: [],
  previousRev: null,
};
const first: DecisionAudit = {
  ...stamp,
  version: 1,
  index: 0,
  review: confirmation,
  adopt: confirmation,
};
const entry: ImpactEntry = {
  ...stamp,
  review: true,
  adopt: true,
  sample,
  result: JSON.parse(JSON.stringify(result)),
  policy,
  equipment: [],
  professionalDecisions: first,
};
function event(a: DecisionAudit, name: string): HistoryEvent {
  return {
    action: 'SAVE',
    createdAt: a.at,
    actor: { name },
    snapshot: { index: a.index, rev: a.rev, professionalDecisions: a },
  };
}
const second = { rev: 2, actor: 9, at: '2026-12-18T12:00:00Z' };
const correction: DecisionAudit = {
  ...first,
  ...second,
  review: { ...confirmation, previousRev: 1, confirmation: second },
  adopt: { ...confirmation, previousRev: 1, action: 'KEEP' },
};
const events = [event(correction, 'Bia'), event(first, 'Ana')];
const plan = (c: ImpactChecks, e?: ImpactEntry, s = sample) =>
  planDecisions(c, e, 0, s, policy, assess(s, policy.mode));
const sign = (c: ImpactChecks) => decide(c, 'review', true);
const checked = decide(sign(openChecks()), 'adopt', true);
assert.deepEqual(plan(checked).command, {
  baseRev: 0,
  review: 'CONFIRM',
  adopt: 'CONFIRM',
});
console.log('1. Primeira oficialização');
const original = openChecks(entry);
const again = sign(decide(original, 'review', false));
assert.equal(plan(again, entry).command?.review, 'CONFIRM');
assert.match(decisionText('review', correction, events), /Bia/);
console.log('2. Nova autoria');
assert.equal(plan(again, entry).command?.adopt, 'KEEP');
assert.match(decisionText('adopt', correction, events), /Ana/);
assert.doesNotMatch(decisionText('adopt', correction, events), /Bia/);
console.log('3. Autoria preservada');
const withdrawn = decide(original, 'adopt', false);
assert.deepEqual(plan(withdrawn, entry).command, {
  baseRev: 1,
  review: 'KEEP',
  adopt: 'WITHDRAW',
});
assert.equal(
  plan(sign(invalidate(withdrawn)), entry).command?.adopt,
  'WITHDRAW',
);
console.log('4. Retirada voluntária');
const edited = { ...sample, rows: [{ name: 'A', nr: '128' }] };
const invalid = plan(sign(invalidate(original)), entry, edited);
assert.equal(invalid.command?.adopt, 'PENDING');
assert.match(invalid.preview('adopt'), /invalidada/);
console.log('5. Invalidação técnica');
const legacy = { ...entry, professionalDecisions: undefined };
assert.equal(plan(withdrawn, legacy).command, undefined);
assert.match(
  decisionText('review', undefined, events, true),
  /Sem registro individual/,
);
assert.equal(auditFor({ ...events[0], action: 'DRAFT' }), undefined);
console.log('6. Histórico antigo sem autoria presumida');
const reopened = openChecks(entry, true);
assert.equal(plan(reopened, entry).command, undefined);
assert.equal(plan(sign(reopened), entry).needsChoice, true);
assert.equal(
  plan(decide(sign(reopened), 'adopt', true), entry).command?.adopt,
  'CONFIRM',
);
console.log('7. Rascunho reaberto sem herança');
