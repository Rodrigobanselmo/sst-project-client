import assert from 'node:assert/strict';
import registry from './hosted-legal-sources.registry.json';
import checks from '../../../scripts/hosted-legal-sources/verification-plan.json';
import {
  hostedLegalCitations,
  hostedCitationLabel,
  type HostedCitationContext,
} from './hosted-legal-sources';
assert.equal(checks.length, 4358);
for (const check of checks) {
  const result = hostedLegalCitations(
    check.origin,
    check.context as HostedCitationContext,
  );
  assert.deepEqual(result, check.expected);
  assert(
    result.every(
      (r) => r.url.startsWith('/biblioteca/') && r.url.includes('#'),
    ),
  );
}
const toluene = checks.filter(
  (c) =>
    c.context.riskId === '03c4eece-475a-41bd-a80b-5b4cb5c86ba3' &&
    c.context.scope === 'nr15',
);
assert(
  toluene
    .flatMap((c) => c.expected)
    .some((x) => x.url.endsWith('nr15-anexo-11-oficial.pdf#page=5')),
);
const negative = checks.filter(
  (c) => c.context.riskId === '04e4da6f-3a5a-4c14-83ff-e57e7c8ae6b5',
);
assert(
  negative
    .filter((c) => c.context.scope === 'nr15')
    .flatMap((c) => c.expected)
    .every((x) => x.url.includes('#page=')),
);
assert(
  negative
    .flatMap((c) => c.expected)
    .some((x) => x.url.includes('decreto-3048') && x.url.endsWith('#page=245')),
);
const fullNr15 = registry.documents.nr15.origin;
assert(
  hostedLegalCitations(fullNr15, {
    riskId: '03c4eece-475a-41bd-a80b-5b4cb5c86ba3',
    scope: 'nr15',
    context: 'NR-15 · Anexo 14',
  })[0].url.endsWith('#page=110'),
);
const manual = hostedLegalCitations(
  '/biblioteca/manual-aposentadoria-especial-inss-2018.pdf#page=109',
)[0];
assert(manual.url.endsWith('#page=109'));
assert(manual.label.includes('109'));
const in128 = hostedLegalCitations('https://portalin.inss.gov.br/in/540', {
  context: 'arts. 297 e art. 298',
});
assert.deepEqual(
  in128.map((x) => x.url.split('#')[1]),
  ['art-297', 'art-298'],
);
assert(
  hostedLegalCitations(
    'https://www.planalto.gov.br/ccivil_03/decreto/d3048.htm',
    { context: 'art. 68' },
  )[0].url.endsWith('#page=51'),
);
const es = registry.documents.esocial.origin;
assert(
  hostedLegalCitations(es, { code: '02.01.001' })[0].url.endsWith(
    '#codigo-02-01-001',
  ),
);
assert(hostedLegalCitations(es, { code: '99.99.999' })[0].url.endsWith('#24'));
assert(
  !JSON.stringify(registry).includes('03c4eece-475a-41bd-a80b-5b4cb5c86ba3'),
);
console.log(
  'PASS: 4358 mapped citations, negative scopes, stale-reference fallback, pages/articles/codes and no raw risk IDs in public registry.',
);

assert.equal(
  hostedCitationLabel({
    url: '/biblioteca/decreto.pdf#page=246',
    label: 'Decreto · Anexo IV',
  }),
  'Decreto · Anexo IV · p. 246',
);
assert.equal(
  hostedCitationLabel({
    url: '/biblioteca/nr15.pdf#page=5',
    label: 'NR-15 · Anexo 11 · Anexo 11 · p. 5',
  }),
  'NR-15 · Anexo 11 · p. 5',
);

for (const prefix of ['', 'https://www.simplesst.com.br']) {
  const citation = hostedLegalCitations(
    prefix + '/biblioteca/nr15-texto-oficial-2025.pdf#page=103',
  )[0];
  assert.equal(
    citation.url,
    '/biblioteca/nr15-texto-oficial-2025.pdf#page=103',
  );
  assert.match(citation.label, /NR-15/);
  assert.match(citation.label, /p\. 103/);
}
