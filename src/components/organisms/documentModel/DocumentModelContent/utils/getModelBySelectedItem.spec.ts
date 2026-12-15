import assert from 'node:assert/strict';
import { getModelSectionsBySelectedItem } from './getModelBySelectedItem';
const selected = { id: 'results', data: { element: true } } as any;
const document = {
  sections: [
    {
      data: [
        { id: 'a', type: 'SECTION' },
        { id: 'b', type: 'SECTION' },
      ],
      children: {
        a: [
          { id: 'previous', type: 'H1' },
          { id: 'results', type: 'H1' },
          { id: 'result-field', type: 'FRPS_METHOD_SCALES_TABLE' },
        ],
        b: [
          { id: 'next-heading', type: 'H1' },
          { id: 'next-paragraph', type: 'PARAGRAPH' },
        ],
      },
    },
  ],
} as any;
const sections = { SECTION: { isSection: true } } as any;
const selection = getModelSectionsBySelectedItem(document, sections, selected);
assert.deepEqual(
  selection?.map((item) => item.id),
  ['a'],
);
assert.deepEqual(
  selection?.[0].children?.map((item) => item.id),
  ['results', 'result-field'],
);
assert.deepEqual(
  document.sections[0].children.b.map((item) => item.id),
  ['next-heading', 'next-paragraph'],
);
const entireSection = getModelSectionsBySelectedItem(document, sections, {
  id: 'a',
  data: { section: true },
} as any);
assert.deepEqual(
  entireSection?.map((item) => item.id),
  ['a'],
);
console.log('Heading deletion preserves the neighboring section');
