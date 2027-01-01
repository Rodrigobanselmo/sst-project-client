import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { emptyHeatAssessment, calculateHeat } from 'core/utils/heat-assessment';
import { HeatCalculation } from './HeatCalculation';
const a = emptyHeatAssessment();
function render() {
  const before = JSON.stringify(a);
  const html = renderToStaticMarkup(
    React.createElement(HeatCalculation, { a, result: calculateHeat(a) }),
  );
  assert.equal(JSON.stringify(a), before);
  return html.replace(/<style[^>]*>.*?<\/style>/gs, '').replace(/<[^>]*>/g, '');
}
assert.match(render(), /Pendente/);
a.clothing = 'DOUBLE';
const s = a.situations[0];
a.situations = [
  {
    ...s,
    declared: true,
    minutes: '20',
    activityId: '60',
    readings: ['33,1', '33,2', '33,3', '33,2', '33,2'],
  },
  {
    ...s,
    id: 'b',
    declared: true,
    minutes: '40',
    activityId: '46',
    readings: ['23,4', '23,5', '23,6', '23,5', '23,5'],
  },
];
const out = render();
for (const part of [
  '÷ 5 = 33,2 °C',
  '÷ 5 = 23,5 °C',
  '33,2 × 20 + 23,5 × 40',
  '153 × 20 + 126 × 40',
  '135 W',
  '26,7333 + 3 = 29,7333 °C',
])
  assert.ok(out.includes(part), out);
a.situations[0].declared = false;
assert.ok(!render().includes('29,7333'));
a.situations[0].declared = true;
a.clothing = 'SHORT';
assert.ok(render().includes('26,7333 − 1 = 25,7333'));
