import { strict as assert } from 'node:assert';
import { isPppAgentCode } from './risk-ppp-policy';
for (const code of [
  undefined,
  null,
  '',
  '75-71-8',
  '__ESOCIAL_UNASSESSED__',
  '__ESOCIAL_NOT_IDENTIFIED__',
  '09.01.001',
])
  assert.equal(isPppAgentCode(code), false, String(code));
for (const code of ['01.09.001', '02.01.001', '03.01.001', '05.01.001'])
  assert.equal(isPppAgentCode(code), true, code);
console.log(
  'PPP: eSocial codes, absence, CAS and provisional values verified.',
);
