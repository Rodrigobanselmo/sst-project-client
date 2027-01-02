import assert from 'node:assert/strict';
import { bindingMeasurementLabel, finalRevisionLabel, measurementLabel, officialRevisionLabel } from './heat-revision-labels';

assert.equal(measurementLabel(''), 'Medição sem data');
assert.equal(bindingMeasurementLabel('', undefined), 'Medição sem data · Rascunho · Sem revisão oficial');
assert.equal(bindingMeasurementLabel('2026-11-18', 2), 'Medição de 18/11/2026 · Revisão oficial 2');
assert.equal(officialRevisionLabel(0), 'Sem revisão oficial');
assert.equal(finalRevisionLabel(undefined, 1), 'Primeira revisão oficial a criar');
assert.equal(finalRevisionLabel(undefined, 1, true), 'Sem revisão oficial');
assert.equal(finalRevisionLabel(1, undefined), 'Revisão oficial 1 mantida');
assert.equal(finalRevisionLabel(1, 2), 'Revisão oficial 1 → Revisão 2 a criar');
