import assert from 'node:assert/strict';
import { resolveRiskResultPrivacy } from './resolveRiskResultPrivacy';
import type { Result } from '@v2/services/forms/form-questions-answers/browse-form-questions-answers-risks/service/browse-form-questions-answers-risks.service';
const data = {
  hierarchyGroups: [
    { id: 'g', name: 'Original group', hierarchyIds: ['a', 'b'] },
  ],
  groupedEntityRiskMap: { g: { risk: { probability: 2, values: [2] } } },
  aiEligibilityByEntity: {
    a: { risk: { eligible: false, minParticipants: 3 } },
  },
  privacyByGroup: { g: { risk: { eligible: true, minParticipants: 3 } } },
} as unknown as Result;
assert.equal(resolveRiskResultPrivacy(data, 'a', 'risk')?.eligible, true);
assert.equal(data.aiEligibilityByEntity?.a.risk.eligible, false);
data.privacyByGroup!.g.risk.eligible = false;
assert.equal(resolveRiskResultPrivacy(data, 'a', 'risk')?.eligible, false);
delete data.privacyByGroup;
assert.equal(resolveRiskResultPrivacy(data, 'a', 'risk')?.eligible, false);
data.groupedEntityRiskMap = {};
assert.equal(resolveRiskResultPrivacy(data, 'a', 'risk')?.eligible, false);
console.log(
  'PASS risk privacy: full group decision, protected individual unchanged, missing group decision protected',
);
