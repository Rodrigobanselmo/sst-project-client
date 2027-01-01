import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { emptyHeatAssessment, calculateHeat } from 'core/utils/heat-assessment';
import { HeatNhoResult } from './HeatNhoResult';
const a = emptyHeatAssessment();
function render() {
  const before = JSON.stringify(a);
  const html = renderToStaticMarkup(
    React.createElement(HeatNhoResult, { a, result: calculateHeat(a) }),
  );
  assert.equal(JSON.stringify(a), before);
  return html.replace(/<style[^>]*>.*?<\/style>/gs, '').replace(/<[^>]*>/g, '');
}
assert.match(render(), /Avaliação incompleta/);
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
assert.match(render(), /0,1623 °C abaixo/);
assert.match(render(), /338 W/);
assert.match(render(), /36 °C/);
assert.doesNotMatch(render(), /Verificar alternância/);
a.acclimatization = 'YES';
s.readings = Array(5).fill('25');
assert.match(render(), /Nível de ação ultrapassado/);
s.readings = Array(5).fill('27');
assert.match(render(), /Exposição na região de incerteza/);
a.routine = 'NON_ROUTINE';
assert.match(render(), /Limite de exposição ultrapassado/);
a.routine = 'DAILY';
s.activityId = '45';
s.readings = Array(5).fill('38');
assert.match(render(), /Teto atingido, sem ultrapassagem/);
s.activityId = '83';
assert.match(render(), /fora da Tabela 3/);
s.activityId = '80';
s.minutes = '20';
s.readings = Array(5).fill('37');
a.situations.push({
  ...s,
  id: 'b',
  time: '10:20',
  minutes: '40',
  activityId: '45',
  readings: Array(5).fill('17'),
});
assert.match(render(), /Verificar alternância térmica/);
assert.match(render(), /Valor teto ultrapassado/);
assert.match(render(), /abaixo do limite da média/);
assert.doesNotMatch(render(), /Condição aceitável/);
a.situations = [s];
Object.assign(s, {
  minutes: '60',
  mode: 'VARIABLE',
  endTime: '10:59',
  solar: 'NO',
  variableConfirmed: true,
  interval: 1,
  samples: Array.from({ length: 60 }, (_, i) => ({
    tbn: i ? '23' : '31',
    tg: i ? '23' : '31',
    tbs: '',
  })),
});
assert.match(render(), /Máximo pontual ajustado · 31 °C/);
assert.match(render(), /estudo detalhado/);
