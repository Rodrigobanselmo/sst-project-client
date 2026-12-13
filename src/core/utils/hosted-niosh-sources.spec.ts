import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import registry from './hosted-niosh-sources.registry.json';
import { hostedNioshSource } from './hosted-niosh-sources';
let count = 0;
for (const [file, sheet] of Object.entries(registry)) {
  const html = readFileSync(`public/biblioteca/niosh/${file}`, 'utf8');
  for (const [field, id] of Object.entries(sheet.fields)) {
    assert.equal(
      hostedNioshSource(`https://www.cdc.gov/niosh/npg/${file}`, field),
      `/biblioteca/niosh/${file}#${id}`,
    );
    assert.ok(html.includes(`id="${id}"`));
    count++;
  }
  assert.ok(!/<script\b|\son\w+\s*=|<iframe\b/i.test(html));
}
assert.equal(
  hostedNioshSource(
    'https://www.cdc.gov/niosh/npg/npgd0619.html',
    'Molecular Weight',
  ),
  '/biblioteca/niosh/npgd0619.html#molecular-weight',
);
assert.equal(
  hostedNioshSource(
    'https://www.cdc.gov/niosh/npg/npgd0619.html',
    'Flammability/combustibility',
  ),
  '/biblioteca/niosh/npgd0619.html#flammability-classification',
);
assert.equal(
  hostedNioshSource('https://www.cdc.gov.evil.test/niosh/npg/npgd0619.html'),
  'https://www.cdc.gov.evil.test/niosh/npg/npgd0619.html',
);
assert.equal(
  hostedNioshSource('https://www.cdc.gov/niosh/npg/pgintrod.html#mustread'),
  '/biblioteca/niosh/pgintrod.html#mustread',
);
assert.equal(
  hostedNioshSource('https://www.cdc.gov/niosh/docs/2005-110/'),
  '/biblioteca/niosh/2005-110.pdf#page=1',
);
console.log(
  `Verified ${Object.keys(registry).length} sheets and ${count} section citations.`,
);

// Empty original fields must still open the corresponding absence note.
for (const [file, field, anchor] of [
  ['npgd0369.html', 'Conversion', 'conversion'],
  ['npgd0382.html', 'DOT ID & Guide', 'dot-id-guide'],
  ['npgd0549.html', 'Formula', 'formula'],
  ['npgd0471.html', 'RTECS® No.', 'rtecs-no'],
]) {
  assert.equal(
    hostedNioshSource(`https://www.cdc.gov/niosh/npg/${file}`, field),
    `/biblioteca/niosh/${file}#${anchor}`,
  );
}
