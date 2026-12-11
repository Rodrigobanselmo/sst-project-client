import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildHeaderScopeRoute,
  getHeaderWorkspaceId,
  selectHeaderWorkspace,
} from './header-scope-navigation';

const base = {
  pathname: '/dashboard/empresas/[companyId]/novo/[stage]',
  asPath:
    '/dashboard/empresas/old/novo/sst?active=5&tabWorkspaceId=old-w&tabWorkspaceIds=x,y&tabWorkspaceGroupId=old-group&businessGroupId=4&homeScope=group&riskGroupId=old-doc',
  query: { companyId: 'old', stage: 'sst', tabWorkspaceId: 'old-w' },
  companyId: 'new',
};
const parse = (path: string) => new URL(path, 'https://local.test');

test('Changing company updates the destination and drops all previous company scopes', () => {
  const result = parse(buildHeaderScopeRoute(base));
  assert.equal(result.pathname, '/dashboard/empresas/new/novo/sst');
  assert.equal(result.searchParams.get('active'), '5');
  for (const key of [
    'tabWorkspaceId',
    'tabWorkspaceIds',
    'tabWorkspaceGroupId',
    'businessGroupId',
    'homeScope',
    'riskGroupId',
  ])
    assert.equal(result.searchParams.has(key), false);
});
test('Navigation tabs and list filters remain valid after a company change', () => {
  for (const [suffix, query, expected] of [
    [
      'absenteismo/[absenteeismsTab]',
      { absenteeismsTab: 'metricas' },
      'absenteismo/metricas',
    ],
    ['formularios/[formTab]', { formTab: 'modelos' }, 'formularios/modelos'],
    ['esocial/eventos/[event]', { event: 's2240' }, 'esocial/eventos/s2240'],
    [
      'profissionais/[[...filter]]',
      { filter: ['todos'] },
      'profissionais/todos',
    ],
  ] as const) {
    assert.equal(
      parse(
        buildHeaderScopeRoute({
          ...base,
          pathname: `/dashboard/empresas/[companyId]/${suffix}`,
          query: { companyId: 'old', ...query },
        }),
      ).pathname,
      `/dashboard/empresas/new/${expected}`,
    );
  }
});
test('Matrix, risk, document and form record IDs are never reused in another company', () => {
  for (const [detail, list] of [
    ['matrizes-risco/[matrixId]/versoes/[versionId]', 'matrizes-risco'],
    ['fatores-riscos/[riskId]/edit', 'fatores-riscos'],
    ['documentos/[id]', 'documentos'],
    [
      'formularios/aplicados/[id]/participantes/[employeeId]',
      'formularios/aplicados',
    ],
    ['formularios/modelos/[id]', 'formularios/modelos'],
  ]) {
    const result = buildHeaderScopeRoute({
      ...base,
      pathname: `/dashboard/empresas/[companyId]/${detail}`,
      query: {
        companyId: 'old',
        matrixId: 'old-matrix',
        versionId: 'old-version',
        riskId: 'old-risk',
        id: 'old-record',
      },
    });
    assert.equal(parse(result).pathname, `/dashboard/empresas/new/${list}`);
    assert.equal(result.includes('['), false);
    assert.equal(result.includes('old-'), false);
  }
});
test('Legacy element details return to the new establishment list', () => {
  const result = parse(
    buildHeaderScopeRoute({
      ...base,
      pathname:
        '/dashboard/empresas/[companyId]/[workspaceId]/caracterizacao-editar/[characterizationId]',
      workspaceId: 'new-w',
      query: {
        companyId: 'old',
        workspaceId: 'old-w',
        characterizationId: 'old-element',
      },
    }),
  );
  assert.equal(result.pathname, '/dashboard/empresas/new/novo/sst');
  assert.equal(result.searchParams.get('active'), '1');
  assert.equal(result.searchParams.get('tabWorkspaceId'), 'new-w');
});
test('A workspace change on a legacy list replaces the path and removes conflicting query IDs', () => {
  const result = parse(
    buildHeaderScopeRoute({
      ...base,
      companyId: 'old',
      pathname:
        '/dashboard/empresas/[companyId]/[workspaceId]/[characterization]',
      query: {
        companyId: 'old',
        workspaceId: 'old-w',
        characterization: 'ambiente',
      },
      workspaceId: 'new-w',
    }),
  );
  assert.equal(result.pathname, '/dashboard/empresas/old/new-w/ambiente');
  assert.equal(result.searchParams.has('tabWorkspaceId'), false);
  assert.equal(result.searchParams.has('tabWorkspaceIds'), false);
});
test('Selected documents replace both dynamic and query document identifiers', () => {
  const result = parse(
    buildHeaderScopeRoute({
      ...base,
      pathname:
        '/dashboard/empresas/[companyId]/[workspaceId]/plano-de-acao/[riskGroupId]',
      workspaceId: 'new-w',
      documentId: 'new-doc',
    }),
  );
  assert.equal(
    result.pathname,
    '/dashboard/empresas/new/new-w/plano-de-acao/new-doc',
  );
  assert.equal(result.searchParams.has('riskGroupId'), false);
});
test('A company without establishments still receives a valid destination', () => {
  const result = parse(
    buildHeaderScopeRoute({
      ...base,
      pathname:
        '/dashboard/empresas/[companyId]/[workspaceId]/[characterization]',
    }),
  );
  assert.equal(result.pathname, '/dashboard/empresas/new/novo/sst');
  assert.equal(
    parse(
      buildHeaderScopeRoute({
        ...base,
        pathname:
          '/dashboard/empresas/[companyId]/[workspaceId]/plano-de-acao/[riskGroupId]',
      }),
    ).pathname,
    '/dashboard/empresas/new/plano-de-acao',
  );
});
test('Explicit home scope overrides are applied only after clearing the old scope', () => {
  const result = parse(
    buildHeaderScopeRoute({
      ...base,
      queryOverrides: { homeScope: 'company', tabWorkspaceId: undefined },
    }),
  );
  assert.equal(result.searchParams.get('homeScope'), 'company');
  assert.equal(result.searchParams.has('tabWorkspaceIds'), false);
});
test('Changing or clearing the optional establishment removes obsolete workspace and record filters', () => {
  const query = {
    companyId: 'co',
    stage: 'sst',
    active: '5',
    workspaceId: 'old',
    tabWorkspaceIds: 'x,y',
    tabWorkspaceGroupId: 'g',
    riskGroupId: 'record',
  };
  assert.deepEqual(selectHeaderWorkspace(query, 'new'), {
    companyId: 'co',
    stage: 'sst',
    active: '5',
    tabWorkspaceId: 'new',
  });
  assert.deepEqual(selectHeaderWorkspace(query), {
    companyId: 'co',
    stage: 'sst',
    active: '5',
  });
  assert.equal(query.workspaceId, 'old');
});
test('A legacy workspace path is authoritative over a stale tab query', () => {
  assert.equal(
    getHeaderWorkspaceId(
      '/dashboard/empresas/[companyId]/[workspaceId]/[characterization]',
      { workspaceId: 'path', tabWorkspaceId: 'stale' },
    ),
    'path',
  );
  assert.equal(
    getHeaderWorkspaceId('/dashboard/empresas/[companyId]/novo/[stage]', {
      workspaceId: 'stale',
      tabWorkspaceId: 'selected',
    }),
    'selected',
  );
});
