import assert from 'node:assert/strict';
import {
  getNioshAdditionalInformation,
  nioshSupplementLink,
} from './niosh-additional-information.util';
const root = {
  version: 1,
  locale: 'pt-BR',
  cas: '107-02-8',
  sourceSnapshotSha256: 'PAGE',
  fields: {
    formula: {
      value: 'CH₂=CHCHO',
      entries: [
        {
          sourceUrl: 'https://www.cdc.gov/niosh/npg/npgd0011.html',
          sourceField: 'Formula',
          originalValue: 'CH₂=CHCHO',
        },
      ],
    },
  },
};
assert.ok(
  getNioshAdditionalInformation(
    { nioshAdditionalInformation: root },
    '107-02-8',
  ),
);
assert.equal(
  getNioshAdditionalInformation(
    { nioshAdditionalInformation: root },
    '13463-39-3',
  ),
  undefined,
);
assert.equal(
  getNioshAdditionalInformation(
    {
      nioshAdditionalInformation: root,
      nioshPocketGuide: { sha256: 'CHANGED' },
    },
    '107-02-8',
  ),
  undefined,
);
assert.equal(
  getNioshAdditionalInformation(
    {
      nioshAdditionalInformation: {
        ...root,
        fields: {
          formula: {
            value: 'X',
            entries: [
              {
                sourceUrl: 'javascript:alert(1)',
                sourceField: 'Formula',
                originalValue: 'X',
              },
            ],
          },
        },
      },
    },
    '107-02-8',
  ),
  undefined,
);
assert.equal(nioshSupplementLink('javascript:alert(1)'), undefined);
assert.equal(
  nioshSupplementLink('https://www.cdc.gov.evil.example/niosh/docs/2005-110/'),
  undefined,
);
assert.ok(
  nioshSupplementLink(
    'https://www.ilo.org/dyn/icsc/showcard.display?p_lang=en&p_card_id=0090&p_version=2',
  ),
);
console.log(
  'Additional NIOSH references: CAS/hash checks, chemical formula and trusted external links passed',
);
