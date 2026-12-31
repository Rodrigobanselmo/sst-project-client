import assert from 'node:assert/strict';
import { HEAT_ACTIVITIES } from 'core/utils/heat-tables';
import {
  filterActivities,
  guidedOptions,
  guide,
  uniqueReference,
  type Responses,
} from './heat-activity-guide';

const ids = new Set<string>();
function visit(r: Responses) {
  const { id, steps } = guide(r);
  const next = steps.find((s) => !r[s.key]);
  if (!next) {
    if (id) {
      ids.add(id);
      assert.deepEqual(uniqueReference(r), { id, pending: [] });
      assert.deepEqual(guidedOptions(r).values, r);
      assert.deepEqual(filterActivities(r), { ids: [id], differences: [] });
    }
    return;
  }
  assert.equal(id, undefined);
  const choices =
    next.items ??
    (next.key === 'speed'
      ? ['2', '3', '4', '5', '9', '12', '15']
      : ['10', '20', '30']);
  for (const value of choices) visit({ ...r, [next.key]: value });
}
visit({});
assert.deepEqual(ids, new Set(HEAT_ACTIVITIES.map((a) => a.id)));
const fixed = {
  mode: 'Fica no posto',
  posture: 'Em pé',
  effort: 'Moderado',
  limb: 'Dois braços',
  lift: 'Não',
};
assert.equal(guide(fixed).id, '67');
assert.equal(guide({ ...fixed, posture: 'Sentado' }).id, '53');
assert.equal(guide({ ...fixed, posture: 'Não sei' }).id, undefined);
const ramp = {
  mode: 'Caminha',
  path: 'Subida',
  speed: '2.5',
  angle: '15°',
  carry: 'Sim',
  weight: '20',
};
assert.equal(guide(ramp).id, undefined);
assert.equal(guide({ ...ramp, speed: '4' }).id, '92');
assert.equal(
  guide({ ...ramp, speed: '4', carry: 'Só em parte' }).id,
  undefined,
);
console.log(ids.size, 'atividades verificadas');
const down = { ...ramp, path: 'Descida', weight: '32' };
assert.equal(filterActivities({ mode: 'Caminha' })?.ids.length, 14);
assert.deepEqual(filterActivities({ mode: 'Caminha', path: 'Descida' })?.ids, [
  '95',
  '96',
  '97',
]);
assert.deepEqual(filterActivities(down)?.ids, ['96']);
assert.equal(filterActivities(down)?.differences.length, 2);
assert.equal(guide(down).id, undefined);
assert.equal(filterActivities({}), null);
const guidedDown = guidedOptions(down);
assert.deepEqual(guidedDown.allowed.speed, ['5']);
assert.deepEqual(guidedDown.allowed.carry, ['Não']);
assert.deepEqual(guidedDown.values, {
  mode: 'Caminha',
  path: 'Descida',
  angle: '15°',
});
assert.equal(guidedDown.hasExceptions, true);
assert.equal(guide(guidedDown.values).id, undefined);
assert.deepEqual(guidedOptions({ ...ramp, speed: '4' }).allowed.weight, ['20']);
assert.deepEqual(guidedOptions({ ...ramp, speed: '3' }).allowed.carry, ['Não']);
assert.deepEqual(
  guidedOptions({ ...ramp, path: 'Plano', speed: '4' }).allowed.weight,
  ['10', '30'],
);
assert.deepEqual(guidedOptions(fixed).allowed.lift, ['Não']);
const flat = { mode: 'Caminha', path: 'Plano', carry: 'Sim', weight: '10' };
assert.deepEqual(uniqueReference(flat), {
  id: '80',
  pending: ['Velocidade média · 4 km/h'],
});
assert.equal(uniqueReference({ ...flat, speed: 'Não sei' }), undefined);
assert.equal(uniqueReference({ ...flat, speed: '3' }), undefined);
assert.equal(uniqueReference({ ...flat, weight: '' }), undefined);
assert.equal(uniqueReference(down), undefined);
assert.deepEqual(uniqueReference(guidedDown.values), {
  id: '96',
  pending: ['Velocidade média · 5 km/h', 'Transporte de carga · Não'],
});
