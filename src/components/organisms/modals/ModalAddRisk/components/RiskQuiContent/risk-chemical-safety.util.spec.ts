import assert from 'node:assert/strict';
import { getRiskChemicalSafety } from './risk-chemical-safety.util';
const entry = {
  sourceField: 'First Aid',
  sourceUrl: 'https://www.cdc.gov/niosh/npg/npgd0004.html',
  sourceSha256: 'PAGE',
  name: 'Acetone',
  originalText: 'Eye:Irrigate immediately',
  translatedText: 'Olhos: Irrigar imediatamente',
  links: [
    'https://www.cdc.gov/niosh/npg/firstaid.html',
    'https://evil.example/',
  ],
};
const translation = {
  version: 1,
  cas: '67-64-1',
  locale: 'pt-BR',
  sourceSnapshotSha256: 'PAGE',
  sections: { firstAid: [entry] },
};
const json = {
  nioshChemicalSafetyTranslation: translation,
  nioshPocketGuide: {
    sha256: 'PAGE',
    sourceUrl: entry.sourceUrl,
    fields: { 'First Aid': { text: entry.originalText } },
  },
};
assert.equal(getRiskChemicalSafety(json, '67-64-1', 'firstAid').length, 1);
assert.deepEqual(getRiskChemicalSafety(json, '67-64-1', 'firstAid')[0].links, [
  'https://www.cdc.gov/niosh/npg/firstaid.html',
]);
assert.equal(getRiskChemicalSafety(json, '10294-34-5', 'firstAid').length, 0);
assert.equal(
  getRiskChemicalSafety(
    {
      ...json,
      nioshPocketGuide: { ...json.nioshPocketGuide, sha256: 'CHANGED' },
    },
    '67-64-1',
    'firstAid',
  ).length,
  0,
);
assert.equal(
  getRiskChemicalSafety(
    {
      ...json,
      nioshPocketGuide: {
        ...json.nioshPocketGuide,
        fields: { 'First Aid': { text: 'CHANGED' } },
      },
    },
    '67-64-1',
    'firstAid',
  ).length,
  0,
);
assert.equal(
  getRiskChemicalSafety(
    { nioshChemicalSafetyTranslation: translation },
    '67-64-1',
    'firstAid',
  ).length,
  1,
);
assert.equal(
  getRiskChemicalSafety(
    {
      nioshChemicalSafetyTranslation: {
        ...translation,
        sections: {
          firstAid: [{ ...entry, sourceUrl: 'javascript:alert(1)' }],
        },
      },
    },
    '67-64-1',
    'firstAid',
  ).length,
  0,
);
assert.equal(
  getRiskChemicalSafety(
    {
      nioshChemicalSafetyTranslation: {
        ...translation,
        sections: { firstAid: [{ ...entry, translatedText: '' }] },
      },
    },
    '67-64-1',
    'firstAid',
  ).length,
  0,
);
console.log(
  'Chemical safety reference: CAS/hash/original checks and safe links passed',
);
