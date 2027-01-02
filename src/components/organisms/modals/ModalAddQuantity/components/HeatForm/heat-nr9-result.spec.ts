import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { emptyHeatAssessment, calculateHeat } from 'core/utils/heat-assessment';
import { HeatNr9Result } from './HeatNr9Result';
const a = emptyHeatAssessment();
function render() {
  const before = JSON.stringify(a);
  const html = renderToStaticMarkup(
    React.createElement(HeatNr9Result, { a, result: calculateHeat(a) }),
  );
  assert.equal(JSON.stringify(a), before);
  return html.replace(/<style[^>]*>.*?<\/style>/gs, '').replace(/<[^>]*>/g, '');
}
assert.match(render(), /Avaliação preventiva pendente/);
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
a.acclimatization = 'NO';
assert.match(render(), /0,1623 °C abaixo do limite/);
assert.match(render(), /334 W, corresponde a 24,3 °C/);
assert.doesNotMatch(render(), /Nível de ação24/);
s.readings = Array(5).fill('24,3');
assert.match(render(), /igualou, sem ultrapassar/);
s.readings = Array(5).fill('25');
assert.match(render(), /Reduzir a exposição/);
assert.doesNotMatch(render(), /Adaptar o posto/);
a.acclimatization = 'YES';
assert.match(render(), /Adotar medidas preventivas/);
s.readings = Array(5).fill('27,6');
assert.match(render(), /igualou, sem ultrapassar/);
s.readings = Array(5).fill('28');
assert.match(render(), /Adaptar o posto/);
a.acclimatization = 'UNKNOWN';
assert.match(render(), /Verificar a condição/);
a.acclimatization = 'YES';
a.clothing = 'SHORT';
assert.match(render(), /não tem incremento/);
a.clothing = 'UNIFORM';
a.calibration = '';
assert.match(render(), /Avaliação preventiva pendente/);

Object.assign(a, {
  calibration: 'B',
  acclimatization: 'NO',
  stabilized: false,
  representative: false,
  reviewed: false,
});
s.readings = Array(5).fill('28,47');
const preview = render();
assert.match(
  preview,
  /4,17 °C acima do limite de exposição · Comparação preliminar/,
);
assert.match(preview, /Pendências técnicas/);
assert.match(preview, /27,6 °C/);
const graph = () =>
  renderToStaticMarkup(
    React.createElement(HeatNr9Result, {
      a,
      result: calculateHeat(a),
      route: 3,
    }),
  );
assert.match(graph(), /role="img"/);
assert.doesNotMatch(graph(), /Pendências técnicas/);
a.acclimatization = 'YES';
assert.match(graph(), /Nível de ação \(tracejado\)/);
a.acclimatization = 'UNKNOWN';
assert.doesNotMatch(graph(), /role="img"/);
