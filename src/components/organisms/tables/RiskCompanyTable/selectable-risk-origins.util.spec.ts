import assert from 'node:assert/strict';
import type { IGho } from 'core/interfaces/api/IGho';
import { selectableRiskOrigins } from './selectable-risk-origins.util';
const ghos = [
  {
    id: 'environment',
    type: 'ENVIRONMENT',
    description: 'Área externa(//)detalhes',
    workspaceIds: ['a'],
  },
  { id: 'other', type: 'ENVIRONMENT', workspaceIds: ['b'] },
  {
    id: 'inactive',
    type: 'ENVIRONMENT',
    status: 'INACTIVE',
    workspaceIds: ['a'],
  },
  {
    id: 'equipment',
    type: 'EQUIPMENT',
    description: 'Máquina',
    workspaceIds: ['a'],
  },
  {
    id: 'activity',
    type: 'ACTIVITIES',
    description: 'Atividade',
    workspaceIds: ['a'],
  },
  {
    id: 'workstation',
    type: 'WORKSTATION',
    description: 'Posto',
    workspaceIds: [],
  },
  { id: 'gse', workspaceIds: ['a'] },
].map((g) => ({ name: g.id, status: 'ACTIVE', ...g })) as IGho[];
assert.deepEqual(
  selectableRiskOrigins(ghos, 'ENVIRONMENT', 'a', 'area').map((g) => [
    g.id,
    g.name,
  ]),
  [['environment', 'Área externa']],
);
assert.deepEqual(
  selectableRiskOrigins(ghos, 'WORKSTATION', 'a').map((g) => g.id),
  ['activity', 'equipment', 'workstation'],
);
assert.deepEqual(
  selectableRiskOrigins(ghos, 'GSE', 'a').map((g) => g.id),
  ['gse'],
);
assert.equal(selectableRiskOrigins(ghos, null, 'a').length, 0);
assert.equal(ghos[0].name, 'environment');
console.log(
  'Seleção de origens: tipos, estabelecimento, status, nomes, pesquisa e ordenação verificados.',
);
