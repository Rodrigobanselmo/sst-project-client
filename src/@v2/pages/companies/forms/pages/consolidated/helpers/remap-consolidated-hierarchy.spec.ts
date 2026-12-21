import assert from 'node:assert/strict';
import { remapConsolidatedHierarchy } from './remap-consolidated-hierarchy';
import type { FormIndicatorHierarchy } from '@v2/models/form/form-indicator-hierarchy';

const hierarchy: FormIndicatorHierarchy = {
  mode: 'scales',
  blocks: [
    {
      groupId: 'source-group',
      name: 'Escala',
      dimensions: [
        { id: 'dimension', name: 'Dimensão', questionIds: ['source-question'] },
      ],
    },
  ],
};
const question = {
  id: 'source-question',
  required: true,
  order: 1,
  details: { text: 'Pergunta', type: 'RADIO' },
  options: [{ id: 'option', text: 'Sim', value: 1, order: 1 }],
};
const reference = [
  { id: 'source-group', name: 'Escala', order: 1, questions: [question] },
] as Parameters<typeof remapConsolidatedHierarchy>[1];
const results = [
  {
    id: 'canonical-group',
    name: 'Escala',
    order: 1,
    identifier: false,
    questions: [{ ...question, id: 'canonical-question', answers: [] }],
  },
] as Parameters<typeof remapConsolidatedHierarchy>[2];
const mapped = remapConsolidatedHierarchy(hierarchy, reference, results)!;
assert.equal(mapped.blocks[0].groupId, 'canonical-group');
assert.deepEqual(mapped.blocks[0].dimensions[0].questionIds, [
  'canonical-question',
]);
assert.equal(hierarchy.blocks[0].groupId, 'source-group');
assert.equal(
  remapConsolidatedHierarchy(hierarchy, [...reference, ...reference], results),
  undefined,
);
const changed = structuredClone(results);
changed[0].questions[0].options[0].value = 2;
assert.equal(
  remapConsolidatedHierarchy(hierarchy, reference, changed),
  undefined,
);
const missing = structuredClone(hierarchy);
missing.blocks[0].dimensions[0].questionIds = ['missing-question'];
assert.equal(
  remapConsolidatedHierarchy(missing, reference, results),
  undefined,
);
const dimensions: FormIndicatorHierarchy = {
  mode: 'dimensions',
  blocks: [
    {
      groupId: 'logical-scale',
      name: 'Escala',
      dimensions: [{ id: 'source-group', name: 'Dimensão' }],
    },
  ],
};
assert.equal(
  remapConsolidatedHierarchy(dimensions, reference, results)?.blocks[0]
    .dimensions[0].id,
  'canonical-group',
);
console.log(
  'Hierarchy remapping: valid structure, ambiguity, changed scores, missing IDs and dimension mode passed.',
);
