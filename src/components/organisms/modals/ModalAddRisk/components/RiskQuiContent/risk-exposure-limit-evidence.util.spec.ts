import assert from 'node:assert/strict';
import {
  getExposureLimitEvidence,
  getExposureLimitHelper,
} from './risk-exposure-limit-evidence.util';
const originalText = 'NIOSH REL\nC 5 ppm [60-minute]\nOSHA PEL\nnone';
const page = {
  sha256: 'HASH',
  sourceUrl: 'https://www.cdc.gov/niosh/npg/npgd0233.html',
  fields: {
    'Exposure Limits': { text: originalText },
  },
};
const evidence = {
  version: 1,
  source: 'NIOSH_POCKET_GUIDE',
  sourceSnapshotSha256: 'HASH',
  reviewStatus: 'REVIEW_REQUIRED',
  entries: [{ originalText, sourceUrl: page.sourceUrl, sourceSha256: 'HASH' }],
  fields: {
    nioshRel: { action: 'REVIEW_REQUIRED', reason: 'UNIT_REVIEW_REQUIRED' },
    nioshCeiling: {
      action: 'FILL',
      appliedValue: '5',
      appliedUnit: 'ppm',
      provider: 'NIOSH',
      sourceText: 'C 5 ppm [60-minute]',
    },
    oshaPel: {
      action: 'SKIP_EXISTING',
      appliedValue: '5',
      appliedUnit: 'ppm',
      provider: 'OSHA',
      sourceText: 'Existing reference',
    },
  },
};
const parsed = getExposureLimitEvidence({
  nioshPocketGuide: page,
  nioshExposureLimits: evidence,
});
assert.ok(parsed?.reviewRequired);
assert.ok(
  getExposureLimitHelper(parsed, 'nioshCeiling', '5', 'ppm')?.includes(
    '[60-minute]',
  ),
);
assert.equal(
  getExposureLimitHelper(parsed, 'nioshCeiling', '6', 'ppm'),
  undefined,
);
assert.equal(
  getExposureLimitHelper(parsed, 'nioshCeiling', '5', 'mg/m3'),
  undefined,
);
assert.equal(getExposureLimitHelper(parsed, 'oshaPel', '5', 'ppm'), undefined);
assert.equal(
  getExposureLimitEvidence({
    nioshPocketGuide: { ...page, sha256: 'CHANGED' },
    nioshExposureLimits: evidence,
  }),
  undefined,
);
assert.equal(
  getExposureLimitEvidence({
    nioshPocketGuide: {
      ...page,
      fields: { 'Exposure Limits': { text: 'Changed text' } },
    },
    nioshExposureLimits: evidence,
  }),
  undefined,
);
for (const json of [
  null,
  {},
  { nioshExposureLimits: evidence },
  {
    nioshPocketGuide: page,
    nioshExposureLimits: { ...evidence, entries: [null] },
  },
])
  assert.equal(getExposureLimitEvidence(json), undefined);
console.log(
  'OEL evidence: original, conditions, current value/unit and stale-source guards passed',
);
