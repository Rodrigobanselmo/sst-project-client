import {
  getCharacterizationSubareaNavItems,
  getCharacterizationSstPath,
  getChemicalProductsHref,
  getCharacterizationAiProfilesHref,
} from 'core/constants/characterization-navigation.constants';
import { RISK_AREA_NAV_ITEMS } from 'core/constants/risk-area-navigation.constants';
import { RISK_LINKAGE_VIEWS } from 'core/constants/risk-linkage-navigation.constants';
import { getGseAreaNavItems } from 'core/constants/gse-area-navigation.constants';
import { CHARACTERIZATION_WIZARD_TAB_LABELS as ELEMENT } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/characterization-wizard-steps';
import { getGseWizardTabOptions } from 'components/organisms/modals/ModalAddGHO/gse-wizard-steps';
import type {
  NavigationGroup,
  NavigationDestination,
} from './navigation-hierarchy';

export type PrototypeNode = {
  id: string;
  label: string;
  href?: string;
  onClick?: () => void;
  children?: PrototypeNode[];
  recordKind?: 'gse' | 'element';
  note?: string;
};

/** Read-only view model. Never adds a module absent from the permitted catalogue. */
export function buildPrototypeTree(params: {
  groups: NavigationGroup[];
  items: (NavigationDestination & { onClick?: () => void })[];
  companyId: string;
  tabWorkspaceId?: string;
  showAiProfiles: boolean;
}): PrototypeNode[] {
  const { groups, items, companyId, tabWorkspaceId } = params;
  const catalogue = (parent?: string): PrototypeNode[] => {
    const branches = groups.filter(
      (group) => group.parentId === parent && group.id !== 'profile',
    );
    return [
      ...branches.map((group) => ({
        id: group.id,
        label: group.label,
        href: items.find((item) => item.id === group.id)?.href ?? group.href,
        children: catalogue(group.id),
      })),
      ...items
        .filter(
          (item) =>
            item.group === parent &&
            !branches.some((group) => group.id === item.id),
        )
        .map((item) => ({ ...item })),
    ];
  };
  const roots = catalogue().sort(
    (a, b) => Number(a.id === 'general') - Number(b.id === 'general'),
  );
  const companyModule = roots.find((root) => root.id === 'companyManagement');
  const characterization = companyModule?.children?.find(
    (node) => node.label === 'Caracterização',
  );
  if (!characterization || !companyId) return roots;
  const href = (active: number, query: Record<string, string> = {}) =>
    `${getCharacterizationSstPath(companyId)}?${new URLSearchParams({ active: String(active), ...(tabWorkspaceId ? { tabWorkspaceId } : {}), ...query })}`;
  const leaf = (
    id: string,
    label: string,
    destination: string,
  ): PrototypeNode => ({
    id: `characterization:${id}`,
    label,
    href: destination,
  });
  const record = (kind: 'gse' | 'element'): PrototypeNode => ({
    id: `characterization:record:${kind}`,
    label: kind === 'gse' ? 'GSE selecionado' : 'Elemento selecionado',
    recordKind: kind,
    note: 'Selecione um registro na página para usar seus controles reais. As opções abaixo permitem explorar a estrutura sem alterar dados.',
    children: (kind === 'gse'
      ? [2, 0, 1].map(
          (index) =>
            getGseWizardTabOptions({ layout: 'page', isEdit: true })[index]
              .label,
        )
      : [
          ELEMENT.RISKS,
          ELEMENT.DATA,
          ELEMENT.CARGOS,
          ELEMENT.TRACEABILITY,
          ELEMENT.MEDIA,
        ]
    ).map((label, index) => ({
      id: `characterization:record:${kind}:${index}`,
      label,
      note: `Página ${label}: selecione um ${kind === 'gse' ? 'GSE' : 'elemento'} na página para abrir este conteúdo real.`,
    })),
  });
  characterization.children = getCharacterizationSubareaNavItems({
    showAiProfiles: params.showAiProfiles,
  }).map((item) => {
    const node =
      item.kind === 'tab'
        ? leaf(String(item.tab), item.label, href(item.tab))
        : leaf(
            item.id,
            item.label,
            item.id === 'chemical-products'
              ? getChemicalProductsHref(params)
              : getCharacterizationAiProfilesHref(params),
          );
    if (item.kind === 'tab' && item.tab === 0) {
      node.children = RISK_AREA_NAV_ITEMS.map((page) => {
        const entry = leaf(`risk:${page.value}`, page.label, href(page.value));
        if (page.value === 0)
          entry.children = [
            leaf('view:list', 'Lista', href(0, { riskView: 'list' })),
            leaf(
              'view:presence',
              'Mapa de Presença',
              href(0, { riskView: 'presence' }),
            ),
            {
              ...leaf(
                'view:technical',
                'Dados Técnicos',
                href(0, { riskView: 'technical' }),
              ),
              children: [
                leaf(
                  'family:physical-chemical',
                  'Físicos e Químicos',
                  href(0, {
                    riskView: 'technical',
                    riskFamily: 'physical-chemical',
                  }),
                ),
                leaf(
                  'family:other',
                  'Demais Fatores',
                  href(0, { riskView: 'technical', riskFamily: 'other' }),
                ),
              ],
            },
          ];
        if (page.value === 5)
          entry.children = RISK_LINKAGE_VIEWS.map((view) =>
            leaf(
              `linkage:${view.id}`,
              view.label,
              href(5, { linkageView: view.id }),
            ),
          );
        if (page.value === 6)
          entry.children = [
            ['real', 'Risco real'],
            ['residual', 'Risco residual'],
          ].map(([id, label]) =>
            leaf(`priority:${id}`, label, href(6, { prioritizationView: id })),
          );
        if (page.value === 8)
          entry.children = [
            ['general', 'Riscos gerais'],
            ['frps', 'FRPS'],
          ].map(([id, label]) =>
            leaf(`import:${id}`, label, href(8, { importView: id })),
          );
        return entry;
      });
    }
    if (item.kind === 'tab' && item.tab === 2)
      node.children = getGseAreaNavItems(params).map((page) => ({
        ...leaf(`gse:${page.id}`, page.label, page.href),
        ...(page.id === 'management' ? { children: [record('gse')] } : {}),
      }));
    if (item.kind === 'tab' && item.tab === 1)
      node.children = [record('element')];
    if (item.kind === 'external' && item.id === 'chemical-products')
      node.children = [
        ['products', 'Produtos'],
        ['scenarios', 'Cenários de uso'],
        ['prioritization', 'Priorização'],
      ].map(([id, label]) =>
        leaf(
          `chemical:${id}`,
          label,
          `${getChemicalProductsHref({ companyId })}?${new URLSearchParams({ ...(tabWorkspaceId ? { tabWorkspaceId } : {}), chemicalView: id })}`,
        ),
      );
    return node;
  });
  return roots;
}

