import assert from 'node:assert/strict';
import {
  mergePhysicochemicalProperties,
  parsePhysicochemicalProperties,
  PHYSICOCHEMICAL_FIELDS,
} from './physicochemical-properties';
const value = {
  version: 1 as const,
  fields: {
    molecularWeight: { value: '168,1' },
    meltingPoint: { value: '172,78 °C' },
    solubility: { value: 'Insolúvel' },
  },
};
assert.ok(parsePhysicochemicalProperties(value));
assert.equal(Object.keys(PHYSICOCHEMICAL_FIELDS).length, 14);
const json = {
  limitSpecifications: { version: 1, fields: {} },
  nioshPocketGuide: { source: 'NIOSH_POCKET_GUIDE' },
};
const merged = mergePhysicochemicalProperties(json, value);
assert.deepEqual(merged.physicochemicalProperties, value);
assert.deepEqual(merged.limitSpecifications, json.limitSpecifications);
assert.deepEqual(merged.nioshPocketGuide, json.nioshPocketGuide);
assert.deepEqual(mergePhysicochemicalProperties(json, undefined), json);
assert.equal(
  parsePhysicochemicalProperties({
    version: 1,
    fields: { other: { value: '5' } },
  }),
  undefined,
);
assert.equal(
  parsePhysicochemicalProperties({
    version: 1,
    fields: { solubility: { value: 5 } },
  }),
  undefined,
);
assert.throws(() =>
  mergePhysicochemicalProperties(json, { version: 2, fields: {} }),
);
console.log(
  'Physicochemical fields: fourteen keys, descriptive values, JSON merge and invalid-data rejection passed',
);
