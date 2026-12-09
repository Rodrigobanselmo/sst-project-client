import type { GridNavigationItem } from './GridNavigationSelector';
import {
  getCharacterizationSubareaNavItems,
  getCharacterizationSstPath,
  getChemicalProductsHref,
  getCharacterizationAiProfilesHref,
} from 'core/constants/characterization-navigation.constants';
import { getGseAreaNavItems } from 'core/constants/gse-area-navigation.constants';
import { RISK_AREA_NAV_ITEMS } from 'core/constants/risk-area-navigation.constants';
import { RISK_LINKAGE_VIEWS } from 'core/constants/risk-linkage-navigation.constants';
import DomainOutlined from '@mui/icons-material/DomainOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded';
import TableChartOutlined from '@mui/icons-material/TableChartOutlined';

/** One destination has the same favorite regardless of its entry point. */
export function internalNavigationFavoriteId(selector: string, item: string) {
  if (selector === 'gse-area' && item === 'management')
    return 'characterization-area:2';
  if (selector === 'risk-area' && item === '0')
    return 'characterization-area:0';
  return `${selector}:${item}`;
}

/** Resolve saved IDs against the current company/workspace, never saved URLs. */
export function getInternalNavigationFavorites(params: {
  companyId: string;
  tabWorkspaceId?: string;
  showAiProfiles: boolean;
}): GridNavigationItem[] {
  const { companyId, tabWorkspaceId } = params;
  if (!companyId) return [];
  const result: GridNavigationItem[] = [];
  const href = (active: number, view?: [string, string]) => {
    const query = new URLSearchParams({
      active: String(active),
      ...(tabWorkspaceId ? { tabWorkspaceId } : {}),
      ...(view ? { [view[0]]: view[1] } : {}),
    });
    if (view?.[0] === 'riskFamily') query.set('riskView', 'technical');
    return `${getCharacterizationSstPath(companyId)}?${query}`;
  };
  const add = (
    selector: string,
    id: string,
    label: string,
    destination: string,
  ) => {
    const favoriteId = internalNavigationFavoriteId(selector, id);
    if (result.some((item) => item.favoriteId === favoriteId)) return;
    result.push({
      id: favoriteId,
      favoriteId,
      label,
      href: destination,
      icon:
        favoriteId === 'characterization-area:2' || selector === 'gse-area'
          ? GroupsOutlined
          : favoriteId === 'characterization-area:1'
            ? DomainOutlined
            : selector.startsWith('risk-') ||
                favoriteId === 'characterization-area:0'
              ? WarningAmberRounded
              : TableChartOutlined,
    });
  };
  getCharacterizationSubareaNavItems(params).forEach((item) => {
    const id = item.kind === 'tab' ? String(item.tab) : item.id;
    add(
      'characterization-area',
      id,
      item.label,
      item.kind === 'tab'
        ? href(item.tab)
        : item.id === 'chemical-products'
          ? getChemicalProductsHref(params)
          : getCharacterizationAiProfilesHref(params),
    );
  });
  getGseAreaNavItems(params).forEach((item) =>
    add('gse-area', item.id, item.label, item.href),
  );
  RISK_AREA_NAV_ITEMS.forEach((item) =>
    add('risk-area', String(item.value), item.label, href(item.value)),
  );
  const views: Array<
    [string, number, string, Array<{ id: string; label: string }>]
  > = [
    [
      'risk-overview-view',
      0,
      'riskView',
      [
        { id: 'list', label: 'Lista de riscos' },
        { id: 'presence', label: 'Mapa de Presença' },
        { id: 'technical', label: 'Dados Técnicos' },
      ],
    ],
    [
      'risk-linkage-view',
      5,
      'linkageView',
      RISK_LINKAGE_VIEWS.map((view) => ({
        ...view,
        label: `Vínculo de riscos — ${view.label}`,
      })),
    ],
    [
      'risk-prioritization-view',
      6,
      'prioritizationView',
      [
        { id: 'real', label: 'Priorização — Risco real' },
        { id: 'residual', label: 'Priorização — Risco residual' },
      ],
    ],
    [
      'risk-import-view',
      8,
      'importView',
      [
        { id: 'general', label: 'Importação — Riscos gerais' },
        { id: 'frps', label: 'Importação — FRPS' },
      ],
    ],
    [
      'risk-technical-family',
      0,
      'riskFamily',
      [
        {
          id: 'physical-chemical',
          label: 'Dados Técnicos — Físicos e Químicos',
        },
        { id: 'other', label: 'Dados Técnicos — Demais Fatores' },
      ],
    ],
  ];
  views.forEach(([selector, active, key, entries]) =>
    entries.forEach((view) =>
      add(selector, view.id, view.label, href(active, [key, view.id])),
    ),
  );
  [
    { id: 'products', label: 'Produtos Químicos — Produtos' },
    { id: 'scenarios', label: 'Produtos Químicos — Cenários de uso' },
    { id: 'prioritization', label: 'Produtos Químicos — Priorização' },
  ].forEach((view) => {
    const query = new URLSearchParams({
      ...(tabWorkspaceId ? { tabWorkspaceId } : {}),
      chemicalView: view.id,
    });
    add(
      'chemical-products-view',
      view.id,
      view.label,
      `${getChemicalProductsHref({ companyId })}?${query}`,
    );
  });
  return result;
}
