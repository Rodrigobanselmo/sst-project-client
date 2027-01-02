import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { calculateHeat, emptyHeatAssessment } from 'core/utils/heat-assessment';
import { heatComparison, ltcatComparison } from './heat-comparison';
import { HeatCriteriaPanel } from './HeatCriteriaPanel';
const a = emptyHeatAssessment(true, 'DIRECT');
Object.assign(a, {
  clothing: 'UNIFORM',
  routine: 'DAILY',
  acclimatization: 'NO',
  environment: 'CLOSED',
  representative: true,
  stabilized: true,
  instrument: 'test',
  calibration: 'test',
});
Object.assign(a.situations[0], {
  time: '08:00',
  endTime: '08:59',
  task: 'test',
  location: 'test',
  minutes: '60',
  activityId: '80',
  directValue: '28.47',
  declared: true,
});
function render(route = 0) {
  const r = calculateHeat(a);
  const { criteria, ...summary } = heatComparison(r);
  const before = JSON.stringify({ a, r, summary });
  const html = renderToStaticMarkup(
    React.createElement(HeatCriteriaPanel, {
      a,
      r,
      route,
      ...summary,
      columns: [...criteria, ltcatComparison(r)],
      applied: [],
      scheduled: [],
      viewing: false,
      application: null,
      alerts: null,
    }),
  );
  assert.equal(JSON.stringify({ a, r, summary }), before);
  return html;
}
assert.match(render(), /Maior ultrapassagem · NR-9 e NHO 06 · 4,17 °C acima/);
assert.match(
  render(4),
  /Menor limite de exposição · <strong>NR-9 e NHO 06 · 24,3 °C/,
);
assert.doesNotMatch(render(3), /hachurada/);
a.acclimatization = 'YES';
assert.match(render(3), /hachurada/);
a.acclimatization = 'NO';
assert.equal(render(3).match(/role="img"/g)?.length, 4);
assert.match(render(6), /dispensa o preenchimento/);
a.measurementUncertainty = '0,3';
a.uncertaintySource = 'Memória técnica';
assert.match(render(6), /± 0,3 °C · Memória técnica/);
a.stabilized = false;
assert.match(render(3), /Prévia gráfica/);
assert.equal(render(3).match(/role="img"/g)?.length, 3);
assert.doesNotMatch(render(4), /Maior ultrapassagem|Menor limite de exposição/);
a.instrument = '';
assert.doesNotMatch(render(3), /role="img"/);
