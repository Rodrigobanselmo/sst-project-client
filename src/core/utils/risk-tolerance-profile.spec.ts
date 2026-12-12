import assert from 'node:assert/strict';
import {
  defaultToleranceStatus,
  parseToleranceProfile,
} from './risk-tolerance-profile';
const criterion = {
  parameter: 'Temperatura do ar',
  value: '18 a 25 °C',
  reference: 'NR-17',
  url: 'https://www.gov.br/trabalho-e-emprego/norma.pdf',
  conditions: 'Ambiente climatizado',
};
const profile = {
  version: 1,
  category: 'ERGONOMIC_COMFORT',
  criteria: [criterion],
};
assert.ok(parseToleranceProfile(profile));
assert.equal(
  parseToleranceProfile({
    ...profile,
    criteria: [criterion, { ...criterion, value: undefined }],
  }),
  null,
);
assert.equal(
  parseToleranceProfile({
    ...profile,
    criteria: [{ ...criterion, url: 'javascript:alert(1)' }],
  }),
  null,
);
assert.equal(
  parseToleranceProfile({
    ...profile,
    criteria: [{ ...criterion, url: 'https://www.gov.br.evil.example/norma' }],
  }),
  null,
);
assert.equal(defaultToleranceStatus('ACI'), 'NOT_APPLICABLE');
assert.equal(defaultToleranceStatus('BIO'), 'NOT_APPLICABLE');
assert.equal(defaultToleranceStatus('ERG'), 'NOT_INFORMED');
assert.equal(defaultToleranceStatus('FIS'), 'NOT_INFORMED');
assert.equal(defaultToleranceStatus('QUI'), 'NOT_INFORMED');
console.log('risk tolerance profile ok');
