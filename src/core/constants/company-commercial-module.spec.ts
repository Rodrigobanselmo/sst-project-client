import assert from 'node:assert/strict';
import { PermissionCompanyEnum } from '../../project/enum/permissionsCompany';
import { getCompanyWorkspaceContextualNavItems } from './company-primary-navigation.constants';
import {
  commercialModuleForDashboardPath,
  companyHasCommercialModule,
} from './company-commercial-module';

const companyId = '73914bc5-91af-4236-84f2-b76c2419fde7';
const planlink = ['3', '4', '1'];

assert.equal(commercialModuleForDashboardPath(`/dashboard/empresas/${companyId}/formularios/aplicados`), PermissionCompanyEnum.forms);
assert.equal(commercialModuleForDashboardPath(`/dashboard/empresas/${companyId}/esocial`), PermissionCompanyEnum.esocial);
assert.equal(commercialModuleForDashboardPath('/dashboard/esocial'), PermissionCompanyEnum.esocial);
assert.equal(commercialModuleForDashboardPath(`/dashboard/empresas/${companyId}/cat`), PermissionCompanyEnum.cat);
assert.equal(commercialModuleForDashboardPath(`/dashboard/empresas/${companyId}/absenteismo/lista`), PermissionCompanyEnum.absenteeism);
assert.equal(commercialModuleForDashboardPath(`/dashboard/empresas/${companyId}/agenda`), PermissionCompanyEnum.schedule);
assert.equal(commercialModuleForDashboardPath(`/dashboard/empresas/${companyId}/agenda-block`), PermissionCompanyEnum.schedule);
assert.equal(commercialModuleForDashboardPath(`/dashboard/empresas/${companyId}/documentos`), PermissionCompanyEnum.document);
assert.equal(commercialModuleForDashboardPath(`/dashboard/empresas/${companyId}/novo/documentos`), PermissionCompanyEnum.document);
assert.equal(commercialModuleForDashboardPath(`/dashboard/empresas/${companyId}/novo/sst`), null);
assert.equal(commercialModuleForDashboardPath(`/dashboard/empresas/${companyId}/plano-de-acao`), null);
assert.equal(commercialModuleForDashboardPath('/dashboard/dados/tabela-27-esocial'), null);
assert.equal(commercialModuleForDashboardPath('/canal/convite'), null);

assert.equal(companyHasCommercialModule(planlink, PermissionCompanyEnum.document), true);
assert.equal(companyHasCommercialModule(planlink, PermissionCompanyEnum.schedule), true);
assert.equal(companyHasCommercialModule(planlink, PermissionCompanyEnum.absenteeism), true);
assert.equal(companyHasCommercialModule(planlink, PermissionCompanyEnum.forms), false);
assert.equal(companyHasCommercialModule(planlink, PermissionCompanyEnum.esocial), false);
assert.equal(companyHasCommercialModule(planlink, PermissionCompanyEnum.cat), false);

const visible = getCompanyWorkspaceContextualNavItems({ companyId, permissions: planlink }).map((item) => item.id);
assert.ok(visible.includes('characterization'));
assert.ok(visible.includes('programs'));
assert.ok(visible.includes('action-plan'));
assert.ok(visible.includes('absenteeism'));
assert.equal(visible.includes('forms'), false);
assert.equal(visible.includes('esocial'), false);
assert.equal(visible.includes('cat'), false);

const all = getCompanyWorkspaceContextualNavItems({ companyId }).map((item) => item.id);
assert.ok(all.includes('forms'));
assert.ok(all.includes('esocial'));

const consultation = getCompanyWorkspaceContextualNavItems({
  companyId,
  permissions: planlink,
  moduleAccess: { '6': 'consultation', '2': 'blocked', '5': 'blocked' },
}).map((item) => item.id);
assert.ok(consultation.includes('forms'));
assert.equal(consultation.includes('cat'), false);
assert.equal(consultation.includes('esocial'), false);

console.log('company-commercial-module.spec: ok');