export function findPrototypePath(
  nodes: PrototypeNode[],
  ids: string[],
): PrototypeNode[] {
  const path: PrototypeNode[] = [];
  for (const id of ids) {
    const node = nodes.find((candidate) => candidate.id === id);
    if (!node) break;
    path.push(node);
    nodes = node.children ?? [];
  }
  return path;
}

/** Deepest explicit destination wins; query parameters are matched, never ignored. */
export function resolvePrototypePath(
  nodes: PrototypeNode[],
  asPath: string,
): string[] {
  const current = new URL(asPath, 'http://local');
  let best: { ids: string[]; score: number } = { ids: [], score: -1 };
  const visit = (entries: PrototypeNode[], parents: string[]) =>
    entries.forEach((node) => {
      const ids = [...parents, node.id];
      if (node.href && node.href !== '#') {
        const url = new URL(node.href, 'http://local');
        const keys = [...url.searchParams.entries()].filter(
          ([key]) => key !== 'tabWorkspaceId' && key !== 'companyId',
        );
        if (
          url.pathname === current.pathname &&
          keys.every(
            ([key, value]) =>
              (current.searchParams.get(key) ??
                (key === 'active' ? '0' : '')) === value,
          )
        ) {
          const score = keys.length * 100 + ids.length;
          if (score > best.score) best = { ids, score };
        }
      }
      visit(node.children ?? [], ids);
    });
  visit(nodes, []);
  return best.ids;
}

export function findPrototypeRecordPath(
  nodes: PrototypeNode[],
  kind: 'gse' | 'element',
): string[] {
  for (const node of nodes) {
    if (node.recordKind === kind) return [node.id];
    const child = findPrototypeRecordPath(node.children ?? [], kind);
    if (child.length) return [node.id, ...child];
  }
  return [];
}
