import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { emptyHeatAssessment, calculateHeat } from 'core/utils/heat-assessment';
import { HeatNr15Result } from './HeatNr15Result';
const a = emptyHeatAssessment();
function render() {
  const before = JSON.stringify(a);
  const html = renderToStaticMarkup(
    React.createElement(HeatNr15Result, { a, result: calculateHeat(a) }),
  );
  assert.equal(JSON.stringify(a), before);
  return html.replace(/<style[^>]*>.*?<\/style>/gs, '').replace(/<[^>]*>/g, '');
}
assert.match(render(), /inconclusiva/);
Object.assign(a, {
  environment: 'CLOSED',
  artificialSource: 'YES',
  routine: 'DAILY',
  clothing: 'UNIFORM',
  acclimatization: 'YES',
  representative: true,
  stabilized: true,
  instrument: 'A',
  calibration: 'B',
  reviewed: true,
});
const s = a.situations[0];
Object.assign(s, {
  time: '10:00',
  task: 'Teste',
  location: 'A',
  activityId: '80',
  minutes: '60',
  readings: Array(5).fill('24,1377'),
});
assert.match(render(), /3,4623 °C abaixo/);
assert.match(
  render(),
  /333 W está entre 332 W \(27,7 °C\) e 339 W \(27,6 °C\)/,
);
s.readings = Array(5).fill('27,6');
assert.match(render(), /igualou, sem ultrapassar/);
s.readings = Array(5).fill('28');
assert.match(render(), /grau médio \(20%\)/);
a.reviewed = false;
assert.match(render(), /pendente de avaliação/);
a.reviewed = true;
s.activityId = '45';
assert.match(render(), /corresponde diretamente/);
s.activityId = '83';
assert.match(render(), /sem extrapolação/);
s.activityId = '80';
a.instrument = '';
assert.match(render(), /inconclusiva/);
Object.assign(a, { environment: 'OPEN', artificialSource: 'NO' });
assert.match(render(), /fora do campo/);
a.routine = 'NON_ROUTINE';
assert.match(render(), /2.4.1/);
