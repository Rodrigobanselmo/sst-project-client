import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { emptyHeatAssessment, calculateHeat } from 'core/utils/heat-assessment';
import { historicalHeatRisk } from 'core/utils/heat-assessment';
import { heatEngineChanged } from 'core/utils/heat-engine-change';
import { resolveHeatPolicy, heatPolicyModes } from 'core/utils/heat-pgr-policy';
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
function section(route: number) {
  const result = calculateHeat(a);
  const before = JSON.stringify(result);
  const html = renderToStaticMarkup(
    React.createElement(HeatNhoResult, { a, result, route }),
  );
  assert.equal(JSON.stringify(result), before);
  return html;
}
s.readings = Array(5).fill('28,47');
a.stabilized = false;
a.representative = false;
assert.match(section(3), /4,17 °C acima do limite da média/);
assert.doesNotMatch(section(3), /faixa hachurada|Faixa da média avaliada|Conduta recomendada por faixa/);
assert.match(section(4), /7,53 °C abaixo do teto/);
assert.match(section(6), /Pendências técnicas/);
a.stabilized = true;
a.representative = true;
s.readings = Array(5).fill('24,1377');
assert.match(render(), /0,1623 °C abaixo/);
assert.match(render(), /338 W/);
assert.match(render(), /36 °C/);
assert.doesNotMatch(render(), /Verificar alternância/);
assert.match(render(), /limite da Tabela 1 é 24,3 °C/);
assert.doesNotMatch(render(), /O que muda entre as duas faixas/);
a.acclimatization = 'UNKNOWN';
assert.match(render(), /Confirme a aclimatização no item 2.3/);
a.acclimatization = 'YES';
assert.match(render(), /acima de 24,3 °C até 26,2 °C, inclusive/);
assert.match(render(), /O limite continua sendo 27,6 °C/);
for (const [value, band, level] of [
  ['26.19', 'ACTION_EXCEEDED', 2], ['26.20', 'ACTION_EXCEEDED', 2],
  ['26.21', 'UNCERTAINTY', 3], ['27.59', 'UNCERTAINTY', 4],
  ['27.60', 'UNCERTAINTY', 4], ['27.61', 'LIMIT_EXCEEDED', 5],
] as const) {
  s.readings = Array(5).fill(value);
  const r = calculateHeat(a);
  assert.equal(r.nho06.band, band);
  const plot = section(3);
  const selected = plot.match(/<li[^>]*aria-current="true"[^>]*>(.*?)<\/li>/gs) ?? [];
  assert.equal(selected.length, 1);
  assert(selected[0].includes(band === 'UNCERTAINTY' ? 'Região de incerteza' :
    band === 'ACTION_EXCEEDED' ? 'Nível de ação ultrapassado' : 'Limite de exposição ultrapassado'));
  assert(plot.includes('fundacentro-nho-06-2025.pdf#page=40'));
  for (const mode of heatPolicyModes)
    assert.equal(resolveHeatPolicy(a, { mode, revision: 1 }, r).risk.level, level);
  const old = { ...r, version: 'HEAT/4-NR9-NR15-2017-NHO06-2025' };
  assert.equal(historicalHeatRisk(a, old).level, value === '26.20' ? 3 : level);
  assert.equal(heatEngineChanged({ heatAssessment: a, heatResult: old }), value === '26.20');
  if (value === '26.20') {
    assert.match(render(), /acima de 26,2 °C até 27,6 °C, inclusive/);
    assert.match(historicalHeatRisk(a, r).reason, /sem entrar/);
  }
}
s.readings = Array(5).fill('25');
assert.match(render(), /Nível de ação ultrapassado/);
s.readings = Array(5).fill('27');
assert.match(section(3), /faixa hachurada/);
assert.match(section(3), /Início da região de incerteza/);
assert.match(section(3), /Fim da região de incerteza/);
assert.doesNotMatch(section(4), /Fim da região de incerteza/);
assert.match(render(), /Exposição na região de incerteza/);
a.routine = 'NON_ROUTINE';
assert.match(render(), /Na exposição sem rotina diária/);
assert.doesNotMatch(render(), /O que muda entre as duas faixas/);
assert.match(render(), /Limite de exposição ultrapassado/);
a.routine = 'DAILY';
s.activityId = '45';
assert.match(render(), /acima de 32,3 °C até 33,7 °C, inclusive/);
assert.match(render(), /O limite continua sendo 33,7 °C/);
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
assert.equal(section(4).match(/role="img"/g)?.length, 2);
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
