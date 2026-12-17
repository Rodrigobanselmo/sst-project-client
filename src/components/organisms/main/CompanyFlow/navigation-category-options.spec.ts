import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { getNavigationCategoryOptions } from './navigation-category-options';

const groups = [
  { id: 'general', label: 'Geral' },
  { id: 'companyManagement', label: 'Módulos da empresa' },
  { id: 'technicalRegistrations', label: 'Cadastros Técnicos' },
  {
    id: 'technical-risk',
    label: 'Fatores de Risco',
    parentId: 'technicalRegistrations',
  },
  { id: 'librariesAndCuration', label: 'Bibliotecas e Curadoria' },
  { id: 'administration', label: 'Administração' },
  { id: 'profile', label: 'Perfil' },
];
const items = [
  {
    id: 'home',
    label: 'Início',
    href: '/company/home',
    group: 'companyManagement',
  },
  {
    id: 'risk',
    label: 'Lista de fatores',
    href: '/company/risks',
    group: 'technical-risk',
  },
  { id: 'companies', label: 'Empresas', href: '/companies', group: 'general' },
  { id: 'profile', label: 'Perfil', href: '/profile', group: 'profile' },
];

test('root categories retain only permitted destinations and keep Geral last', () => {
  const result = getNavigationCategoryOptions(items, groups);
  assert.deepEqual(
    result.map((item) => item.id),
    ['companyManagement', 'technicalRegistrations', 'general'],
  );
  assert.equal(result[1].href, '/company/risks');
  assert.ok(!result.some((item) => item.id === 'profile'));
  assert.ok(!result.some((item) => item.id === 'administration'));
});

test('confirming the current category preserves the current record and page', () => {
  const result = getNavigationCategoryOptions(
    items,
    groups,
    'companyManagement',
  );
  assert.equal(typeof result[0].onClick, 'function');
  assert.equal(result[0].onClick?.(), undefined);
  assert.equal(result[1].onClick, undefined);
});

test('an inaccessible category is not fabricated from its label', () => {
  assert.deepEqual(getNavigationCategoryOptions([], groups), []);
});
