import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RoutesEnum } from '../enums/routes.enums';
import { preserveNavigationContext } from './navigation-context';

const companyId = 'company-a';
const workspaceId = 'workspace-a';
const scope = { companyId, workspaceId };
const url = (href: string) => new URL(href, 'https://local.test');

test('Company navigation preserves establishment, destination filters and fragment', () => {
  const result = url(
    preserveNavigationContext(
      '/dashboard/empresas/company-a/novo/sst?active=5&linkageView=coverage#results',
      scope,
    ),
  );
  assert.equal(result.pathname, '/dashboard/empresas/company-a/novo/sst');
  assert.equal(result.searchParams.get('tabWorkspaceId'), workspaceId);
  assert.equal(result.searchParams.get('active'), '5');
  assert.equal(result.searchParams.get('linkageView'), 'coverage');
  assert.equal(result.hash, '#results');
  assert.equal(result.searchParams.has('companyId'), false);
});
test('Global pages retain enough context to navigate back to the same company', () => {
  for (const path of [
    '/dashboard',
    '/dashboard/administracao/relatorios',
    '/dashboard/dados/biblioteca-explicabilidade-frps',
    '/dashboard/configuracoes/certificados-esocial/atividade',
    '/dashboard/empresas?active=1',
    '/dashboard/perfil',
  ]) {
    const result = url(preserveNavigationContext(path, scope));
    assert.equal(result.searchParams.get('companyId'), companyId);
    assert.equal(result.searchParams.get('tabWorkspaceId'), workspaceId);
    if (path.includes('active=1'))
      assert.equal(result.searchParams.get('active'), '1');
    const back = url(
      preserveNavigationContext(
        `/dashboard/empresas/${result.searchParams.get('companyId')}/novo/empregados`,
        {
          companyId: result.searchParams.get('companyId')!,
          workspaceId: result.searchParams.get('tabWorkspaceId')!,
        },
      ),
    );
    assert.equal(back.searchParams.get('tabWorkspaceId'), workspaceId);
  }
});
test('Changing companies never copies the previous establishment', () => {
  for (const path of [
    '/dashboard/empresas/company-b/novo/empresa',
    '/dashboard/clinicas/company-b',
    '/dashboard/equipe/company-b/grupos',
    '/dashboard/esocial?companyId=company-b',
  ]) {
    const result = url(preserveNavigationContext(path, scope));
    assert.equal(result.searchParams.has('tabWorkspaceId'), false);
  }
  const result = url(
    preserveNavigationContext(
      '/dashboard/empresas/company-b/novo/empresa?companyId=company-a',
      scope,
    ),
  );
  assert.equal(result.searchParams.has('companyId'), false);
  assert.equal(result.searchParams.has('tabWorkspaceId'), false);
});
test('An explicit destination establishment or multi-selection is authoritative', () => {
  assert.equal(
    url(
      preserveNavigationContext(
        '/dashboard/empresas/company-a/novo/sst?tabWorkspaceId=workspace-b',
        scope,
      ),
    ).searchParams.get('tabWorkspaceId'),
    'workspace-b',
  );
  const multi = url(
    preserveNavigationContext(
      '/dashboard/empresas/company-a/hierarquia?tabWorkspaceIds=a,b',
      scope,
    ),
  );
  assert.equal(multi.searchParams.get('tabWorkspaceIds'), 'a,b');
  assert.equal(multi.searchParams.has('tabWorkspaceId'), false);
});
test('Legacy record paths keep their establishment instead of a conflicting query', () => {
  const record =
    '/dashboard/empresas/company-a/1b77a2e2-1111-4444-aaaa-000000000000/caracterizacao-editar/element';
  assert.equal(preserveNavigationContext(record, scope), record);
  assert.equal(
    url(
      preserveNavigationContext(`${record}?tabWorkspaceId=workspace-a`, scope),
    ).searchParams.has('tabWorkspaceId'),
    false,
  );
});
test('External destinations and commands remain unchanged', () => {
  for (const href of [
    '#',
    '#section',
    'https://example.com/dashboard',
    '//example.com/dashboard',
    'mailto:example@example.com',
    '/acesso/login',
    '/api/report',
  ]) {
    assert.equal(preserveNavigationContext(href, scope), href);
  }
});
test('No establishment is invented without a matching company context', () => {
  assert.equal(
    preserveNavigationContext('/dashboard/perfil', {}),
    '/dashboard/perfil',
  );
  assert.equal(
    preserveNavigationContext('/dashboard/perfil', { workspaceId }),
    '/dashboard/perfil',
  );
  assert.equal(
    url(
      preserveNavigationContext('/dashboard/empresas/company-a/novo/empresa', {
        companyId,
      }),
    ).searchParams.has('tabWorkspaceId'),
    false,
  );
});
test('Catalogue destinations keep their paths and applying scope twice is idempotent', () => {
  for (const route of Object.values(RoutesEnum)) {
    if (!route.startsWith('/dashboard')) continue;
    const destination = route
      .replaceAll(':companyId', companyId)
      .replaceAll(':workspaceId', '1b77a2e2-1111-4444-aaaa-000000000000')
      .replaceAll(':stage', 'empresa');
    const result = preserveNavigationContext(destination, scope);
    assert.equal(url(result).pathname, url(destination).pathname);
    assert.equal(preserveNavigationContext(result, scope), result);
  }
});
