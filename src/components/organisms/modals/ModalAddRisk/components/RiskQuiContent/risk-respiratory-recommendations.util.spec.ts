import assert from 'node:assert/strict';
import { getRiskRespiratoryRecommendations } from './risk-respiratory-recommendations.util';

const page = {
  name: 'Example',
  sourceUrl: 'https://www.cdc.gov/niosh/npg/npgd0233.html',
  sha256: 'SOURCE',
  fields: {
    'Respirator Recommendations': {
      text: 'Up to 5 mg/m3:\n(APF = 5) Any quarter-mask respirator.',
    },
  },
};
const entry = {
  sourceUrl: page.sourceUrl,
  sourceSha256: page.sha256,
  originalText: page.fields['Respirator Recommendations'].text,
  translatedText:
    'Até 5 mg/m3:\n(APF = 5) Qualquer respirador de um quarto facial.',
};
const json = {
  nioshPocketGuide: page,
  nioshRespiratoryTranslation: {
    version: 1,
    locale: 'pt-BR',
    sourceSnapshotSha256: 'SOURCE',
    entries: [entry],
  },
};
const [result] = getRiskRespiratoryRecommendations(json);
assert.equal(result.text, entry.translatedText);
assert.equal(result.originalText, entry.originalText);
assert.equal(result.translated, true);
const changedSource = getRiskRespiratoryRecommendations({
  ...json,
  nioshPocketGuide: { ...page, sha256: 'CHANGED' },
});
assert.equal(changedSource[0].translated, false);
const changedText = getRiskRespiratoryRecommendations({
  ...json,
  nioshPocketGuide: {
    ...page,
    fields: { 'Respirator Recommendations': { text: 'Changed source text' } },
  },
});
assert.equal(changedText[0].text, 'Changed source text');
assert.equal(changedText[0].translated, false);
const variants = getRiskRespiratoryRecommendations({
  ...json,
  nioshPocketGuide: {
    sha256: 'SOURCE',
    variants: [
      page,
      {
        ...page,
        sourceUrl: 'https://www.cdc.gov/niosh/npg/npgd0001.html',
        sha256: 'OTHER',
      },
    ],
  },
});
assert.equal(variants.length, 2);
assert.equal(variants[0].translated, true);
assert.equal(variants[1].translated, false);
for (const invalid of [
  null,
  {},
  { nioshPocketGuide: { variants: [null, [], 'bad'] } },
]) {
  assert.deepEqual(getRiskRespiratoryRecommendations(invalid), []);
}
assert.equal(
  getRiskRespiratoryRecommendations({
    nioshPocketGuide: { ...page, sourceUrl: 'javascript:alert(1)' },
  })[0].url,
  '',
);
console.log(
  'Respiratory translations: display, original, stale-source and variant checks passed',
);
