import assert from 'node:assert/strict';
import {
  parseLimitSpecifications,
  mergeLimitSpecifications,
  LIMIT_FIELDS,
} from './limit-specifications';
const value = {
  version: 1 as const,
  fields: {
    nioshRel: {
      fraction: 'UNSPECIFIED' as const,
      notes: '',
      values: [
        { value: '10', unit: 'mg/m3', fraction: 'TOTAL' as const, notes: '' },
        {
          value: '5',
          unit: 'mg/m3',
          fraction: 'RESPIRABLE' as const,
          notes: '',
        },
      ],
    },
  },
};
assert.ok(parseLimitSpecifications(value, true));
assert.equal(LIMIT_FIELDS.length, 13);
assert.ok(
  parseLimitSpecifications(
    {
      version: 1,
      fields: { twa: { fraction: 'INHALABLE_VAPOR', notes: '', values: [] } },
    },
    true,
  ),
);
const json = { ipvs: { unit: 'ppm' }, nioshPocketGuide: { sha256: 'SOURCE' } };
const merged = mergeLimitSpecifications(json, value);
assert.deepEqual(merged.ipvs, json.ipvs);
assert.deepEqual(merged.nioshPocketGuide, json.nioshPocketGuide);
assert.deepEqual(merged.limitSpecifications, value);
assert.deepEqual(mergeLimitSpecifications(json, undefined), json);
const partial = {
  ...value,
  fields: {
    nioshRel: {
      ...value.fields.nioshRel,
      values: [{ value: '1,', unit: 'mg/m3', fraction: 'TOTAL', notes: '' }],
    },
  },
};
assert.ok(parseLimitSpecifications(partial));
assert.equal(parseLimitSpecifications(partial, true), undefined);
assert.throws(() => mergeLimitSpecifications(json, partial));
assert.equal(
  parseLimitSpecifications({
    version: 1,
    fields: { wrong: { fraction: 'TOTAL', notes: '', values: [] } },
  }),
  undefined,
);
assert.equal(
  parseLimitSpecifications({
    version: 1,
    fields: { twa: { fraction: 'BAD', notes: '', values: [] } },
  }),
  undefined,
);
console.log(
  'Per-limit fractions: multiple values, complete/draft validation and JSON preservation passed',
);

assert.ok(
  parseLimitSpecifications(
    {
      version: 1,
      fields: { stel: { fraction: 'VAPOR', notes: '', values: [] } },
    },
    true,
  ),
);

const qualifiedRow = {
  value: '<0,1',
  unit: 'ppm',
  fraction: 'UNSPECIFIED',
  notes: 'Menor que 0,1 ppm, conforme a fonte.',
  sourceUrl: 'https://www.cdc.gov/niosh/npg/npgd0619.html',
  originalText: 'TWA <0.1 ppm',
};
const sourceSpec = (row: object) => ({
  version: 1,
  fields: { nioshRel: { fraction: 'UNSPECIFIED', notes: '', values: [row] } },
});
assert.ok(parseLimitSpecifications(sourceSpec(qualifiedRow), true));
for (const invalid of [
  { ...qualifiedRow, sourceUrl: undefined },
  { ...qualifiedRow, notes: '' },
  { ...qualifiedRow, originalText: '' },
  { ...qualifiedRow, value: '0,' },
])
  assert.equal(parseLimitSpecifications(sourceSpec(invalid), true), undefined);
console.log(
  'Source-qualified limits: inequalities and original conditions preserved; incomplete references rejected',
);
