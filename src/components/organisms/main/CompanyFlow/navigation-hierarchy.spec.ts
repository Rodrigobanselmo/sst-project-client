import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  alignCompanyBreadcrumbs,
  getNavigationAncestors,
  getNavigationLevels,
} from './navigation-hierarchy';

const groups = [
  { id: 'libraries', label: 'Bibliotecas e Curadoria' },
  { id: 'rules', label: 'Risco × Exame', parentId: 'libraries' },
  { id: 'system', label: 'Biblioteca do Sistema', parentId: 'rules' },
  { id: 'bases', label: 'Bases de curadoria', parentId: 'libraries' },
  { id: 'admin', label: 'Administração' },
  { id: 'certificates', label: 'Certificados eSocial', parentId: 'admin' },
  { id: 'technical', label: 'Cadastros Técnicos' },
  { id: 'methods', label: 'Métodos de HO', parentId: 'technical' },
];
const items = [
  {
    id: 'matrix',
    group: 'libraries',
    label: 'Matriz Padrão SimpleSST',
    href: '/matrix',
  },
  {
    id: 'system',
    group: 'rules',
    label: 'Biblioteca do Sistema',
    href: '/rules',
  },
  { id: 'list', group: 'system', label: 'Regras', href: '/rules' },
  {
    id: 'gaps',
    group: 'system',
    label: 'Cobertura / Gaps',
    href: '/rules/gaps',
  },
  { id: 't27', group: 'bases', label: 'Tabela 27 eSocial', href: '/t27' },
  {
    id: 'certificates',
    group: 'admin',
    label: 'Certificados eSocial',
    href: '/certificates',
  },
  {
    id: 'cert-list',
    group: 'certificates',
    label: 'Certificados',
    href: '/certificates/list',
  },
  {
    id: 'activity',
    group: 'certificates',
    label: 'Atividade',
    href: '/certificates/activity',
  },
  {
    id: 'chemical',
    group: 'methods',
    label: 'Químicos',
    href: '/dashboard/empresas/co/metodos-ho',
  },
];

test('Every permitted destination has the same complete path in cards and catalogue', () => {
  for (const item of items) {
    const levels = getNavigationLevels(item.id, items, groups);
    const ancestors = getNavigationAncestors(item.group, groups);
    assert.deepEqual(
      levels.map((level) => level.label),
      ancestors.map((group) => group.label),
    );
    for (let index = 0; index < levels.length; index++) {
      const level = levels[index];
      assert.equal(
        level.items.filter((child) => child.id === level.activeId).length,
        1,
      );
      assert.equal(level.activeId, ancestors[index + 1]?.id ?? item.id);
      assert.ok(
        level.items.every((child) =>
          items.some((permitted) => permitted.href === child.href),
        ),
      );
    }
  }
});
test('Non-clickable groups have a permitted destination and retain their own label', () => {
  const levels = getNavigationLevels('gaps', items, groups);
  assert.equal(
    levels[0].items.find((item) => item.id === 'rules')?.label,
    'Risco × Exame',
  );
  assert.equal(
    levels[0].items.find((item) => item.id === 'rules')?.href,
    '/rules',
  );
  assert.equal(
    levels[1].items.filter((item) => item.id === 'system').length,
    1,
  );
});
test('Permission-filtered groups never gain inaccessible children', () => {
  const filtered = items.filter((item) => item.id !== 'activity');
  assert.equal(
    getNavigationLevels('cert-list', filtered, groups)[1].items.length,
    1,
  );
  assert.deepEqual(getNavigationLevels('activity', filtered, groups), []);
});
test('Unknown destinations and cycles terminate safely', () => {
  assert.deepEqual(getNavigationLevels('missing', items, groups), []);
  assert.equal(
    getNavigationAncestors('a', [
      { id: 'a', label: 'A', parentId: 'b' },
      { id: 'b', label: 'B', parentId: 'a' },
    ]).length,
    2,
  );
});
test('Technical breadcrumbs include group, subgroup and leaf while retaining record details', () => {
  const result = alignCompanyBreadcrumbs(
    [
      { name: 'Empresa', value: 'co' },
      { name: 'metodos-ho', value: 'metodos-ho' },
      {
        name: 'Método aberto',
        value: 'record',
        action: () => '/record?tabWorkspaceId=w',
      },
    ],
    'co',
    {
      section: 'technicalRegistrations',
      trail: ['Cadastros Técnicos', 'Métodos de HO', 'Químicos'],
      href: items[8].href,
    },
    getNavigationLevels('chemical', items, groups),
  );
  assert.deepEqual(
    result.map((item) => item.name),
    [
      'Empresa',
      'Cadastros Técnicos',
      'Métodos de HO',
      'Químicos',
      'Método aberto',
    ],
  );
  assert.equal(result.at(-1)?.action?.(), '/record?tabWorkspaceId=w');
  assert.equal(result[1].action, undefined);
  assert.equal(result[2].action, undefined);
  assert.equal(result[3].action?.(), items[8].href);
});
test('Company modules preserve specialized segment identities, selected alert group and workspace', () => {
  const segments = [
    { name: 'Empresa', value: 'co' },
    {
      name: 'Gestão da empresa',
      value: 'company-settings-module',
      action: () => '/settings',
    },
    {
      name: 'Alertas',
      value: 'company-settings-page-alerts',
      action: () => '/alerts',
    },
    {
      name: 'Clínicas',
      value: 'alerts-group',
      action: () => '/alerts?alertGroup=clinic&tabWorkspaceId=w',
    },
  ];
  const aligned = alignCompanyBreadcrumbs(
    segments,
    'co',
    {
      section: 'companyManagement',
      trail: ['Módulos da empresa', 'Gestão da empresa', 'Alertas'],
      href: '/alerts',
    },
    [],
  );
  assert.deepEqual(
    aligned
      .filter((_, index) => index !== 1)
      .map(({ navigationParentTrail, ...segment }) => segment),
    segments,
  );
  assert.equal(aligned[1].name, 'Módulos da empresa');
  assert.deepEqual(aligned[1].navigationParentTrail, []);
  assert.deepEqual(aligned[2].navigationParentTrail, ['Módulos da empresa']);
  assert.deepEqual(aligned[3].navigationParentTrail, [
    'Módulos da empresa',
    'Gestão da empresa',
  ]);
});
test('Company root also appears on unmatched details without dropping context', () => {
  const segments = [
    { name: 'Empresa', value: 'co' },
    { name: 'Detalhe', value: 'detail' },
  ];
  assert.deepEqual(
    alignCompanyBreadcrumbs(
      segments,
      'co',
      {
        section: 'companyManagement',
        trail: ['Módulos da empresa', 'Funcionários'],
        href: '/employees',
      },
      [],
    ),
    [
      segments[0],
      {
        name: 'Módulos da empresa',
        value: 'catalogue-0-Módulos da empresa',
        navigationParentTrail: [],
      },
      segments[1],
    ],
  );
});
