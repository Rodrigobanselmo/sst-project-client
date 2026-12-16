import assert from 'node:assert/strict';
import {
  COMPANY_MODELS_PATHNAME,
  COMPANY_PGR_BUILDER_PATHNAME,
  COMPANY_MODEL_DETAIL_PATHNAME,
  getCompanyModelsPath,
  getCompanyPgrBuilderPath,
  isCompanyModelsPathname,
} from './company-models-navigation.constants';
import {
  getCompanySettingsNavItems,
  resolveCompanyWorkspaceContextualActiveId,
} from './company-primary-navigation.constants';
import { preserveNavigationContext } from '../utils/navigation-context';
for (const pathname of [
  COMPANY_MODELS_PATHNAME,
  COMPANY_PGR_BUILDER_PATHNAME,
  COMPANY_MODEL_DETAIL_PATHNAME,
]) {
  assert.equal(isCompanyModelsPathname(pathname), true);
  assert.equal(
    resolveCompanyWorkspaceContextualActiveId({
      pathname,
      asPath: pathname.replace('[companyId]', 'co'),
      companyId: 'co',
    }),
    'programs',
  );
}
assert.equal(
  isCompanyModelsPathname(
    '/dashboard/empresas/[companyId]/formularios/modelos',
  ),
  false,
);
assert.equal(
  getCompanySettingsNavItems('co').find((item) => item.id === 'models')?.href,
  undefined,
);
assert.equal(
  preserveNavigationContext(getCompanyPgrBuilderPath('co'), {
    companyId: 'co',
    workspaceId: 'ws',
  }),
  '/dashboard/empresas/co/programas-laudos/modelos/pgr/criar?tabWorkspaceId=ws',
);
assert.equal(
  preserveNavigationContext(getCompanyPgrBuilderPath('other'), {
    companyId: 'co',
    workspaceId: 'ws',
  }),
  '/dashboard/empresas/other/programas-laudos/modelos/pgr/criar',
);
console.log('Modelos navigation paths and company/workspace context passed.');

import { DOCUMENT_MODEL_TYPES, resolveDocumentModelType, getCompanyModelsTypePath } from './company-models-navigation.constants';
assert.equal(resolveDocumentModelType(undefined).id, 'PGR');
assert.equal(resolveDocumentModelType('unknown').id, 'PGR');
assert.equal(resolveDocumentModelType('PCSMO').label, 'PCMSO');
assert.equal(new Set(DOCUMENT_MODEL_TYPES.map((item) => item.id)).size, DOCUMENT_MODEL_TYPES.length);
assert.equal(preserveNavigationContext(getCompanyModelsTypePath('co', 'LTCAT'), { companyId: 'co', workspaceId: 'ws' }), '/dashboard/empresas/co/programas-laudos/modelos?modelType=LTCAT&tabWorkspaceId=ws');

assert.equal(isCompanyModelsPathname('/dashboard/empresas/[companyId]/os'), true);
assert.equal(getCompanyModelsTypePath('co', 'OS'), '/dashboard/empresas/co/os');
assert.equal(DOCUMENT_MODEL_TYPES.at(-2)?.id, 'OS');
