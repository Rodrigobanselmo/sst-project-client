import { strict as assert } from 'node:assert';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HeatApplicationSummary } from './HeatApplicationSummary';
import type { HeatSource } from './ho-heat-records';

const row = {
  id: 'link',
  coverageJobs: [{ id: 'job' }],
  json: {
    fieldOrigin: { id: 'sheet', revision: 2 },
    heatAssessment: { reviewed: true },
  },
} as unknown as HeatSource;
const props = {
  original: ['link'],
  selected: ['link'],
  rows: [row],
  sheetId: 'sheet',
  applications: 0,
  edits: 0,
  withdrawals: 0,
  loading: false,
  failed: false,
};
const render = (patch: Partial<typeof props> = {}) =>
  renderToStaticMarkup(
    React.createElement(HeatApplicationSummary, { ...props, ...patch }),
  );
assert.match(render(), /Resultado atualmente aplicado em 1 vínculo/);
assert.match(render(), /Nenhuma nova aplicação selecionada/);
assert.match(render(), /serão mantidos/);
for (const patch of [
  { applications: 1 },
  { edits: 1 },
  { withdrawals: 1 },
  { selected: [] },
  { rows: [] },
  { loading: true },
  { failed: true },
])
  assert.doesNotMatch(render(patch), /serão mantidos/);
const future = render({
  rows: [
    {
      ...row,
      json: {
        ...row.json,
        heatMeasurementTimeline: { effectiveFrom: '2999-01-01' },
      },
    },
  ],
});
assert.match(future, /aplicação programada/);
assert.doesNotMatch(future, /atualmente aplicado|serão mantidos/);
