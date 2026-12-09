import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resultPrivacyDecision } from './result-privacy-policy';
test('protected risk uses population while questions keep distinct-answer safeguards', () => {
  for (const employees of [2, 8])
    assert.equal(
      resultPrivacyDecision({
        kind: 'risk',
        identityProtected: true,
        employees,
        respondents: 1,
        riskMinimum: 3,
      }).protected,
      false,
    );
  for (const employees of [0, 1, undefined, NaN])
    assert.equal(
      resultPrivacyDecision({
        kind: 'risk',
        identityProtected: true,
        employees,
        respondents: 1,
      }).protected,
      true,
    );
  assert.equal(
    resultPrivacyDecision({
      kind: 'risk',
      identityProtected: true,
      employees: 2,
      respondents: 0,
    }).protected,
    true,
  );
  assert.equal(
    resultPrivacyDecision({
      kind: 'risk',
      identityProtected: false,
      employees: 2,
      respondents: 1,
      riskMinimum: 3,
    }).protected,
    true,
  );
  assert.equal(
    resultPrivacyDecision({
      kind: 'question',
      identityProtected: true,
      employees: 2,
      respondents: 1,
    }).protected,
    true,
  );
  assert.equal(
    resultPrivacyDecision({
      kind: 'question',
      identityProtected: true,
      employees: 2,
      respondents: 2,
      unanimous: true,
    }).protected,
    true,
  );
});

test('minimum one releases singleton risks only, never questions or indicators', () => {
  for (const identityProtected of [true, false]) {
    for (const kind of ['risk', 'question', 'indicator'] as const) {
      assert.equal(
        resultPrivacyDecision({
          kind,
          identityProtected,
          employees: 1,
          respondents: 1,
          riskMinimum: 1,
        }).protected,
        kind !== 'risk',
      );
    }
    for (const riskMinimum of [2, 3])
      assert.equal(
        resultPrivacyDecision({
          kind: 'risk',
          identityProtected,
          employees: 1,
          respondents: 1,
          riskMinimum,
        }).protected,
        true,
      );
    assert.equal(
      resultPrivacyDecision({
        kind: 'risk',
        identityProtected,
        employees: 1,
        respondents: 0,
        riskMinimum: 1,
      }).protected,
      true,
    );
  }
  for (const employees of [0, undefined, NaN])
    assert.equal(
      resultPrivacyDecision({
        kind: 'risk',
        identityProtected: true,
        employees,
        respondents: 1,
        riskMinimum: 1,
      }).protected,
      true,
    );
});
