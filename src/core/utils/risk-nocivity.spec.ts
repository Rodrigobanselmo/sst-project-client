import assert from 'node:assert/strict';
import { riskNocivityCode } from './risk-nocivity';

for (const code of [
  undefined,
  null,
  '',
  '09.01.001',
  '75-01-4',
  '__ESOCIAL_NOT_IDENTIFIED__',
  'invalid',
])
  assert.equal(riskNocivityCode({ esocialCode: code }), null);
for (const code of ['01.09.001', '02.01.001', '03.01.001', '05.01.001'])
  assert.equal(riskNocivityCode({ esocialCode: code }), code);
assert.equal(riskNocivityCode({ esocial: { id: '01.09.001' } }), '01.09.001');
assert.equal(
  riskNocivityCode({ esocialCode: '09.01.001', esocial: { id: '01.09.001' } }),
  null,
);
const manualLabelWithoutCode = {
  name: 'X (Agente Nocivo)',
  isPPP: true,
  esocialCode: null,
};
assert.equal(riskNocivityCode(manualLabelWithoutCode), null);
const validCodeWithoutFlag = {
  name: 'X',
  isPPP: false,
  esocialCode: '01.09.001',
};
assert.equal(riskNocivityCode(validCodeWithoutFlag), '01.09.001');
console.log(
  'Nocividade: valid eSocial code only; names, PPP flags, CAS and absence do not create labels.',
);
