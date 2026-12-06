import { PermissionEnum } from 'project/enum/permission.enum';
import { getCompanySettingsNavItems } from 'core/constants/company-primary-navigation.constants';
import {
  getEsocialPageNavItems,
  getEsocialEventNavItems,
} from 'core/constants/esocial-navigation.constants';
import { RISK_LINKAGE_VIEWS } from 'core/constants/risk-linkage-navigation.constants';
import { BreadcrumbOptionsLine } from './BreadcrumbOptionsLine';
import AppsRounded from '@mui/icons-material/AppsRounded';
import { useRouter } from 'next/router';
import { useAccess } from 'core/hooks/useAccess';
import { WheelNavigationSelector } from 'components/organisms/main/CompanyFlow/WheelNavigationSelector';
import {
  getCompanyAreaNavItems,
  getDocumentsSubareaNavItems,
  getFormsSubareaNavItems,
  getAbsenteeismListPath,
  getAbsenteeismMetricsPath,
} from 'core/constants/company-breadcrumb.constants';
import {
  getCharacterizationSubareaNavItems,
  getCharacterizationSstPath,
  getChemicalProductsHref,
  getAssistenteGseHref,
  getCharacterizationAiProfilesHref,
} from 'core/constants/characterization-navigation.constants';
import { RISK_AREA_NAV_ITEMS } from 'core/constants/risk-area-navigation.constants';
import { getGseAreaNavItems } from 'core/constants/gse-area-navigation.constants';

export type BreadcrumbWheelGroup =
  | 'company-settings'
  | 'esocial'
  | 'esocial-event'
  | 'area'
  | 'section'
  | 'chemical-products'
  | 'risk-linkage'
  | 'risk-view'
  | 'risk-family'
  | 'risk'
  | 'gse'
  | 'documents'
  | 'forms'
  | 'absenteeism';
export function BreadcrumbWheel({
  companyId,
  group,
  label,
  href,
  presentation = 'wheel',
}: {
  companyId: string;
  group: BreadcrumbWheelGroup;
  label: string;
  href: string;
  presentation?: 'wheel' | 'line';
}) {
  const router = useRouter();
  const { isMaster, isValidPermissions } = useAccess();
  const tabWorkspaceId =
    typeof router.query.tabWorkspaceId === 'string'
      ? router.query.tabWorkspaceId
      : undefined;
  const params = { companyId, tabWorkspaceId };
  const withWorkspace = (path: string) => {
    const [base, search = ''] = path.split('?');
    const query = new URLSearchParams(search);
    if (tabWorkspaceId) query.set('tabWorkspaceId', tabWorkspaceId);
    return `${base}${query.size ? `?${query}` : ''}`;
  };
  const sst = (active: number) =>
    withWorkspace(`${getCharacterizationSstPath(companyId)}?active=${active}`);
  const options =
    group === 'company-settings'
      ? getCompanySettingsNavItems(companyId).filter(
          (item) =>
            item.id !== 'alerts' || isValidPermissions([PermissionEnum.ALERT]),
        )
      : group === 'esocial-event'
        ? getEsocialEventNavItems(companyId)
        : group === 'esocial'
          ? getEsocialPageNavItems(companyId)
          : group === 'chemical-products'
            ? [
                { id: 'products', label: 'Produtos' },
                { id: 'scenarios', label: 'Cenários de uso' },
                { id: 'prioritization', label: 'Priorização' },
              ].map((view) => ({
                label: view.label,
                href: `${withWorkspace(getChemicalProductsHref(params))}${tabWorkspaceId ? '&' : '?'}chemicalView=${view.id}`,
              }))
            : group === 'risk-linkage'
              ? RISK_LINKAGE_VIEWS.map((view) => ({
                  label: view.label,
                  href: `${sst(5)}&linkageView=${view.id}`,
                }))
              : group === 'risk-view'
                ? [
                    { id: 'list', label: 'Lista' },
                    { id: 'presence', label: 'Mapa de Presença' },
                    { id: 'technical', label: 'Dados Técnicos' },
                  ].map((view) => ({
                    label: view.label,
                    href: `${sst(0)}&riskView=${view.id}`,
                  }))
                : group === 'risk-family'
                  ? [
                      { id: 'physical-chemical', label: 'Físicos e Químicos' },
                      { id: 'other', label: 'Demais Fatores' },
                    ].map((family) => ({
                      label: family.label,
                      href: `${sst(0)}&riskView=technical&riskFamily=${family.id}`,
                    }))
                  : group === 'area'
                    ? getCompanyAreaNavItems(companyId).map((item) => ({
                        label: item.label,
                        href: withWorkspace(item.href),
                      }))
                    : group === 'section'
                      ? getCharacterizationSubareaNavItems({
                          showAiProfiles: isMaster,
                        }).map((item) => ({
                          label: item.label,
                          href:
                            item.kind === 'tab'
                              ? sst(item.tab)
                              : item.id === 'chemical-products'
                                ? getChemicalProductsHref(params)
                                : item.id === 'assistente-gse'
                                  ? getAssistenteGseHref(params)
                                  : getCharacterizationAiProfilesHref(params),
                        }))
                      : group === 'risk'
                        ? RISK_AREA_NAV_ITEMS.map((item) => ({
                            label: item.label,
                            href: sst(item.value),
                          }))
                        : group === 'gse'
                          ? getGseAreaNavItems(params)
                          : group === 'documents'
                            ? getDocumentsSubareaNavItems().map((item) => ({
                                label: item.label,
                                href: withWorkspace(
                                  `/dashboard/empresas/${companyId}/novo/documentos?active=${item.active}`,
                                ),
                              }))
                            : group === 'absenteeism'
                              ? [
                                  {
                                    label: 'Lista',
                                    href: withWorkspace(
                                      getAbsenteeismListPath(companyId),
                                    ),
                                  },
                                  {
                                    label: 'Métricas',
                                    href: withWorkspace(
                                      getAbsenteeismMetricsPath(companyId),
                                    ),
                                  },
                                ]
                              : getFormsSubareaNavItems().map((item) => ({
                                  label: item.label,
                                  href: withWorkspace(
                                    `/dashboard/empresas/${companyId}/formularios/${item.formTab}`,
                                  ),
                                }));
  const items = options.map((item) => ({
    ...item,
    id: item.label,
    icon: AppsRounded,
  }));
  if (!items.some((item) => item.label === label))
    items.push({ id: label, label, href, icon: AppsRounded });
  if (presentation === 'line')
    return (
      <BreadcrumbOptionsLine
        id={`breadcrumb-${group}-line`}
        label={label}
        items={items}
      />
    );
  return (
    <WheelNavigationSelector
      key={`${group}-${label}`}
      id={`breadcrumb-${group}`}
      title={`Navegação: ${label}`}
      items={items}
      activeId={label}
      compact
    />
  );
}
