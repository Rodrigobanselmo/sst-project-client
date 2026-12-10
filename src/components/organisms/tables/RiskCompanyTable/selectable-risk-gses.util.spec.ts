import assert from 'node:assert/strict';
import type { IGho } from 'core/interfaces/api/IGho';
import { selectableRiskGses } from './selectable-risk-gses.util';

const ghos = [
  {
    id: 'new-risk-no-link',
    name: 'Manutenção elétrica',
    status: 'ACTIVE',
    workspaceIds: ['a', 'b'],
  },
  {
    id: 'other-workspace',
    name: 'Matriz',
    status: 'ACTIVE',
    workspaceIds: ['c'],
  },
  { id: 'shared', name: 'Compartilhado', status: 'ACTIVE', workspaceIds: [] },
  { id: 'inactive', name: 'Inativo', status: 'INACTIVE', workspaceIds: ['a'] },
  {
    id: 'environment',
    name: 'Ambiente',
    status: 'ACTIVE',
    type: 'ENVIRONMENT',
    workspaceIds: ['a'],
  },
] as IGho[];
assert.deepEqual(
  selectableRiskGses(ghos, '').map((g) => g.id),
  ['new-risk-no-link', 'other-workspace', 'shared'],
);
assert.deepEqual(
  selectableRiskGses(ghos, 'b').map((g) => g.id),
  ['new-risk-no-link', 'shared'],
);
assert.deepEqual(
  selectableRiskGses(ghos, 'b', 'ELETRICA').map((g) => g.id),
  ['new-risk-no-link'],
);
assert.equal(selectableRiskGses(ghos, 'c', 'elétrica').length, 0);
console.log(
  'Seleção de GSEs: catálogo sem vínculo, estabelecimento, status, tipo e pesquisa verificados.',
);
