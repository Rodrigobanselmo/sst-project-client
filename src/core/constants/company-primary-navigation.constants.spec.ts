import {
  getEsocialPageNavItems,
  getEsocialEventNavItems,
  getEsocialPortfolioPath,
} from './esocial-navigation.constants';
/**
 * Executar:
 * npx tsx src/core/constants/company-primary-navigation.constants.spec.ts
 */
import assert from 'node:assert/strict';

import { CompanyActionEnum } from 'core/enums/company-action.enum';

import {
  COMPANY_MANAGEMENT_SIDEBAR_SECTION_LABEL,
  COMPANY_PRIMARY_STAGE_LABELS,
  COMPANY_PRIMARY_STAGES,
  COMPANY_WORKSPACE_CONTEXTUAL_NAV_ITEMS,
  companyPrimaryStagePath,
  getCompanyPrimaryNavItems,
  getCompanyWorkspaceContextualNavItems,
  isCompanyPrimaryStage,
  resolveCompanyWorkspaceContextualActiveId,
} from './company-primary-navigation.constants';

assert.deepEqual(
  [...COMPANY_PRIMARY_STAGES],
  [
    CompanyActionEnum.COMPANY_GROUP_PAGE,
    CompanyActionEnum.EMPLOYEES_GROUP_PAGE,
    CompanyActionEnum.SST_GROUP_PAGE,
    CompanyActionEnum.DOCUMENTS_GROUP_PAGE,
  ],
);

assert.equal(COMPANY_MANAGEMENT_SIDEBAR_SECTION_LABEL, 'Módulos da empresa');

const companyId = 'company-test';
const primary = getCompanyPrimaryNavItems(companyId);
assert.deepEqual(
  primary.map((i) => i.label),
  [
    'Cadastro e configurações da empresa',
    'Funcionários',
    'Caracterização',
    'Programas e Laudos',
  ],
);

const contextual = getCompanyWorkspaceContextualNavItems({ companyId });
assert.equal(contextual.length, 13);
assert.deepEqual(
  contextual.map((i) => i.label),
  [
    'Início da empresa',
    'Cadastro e configurações da empresa',
    'Funcionários',
    'Caracterização',
    'Programas e Laudos',
    'Monitoramento de HO',
    'Acervo Técnico',
    'Plano de Ação',
    'Absenteísmo',
    'Formulários',
    'Canais de comunicação',
    'CAT',
    'eSocial',
  ],
);
assert.equal(contextual.filter((i) => i.group === 'management').length, 7);
assert.equal(contextual.filter((i) => i.group === 'operations').length, 6);
assert.deepEqual(
  contextual.filter((i) => i.group === 'management').map((i) => i.id),
  [
    'company-home',
    'company-data',
    'employees',
    'characterization',
    'programs',
    'ho-monitoring',
    'document-archive',
  ],
);
assert.deepEqual(
  contextual.filter((i) => i.group === 'operations').map((i) => i.id),
  [
    'action-plan',
    'absenteeism',
    'forms',
    'communication-channels',
    'cat',
    'esocial',
  ],
);
assert.ok(contextual.some((i) => i.label === 'CAT'));
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/cat',
    companyId,
  }),
  'cat',
);
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/alertas',
    companyId,
  }),
  'company-data',
);

assert.equal(
  getCompanyWorkspaceContextualNavItems({ companyId: '' }).length,
  0,
);

const withWs = getCompanyWorkspaceContextualNavItems({
  companyId,
  tabWorkspaceId: 'ws-1',
});
assert.ok(
  withWs
    .find((i) => i.id === 'characterization')
    ?.href.includes('tabWorkspaceId=ws-1'),
);
assert.ok(
  withWs.find((i) => i.id === 'programs')?.href.includes('tabWorkspaceId=ws-1'),
);
assert.ok(
  withWs
    .find((i) => i.id === 'action-plan')
    ?.href.includes('tabWorkspaceId=ws-1'),
);
assert.ok(
  !withWs.find((i) => i.id === 'employees')?.href.includes('tabWorkspaceId'),
);

assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/novo/empresa',
    companyId,
  }),
  'company-data',
);
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/novo/sst',
    companyId,
  }),
  'characterization',
);
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/novo/[stage]',
    asPath: `/dashboard/empresas/${companyId}/novo/sst?active=0`,
    companyId,
    stage: 'sst',
  }),
  'characterization',
);
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/produtos-quimicos',
    companyId,
  }),
  'characterization',
);
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/assistente-gse',
    companyId,
  }),
  'characterization',
);
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/documentos',
    companyId,
  }),
  'document-archive',
);
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/novo/documentos',
    companyId,
  }),
  'programs',
);
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/plano-de-acao',
    companyId,
  }),
  'action-plan',
);
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/absenteismo/[absenteeismsTab]',
    asPath: `/dashboard/empresas/${companyId}/absenteismo/lista`,
    companyId,
  }),
  'absenteeism',
);
assert.equal(
  resolveCompanyWorkspaceContextualActiveId({
    pathname: '/dashboard/empresas/[companyId]/formularios/[formTab]',
    asPath: `/dashboard/empresas/${companyId}/formularios/aplicados`,
    companyId,
  }),
  'forms',
);

assert.equal(COMPANY_WORKSPACE_CONTEXTUAL_NAV_ITEMS.length, 13);
assert.equal(isCompanyPrimaryStage('empresa'), true);
assert.ok(
  companyPrimaryStagePath(
    companyId,
    CompanyActionEnum.COMPANY_GROUP_PAGE,
  ).includes('/novo/empresa'),
);
assert.equal(
  COMPANY_PRIMARY_STAGE_LABELS[CompanyActionEnum.COMPANY_GROUP_PAGE],
  'Cadastro e configurações da empresa',
);

const esocialPages = getEsocialPageNavItems(companyId);
assert.deepEqual(
  esocialPages.map((page) => page.label),
  ['Acompanhamento da empresa', 'Empresas atendidas'],
);
assert.equal(esocialPages[0].href, `/dashboard/empresas/${companyId}/esocial`);
assert.equal(
  new URL(esocialPages[1].href, 'http://localhost').searchParams.get(
    'companyId',
  ),
  companyId,
);
assert.equal(getEsocialPortfolioPath(), '/dashboard/esocial');
for (const pathname of [
  '/dashboard/esocial',
  '/dashboard/empresas/[companyId]/esocial',
  '/dashboard/empresas/[companyId]/esocial/certificados',
]) {
  assert.equal(
    resolveCompanyWorkspaceContextualActiveId({ pathname, companyId }),
    'esocial',
  );
}
assert.equal(
  withWs.find((item) => item.id === 'esocial')?.href,
  `/dashboard/empresas/${companyId}/esocial`,
);
console.log('company-primary-navigation.constants.spec.ts OK');

assert.equal(
  getEsocialEventNavItems(companyId).find((page) => page.id === 'S-2210')?.href,
  `/dashboard/empresas/${companyId}/esocial/eventos/S-2210`,
);
assert.equal(
  new Set(esocialPages.map((page) => page.href)).size,
  esocialPages.length,
);

assert.equal(getEsocialEventNavItems(companyId).length, 5);
assert.ok(
  getEsocialEventNavItems(companyId).every(
    (item) => !esocialPages.some((page) => page.id === item.id),
  ),
);
