import assert from 'node:assert/strict';
import { initialScenario, simulateHeat, rates } from './heat-simulation';
import { HEAT_CLOTHING } from 'core/utils/heat-assessment';
const policy = Object.freeze({ mode: 'NR9', revision: 7 } as const);
const base = Object.freeze(initialScenario('MOST_RESTRICTIVE'));
const sample = {
  ...base,
  routine: 'NON_ROUTINE',
  acclimatization: 'YES',
  raw: '25',
} as const;
const d = simulateHeat(sample, policy)!;
assert.equal(d.current.selected?.source, 'NR-9');
assert.equal(d.trial.selected?.source, 'NHO 06');
assert.equal(d.current.revision, 7);
assert.equal(d.current.risk.level, 2);
assert.equal(d.trial.risk.level, 5);
assert.equal(
  simulateHeat({ ...base, raw: '40' }, policy)?.trial.interrupted,
  true,
);
assert.equal(simulateHeat({ ...base, raw: '' }, policy), null);
assert.equal(simulateHeat({ ...base, u: '-1' }, policy), null);
assert.equal(simulateHeat({ ...base, u: '0,1' }, policy)?.trial.risk.level, 4);
assert.equal(
  simulateHeat({ ...base, environment: 'OPEN', artificialSource: 'NO' }, policy)
    ?.result.nr15.outOfScope,
  true,
);
assert.equal(
  simulateHeat(
    { ...base, environment: 'OPEN', artificialSource: 'YES' },
    policy,
  )?.result.nr15.outOfScope,
  false,
);
for (const watts of rates)
  assert.equal(
    simulateHeat({ ...base, watts: String(watts) }, policy)?.result.metabolism,
    watts,
  );
for (const c of HEAT_CLOTHING)
  assert.equal(
    simulateHeat({ ...base, clothing: c.id, hood: true }, policy)?.result.nho06
      .adjustment,
    c.nho + 1,
  );
assert.deepEqual(initialScenario('MOST_RESTRICTIVE'), base);

assert.equal(simulateHeat(base, policy)?.current.risk.level, 4);
assert.equal(simulateHeat({ ...base, raw: '22', u: '2,3' }, policy)?.current.risk.level, 3);
assert.equal(simulateHeat({ ...base, acclimatization: 'YES', raw: '27,1' }, policy)?.current.risk.level, 4);
