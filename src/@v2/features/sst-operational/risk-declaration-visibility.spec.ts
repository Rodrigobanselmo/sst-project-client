import assert from 'node:assert/strict';
import { test } from 'node:test';
import { companyEsocialServiceEnabled, riskDeclarationVisibility } from './risk-declaration-visibility';

test('only the requested company commercial service enables new eSocial input', () => {
  assert.equal(companyEsocialServiceEnabled({ id: 'own', permissions: ['5'] }, 'own'), true);
  for (const company of [undefined, {}, { id: 'own' }, { id: 'own', permissions: [] }, { id: 'other', permissions: ['5'] }])
    assert.equal(companyEsocialServiceEnabled(company, 'own'), false);
  assert.equal(companyEsocialServiceEnabled({ id: 'own', permissions: ['5'] }, ''), false);
});
test('ineligible companies get diagnostics without an inclusion form or empty history panel', () => {
  for (const json of [undefined, null, {}, { quantity: true }, { sstDeclaration: {} }, { sstDeclaration: null }, { sstDeclaration: [] }, { sstDeclaration: 'invalid' }])
    assert.deepEqual(riskDeclarationVisibility(false, json), { sectionTitle: 'Diagnósticos', showEditor: false, showSavedConsultation: false });
});
test('saved decisions remain read-only after disabling the service, without changing their payload', () => {
  const json = { keep: 'other-front', sstDeclaration: { exceptionalInclusion: { kind: 'JUDICIAL', companyId: 'own', confirmed: true, effectiveFrom: '2026-12-21' } } };
  const before = JSON.stringify(json);
  assert.deepEqual(riskDeclarationVisibility(false, json), { sectionTitle: 'Diagnósticos', showEditor: false, showSavedConsultation: true });
  assert.equal(JSON.stringify(json), before);
  assert.equal(riskDeclarationVisibility(false, { sstDeclaration: { exposure: 'PRESENT' } }).showSavedConsultation, true);
});
test('enabled service keeps normal coded input and the no-specific-code exception flow', () => {
  for (const json of [undefined, {}, { sstDeclaration: { exceptionalInclusion: { confirmed: true } } }])
    assert.deepEqual(riskDeclarationVisibility(true, json), { sectionTitle: 'Diagnósticos e eSocial', showEditor: true, showSavedConsultation: false });
});
