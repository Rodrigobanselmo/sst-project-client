import assert from 'node:assert/strict';
import {
  buildPrototypeTree,
  findPrototypePath,
  findPrototypeRecordPath,
  resolvePrototypePath,
  PrototypeNode,
} from './navigation-prototype-tree';
const params = {
  groups: [
    { id: 'general', label: 'Geral' },
    { id: 'companyManagement', label: 'Módulos da empresa' },
    { id: 'profile', label: 'Perfil' },
  ],
  items: [
    {
      id: 'companyManagement-characterization',
      label: 'Caracterização',
      group: 'companyManagement',
      href: '/dashboard/empresas/company-a/novo/sst',
    },
  ],
  companyId: 'company-a',
  tabWorkspaceId: 'workspace-a',
  showAiProfiles: true,
};
const tree = buildPrototypeTree(params);
assert.deepEqual(
  tree.map((node) => node.id),
  ['companyManagement', 'general'],
);
const char = tree[0].children![0];
assert.deepEqual(
  char.children!.map((node) => node.label),
  [
    'Riscos',
    'GSE',
    'Elementos Caracterizados',
    'Exames',
    'Protocolos',
    'Produtos Químicos',
    'Especialistas de IA',
  ],
);
const flat: PrototypeNode[] = [];
const visit = (nodes: PrototypeNode[]) =>
  nodes.forEach((node) => {
    flat.push(node);
    visit(node.children ?? []);
  });
visit(tree);
assert.equal(
  new Set(flat.map((node) => node.id)).size,
  flat.length,
  'Node IDs must be unique',
);
for (const node of flat.filter(
  (node) => node.id.startsWith('characterization:') && node.href,
)) {
  const url = new URL(node.href!, 'http://local');
  assert.ok(url.pathname.startsWith('/dashboard/empresas/company-a/'));
  assert.equal(url.searchParams.get('tabWorkspaceId'), 'workspace-a');
}
const deep =
  '/dashboard/empresas/company-a/novo/sst?active=0&riskView=technical&riskFamily=other';
const path = resolvePrototypePath(tree, deep);
assert.deepEqual(
  findPrototypePath(tree, path).map((node) => node.label),
  [
    'Módulos da empresa',
    'Caracterização',
    'Riscos',
    'Visão geral',
    'Dados Técnicos',
    'Demais Fatores',
  ],
);
assert.equal(
  findPrototypePath(
    tree,
    resolvePrototypePath(
      tree,
      '/dashboard/empresas/company-a/novo/sst?active=5&linkageView=advanced',
    ),
  ).at(-1)?.label,
  'Avançada',
);
assert.equal(
  findPrototypePath(
    tree,
    resolvePrototypePath(
      tree,
      '/dashboard/empresas/company-a/novo/sst?active=8&importView=frps',
    ),
  ).at(-1)?.label,
  'FRPS',
);
assert.equal(
  findPrototypePath(
    tree,
    resolvePrototypePath(
      tree,
      '/dashboard/empresas/company-a/produtos-quimicos?chemicalView=scenarios',
    ),
  ).at(-1)?.label,
  'Cenários de uso',
);
assert.equal(
  findPrototypePath(tree, ['not-a-node', ...path]).length,
  0,
  'Invalid exploration must be truncated',
);
assert.equal(
  buildPrototypeTree({ ...params, items: [] })[0].children?.length,
  0,
  'Absent module must not be exposed',
);
assert.ok(
  !JSON.stringify(
    buildPrototypeTree({ ...params, showAiProfiles: false }),
  ).includes('Especialistas de IA'),
);
assert.ok(
  !flat.some((node) => node.label === 'Análise de Riscos IA'),
  'Hidden editor tabs must stay hidden',
);
for (const kind of ['gse', 'element'] as const) {
  const record = findPrototypePath(
    tree,
    findPrototypeRecordPath(tree, kind),
  ).at(-1)!;
  assert.equal(record.recordKind, kind);
  assert.ok(record.children?.length);
  assert.ok(
    record.children?.every((node) => !node.href && node.note),
    'No fabricated record destinations',
  );
}
console.log(
  'Navigation tree: scope, branches, deep links, location and record requirements passed.',
);
