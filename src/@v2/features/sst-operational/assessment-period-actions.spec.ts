import assert from 'node:assert/strict';
import { assessmentPeriodActions } from './assessment-period-actions';
let cases = 0;
for (const companyEligible of [false, true]) {
  for (const riskLinked of [false, true]) {
    for (const hasHistory of [false, true]) {
      const result = assessmentPeriodActions({ companyEligible, riskLinked, hasHistory });
      assert.equal(result.showPeriod, companyEligible && riskLinked);
      assert.equal(result.showHistory, hasHistory);
      assert.equal(result.consultationOnly, !(companyEligible && riskLinked));
      assert.equal(result.historyLabel.includes('(consulta)'), !(companyEligible && riskLinked));
      cases++;
    }
  }
}
assert.deepEqual(assessmentPeriodActions(), { showPeriod: false, showHistory: true, consultationOnly: true, historyLabel: 'Histórico da avaliação (consulta)' });
console.log(`${cases + 1} assessment period visibility scenarios passed`);
