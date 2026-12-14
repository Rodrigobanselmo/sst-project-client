import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateMotorcycleConditions,
  validMotorcycleConditions,
} from './motorcycle-conditions';
const a = [{ activityType: 'PERICULOSIDADE', normativeCode: 'NR16_V_3.1' }],
  c = {
    version: 1,
    assessmentDate: '2026-12-14',
    motorcycle: 'YES',
    registrationRequired: 'YES',
    licenseRequired: 'YES',
    workDisplacement: 'YES',
    publicRoads: 'YES',
    commuteOnly: 'NO',
    privateInternalOnly: 'NO',
    localAccessRoadsOnly: 'NO',
    extremelyReduced: 'NO',
  };
test('preview uses the Annex V exclusions independently of probability and optional notes', () => {
  assert.equal(
    evaluateMotorcycleConditions(a, c, 'HI').status,
    'CHARACTERIZED',
  );
  assert.equal(
    evaluateMotorcycleConditions(a, { ...c, notes: '' }, 'HP').status,
    'CHARACTERIZED',
  );
  for (const patch of [
    { commuteOnly: 'YES' },
    { privateInternalOnly: 'YES' },
    { localAccessRoadsOnly: 'YES' },
    { extremelyReduced: 'YES' },
    { licenseRequired: 'NO' },
    { registrationRequired: 'NO' },
  ])
    assert.equal(
      evaluateMotorcycleConditions(a, { ...c, ...patch }, 'HP').status,
      'NOT_CHARACTERIZED',
    );
});
test('unknown facts and invalid civil dates do not produce conclusions', () => {
  assert.equal(
    evaluateMotorcycleConditions(a, { ...c, publicRoads: 'UNKNOWN' }, 'HP')
      .status,
    'PENDING',
  );
  assert(!validMotorcycleConditions({ ...c, assessmentDate: '2026-02-30' }));
  assert.equal(
    evaluateMotorcycleConditions(
      a,
      { ...c, assessmentDate: '2026-04-02' },
      'HP',
    ).status,
    'PENDING',
  );
});
