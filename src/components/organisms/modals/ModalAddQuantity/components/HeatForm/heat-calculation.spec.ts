import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { emptyHeatAssessment, calculateHeat } from 'core/utils/heat-assessment';
import { HeatCalculation, calculationParts } from './HeatCalculation';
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

assert.deepEqual(calculationParts(a).slice(-2), [
  '3.1.3 Ponderação pelo tempo de permanência',
  '3.1.4 Ajuste por vestimenta',
]);
a.clothing = 'UNIFORM';
const sensor = { tbn: '26,1', tg: '34', tbs: '30' };
a.situations = [
  {
    ...s,
    mode: 'DETAILED',
    activityId: '80',
    minutes: '60',
    solar: 'NO',
    sensors: Array.from({ length: 5 }, () => sensor),
  },
];
const detailed = render();
assert.ok(detailed.includes('0,7 × 26,1 + 0,3 × 34'));
assert.ok(detailed.includes('28,47 °C'));
assert.ok(detailed.includes('10 kg, 4 km/h'));
assert.ok(detailed.includes('333 W'));
assert.ok(detailed.includes('60 ÷ 60 = 1'));
a.situations[0].solar = 'YES';
assert.ok(render().includes('0,7 × 26,1 + 0,2 × 34 + 0,1 × 30'));
assert.ok(render().includes('28,07 °C'));
a.situations = [
  { ...s, mode: 'DIRECT', directValue: '29', minutes: '60', declared: true },
];
assert.ok(render().includes('direto do medidor = 29 °C'));
assert.ok(!render().includes('0,7 × TBN'));
a.situations = [
  {
    ...s,
    mode: 'VARIABLE',
    solar: 'YES',
    interval: 1,
    minutes: '60',
    samples: Array.from({ length: 20 }, () => sensor),
    variableConfirmed: true,
  },
];
assert.ok(render().includes('20 medições'));
assert.ok(render().includes('÷ 20 = 28,07 °C'));
a.situations[0].variableConfirmed = false;
assert.ok(render().includes('IBUTG pendente'));
