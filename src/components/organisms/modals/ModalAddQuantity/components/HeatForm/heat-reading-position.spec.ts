import assert from 'node:assert/strict';
import {
  heatImpactLinks,
  rememberHeatView,
  restoreHeatView,
} from './heat-reading-position';

const ids = (...fields: string[]) =>
  heatImpactLinks(fields.map((field) => 'heatAssessment.' + field)).map(
    (link) => link.id,
  );
assert.deepEqual(ids('clothing', 'hood'), [
  'calculation',
  'nr15',
  'nr9',
  'nho06',
  'comparison',
]);
assert.deepEqual(ids('acclimatization'), ['nr9', 'nho06', 'comparison']);
assert.deepEqual(ids('instrument', 'calibration'), ['equipment']);
assert.deepEqual(ids('reviewed'), []);
assert.deepEqual(ids('routine'), ['nr15', 'nho06', 'comparison']);
assert.deepEqual(ids('situations.0.sensors.0.tbn'), [
  'procedure',
  'calculation',
  'nr15',
  'nr9',
  'nho06',
  'comparison',
]);
assert.deepEqual(
  heatImpactLinks(['measuredOn']).map((x) => x.id),
  ['equipment', 'binding'],
);
const nodes = [true, false, true].map((open) => ({
  open,
  querySelector: () => ({ textContent: 'Cálculo' }),
}));
const root = {
  scrollTop: 420,
  querySelectorAll: () => nodes,
} as unknown as HTMLElement;
const saved = rememberHeatView(root);
root.scrollTop = 0;
nodes.forEach((node) => (node.open = false));
restoreHeatView(root, {
  ...saved,
  step: 2,
  section: 'calculation',
  detail: '',
  expanded: true,
  label: '3.1',
});
assert.equal(root.scrollTop, 420);
assert.deepEqual(
  nodes.map((n) => n.open),
  [true, false, true],
);
