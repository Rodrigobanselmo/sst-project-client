import { heatRevisionNotice } from 'core/utils/heat-revision-notice';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { heatProbabilityTip } from './HeatProbabilityTip';
import { emptyHeatAssessment } from 'core/utils/heat-assessment';
import {
  initialScenario,
  simulateHeat,
} from '@v2/pages/companies/ho-monitoring/heat-simulation';

for (const acclimatization of ['YES', 'NO'] as const) {
  const scenario = {
    ...initialScenario('NR9'),
    acclimatization,
    raw: acclimatization === 'YES' ? '27.3' : '24.1377',
  };
  const { result, current } = simulateHeat(scenario, {
    mode: 'NR9',
    revision: 0,
  })!;
  const json = {
    type: 'HEAT',
    heatAssessment: { ...emptyHeatAssessment(), acclimatization },
    heatResult: result,
    fieldOrigin: { pgr: current },
  };
  const q = {
    severity: 5,
    probability: 3,
    riskLevel: 4,
    allowed: [3],
    reason: '',
    origin: 'HIGHEST_COMPATIBLE',
  };
  const html = renderToStaticMarkup(heatProbabilityTip(json, q)!);
  const awaiting = { ...json, fieldOrigin: { ...json.fieldOrigin, id: 'sheet', revision: 1, pendingRevision: 2 } };
  assert.match(heatRevisionNotice(awaiting)!, /continua vigente/);
  assert.equal(renderToStaticMarkup(heatProbabilityTip(awaiting, q)!), html);
  assert.equal(heatRevisionNotice({ ...awaiting, fieldOrigin: { id: 'sheet', revision: 2 } }), undefined);
  assert.equal(heatRevisionNotice({ ...awaiting, fieldOrigin: { ...awaiting.fieldOrigin, pending: true } }), undefined);
  assert.match(html, /S5 → P3/);
  assert.match(html, /▸ Alto/);
  assert.equal(html.includes('Até o nível de ação'), acclimatization === 'YES');
  assert.equal(html.includes('Mais de 2 °C'), acclimatization === 'NO');
  assert.equal(
    heatProbabilityTip({ ...json, fieldOrigin: { pending: true } }, q),
    undefined,
  );
  assert.equal(heatProbabilityTip({ ...json, type: 'QUI' }, q), undefined);
}
