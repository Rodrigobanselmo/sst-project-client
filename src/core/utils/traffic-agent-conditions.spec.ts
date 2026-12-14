import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateTrafficAgentConditions as evaluate,
  validTrafficAgentConditions,
} from './traffic-agent-conditions';
const a = [{ activityType: 'PERICULOSIDADE', normativeCode: 'NR16_VI_3.1' }];
const c: any = {
  version: 1,
  assessmentDate: '2026-12-14',
  agentDefinition: 'YES',
  professionalActivity: 'YES',
  accidentOrViolenceExposure: 'YES',
  legalRelationship: 'CLT',
  extremelyReduced: 'NO',
};
test('preview requires professional and exposure facts but does not exclude indoor activity or require notes', () => {
  assert.equal(evaluate(a, { ...c, notes: '' }).status, 'CHARACTERIZED');
  assert.equal(
    evaluate(a, { ...c, accidentOrViolenceExposure: 'NO' }).status,
    'NOT_CHARACTERIZED',
  );
  assert.equal(
    evaluate(a, { ...c, agentDefinition: 'UNKNOWN' }).status,
    'PENDING',
  );
});
test('other relations require explicit coverage; malformed and historical dates stay unresolved', () => {
  assert.equal(
    evaluate(a, { ...c, legalRelationship: 'OTHER' }).status,
    'PENDING',
  );
  assert.equal(
    evaluate(a, {
      ...c,
      legalRelationship: 'OTHER',
      otherRelationshipCovered: 'YES',
    }).status,
    'CHARACTERIZED',
  );
  assert.equal(
    validTrafficAgentConditions({ ...c, assessmentDate: '2026-02-30' }),
    false,
  );
  assert.equal(
    evaluate(a, { ...c, assessmentDate: '2025-08-25' }).status,
    'PENDING',
  );
});
