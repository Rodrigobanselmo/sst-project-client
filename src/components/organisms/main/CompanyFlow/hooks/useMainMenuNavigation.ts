import { resolveCompaniesPage } from 'core/constants/companies-navigation.constants';
import { useAccess } from 'core/hooks/useAccess';
import { useTabWorkspaceId } from 'core/hooks/useTabWorkspaceId';
import { getInternalNavigationFavorites } from '../internal-navigation-favorites';
import { RoutesEnum } from 'core/enums/routes.enums';
import { useRouter } from 'next/router';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import {
  IDrawerItems,
  useDrawerItems,
} from '../../Sidebar/SideBarNav/hooks/useDrawerItems';
import { GridNavigationItem } from '../GridNavigationSelector';
import { resolveNavigationRoot } from '../navigation-root';
import { getNavigationLevels } from '../navigation-hierarchy';
import { useNavigationHref } from 'core/hooks/useNavigationHref';

const reviewedGroups = new Set([
  'general',
  'librariesAndCuration',
  'administration',
  'profile',
]);

/** Derive navigation and location from the permission-filtered sidebar catalogue. */
export function useMainMenuNavigation() {
  const router = useRouter();
  const { isMaster } = useAccess();
  const { workspaceId } = useTabWorkspaceId();
  const { userCompanyId } = useGetCompanyId();
  // The account's company is not a selected company. Global landing pages
  // must not silently resolve modules or saved favorites against that company.
  const isGlobalLanding =
    router.pathname === RoutesEnum.DASHBOARD ||
    router.pathname === RoutesEnum.COMPANIES;
  const companyId =
    !isGlobalLanding && typeof router.query.companyId === 'string'
      ? router.query.companyId
      : '';
  const navigationHref = useNavigationHref(companyId);
  const { sections } = useDrawerItems();
  const items: GridNavigationItem[] = [];
  const groups: Array<{
    id: string;
    label: string;
    depth?: number;
    parentId?: string;
    href?: string;
  }> = [];
  const destinations: Array<{
    id: string;
    href: string;
    navigationHref: string;
    trail: string[];
    section: string;
    exact?: boolean;
    companiesPage?: string;
    riskPage?: string;
    documentPage?: string;
    hoTab?: string;
  }> = [];
  const resolveHref = (href: string) =>
    navigationHref(
      href
        .replace(':companyId', companyId || userCompanyId)
        .replace(':stage', 'empresa'),
    );
  const visit = (
    nodes: IDrawerItems[],
    group: string,
    section: string,
    trail: string[],
    depth: number,
  ) => {
    nodes.forEach((node, index) => {
      const id = `${group}-${node.navId ?? index}`;
      const nextTrail = [...trail, node.text];
      if (node.href || node.onClick) {
        const href = node.href ? resolveHref(node.href) : '#';
        // Never expose unresolved company destinations outside a company context.
        if (
          section !== 'companyManagement' ||
          !node.href?.includes(':companyId') ||
          companyId
        ) {
          items.push({
            id,
            favoriteId: `${section}:${nextTrail.join('>')}`,
            label: node.text,
            href,
            onClick: node.onClick,
            icon: node.Icon,
            image: node.image,
            description: node.description,
            group,
          });
          if (node.href)
            destinations.push({
              id,
              navigationHref: href,
              href: (node.activePrefix
                ? resolveHref(node.activePrefix)
                : href
              ).split('?')[0],
              hoTab: node.href?.startsWith(`${RoutesEnum.HO_METHODS}?`)
                ? new URLSearchParams(node.href.split('?')[1]).get('tab') ||
                  'methods'
                : undefined,
              documentPage: node.href?.startsWith(
                `${RoutesEnum.COMPANY_DOCUMENTS}?active=`,
              )
                ? new URLSearchParams(node.href.split('?')[1]).get('active') ||
                  '0'
                : undefined,
              riskPage:
                node.href?.startsWith(`${RoutesEnum.RISKS}?`) ||
                node.href?.startsWith(`${RoutesEnum.EXAMS}?`)
                  ? new URLSearchParams(node.href.split('?')[1]).get(
                      'active',
                    ) || '0'
                  : undefined,
              companiesPage: href.startsWith(`${RoutesEnum.COMPANIES}?active=`)
                ? new URLSearchParams(href.split('?')[1]).get('active') || '0'
                : undefined,
              trail: nextTrail,
              section,
              exact: node.shouldMatchExactHref,
            });
        }
      }
      if (node.items?.length) {
        groups.push({
          id,
          label: node.text,
          href: node.href ? resolveHref(node.href) : undefined,
          depth: depth + 1,
          parentId: group,
        });
        visit(node.items, id, section, nextTrail, depth + 1);
      }
    });
  };
  sections.forEach((section) => {
    const id = section.data.id ?? 'profile';
    if (id === 'companyManagement' && !companyId) return;
    groups.push({ id, label: section.data.text });
    visit(
      section.items,
      id,
      id,
      section.data.standalone ? [] : [section.data.text],
      0,
    );
  });
  const path = router.asPath.split('?')[0].replace(/\/$/, '');
  const matched = destinations
    .filter(
      (item) =>
        (item.hoTab === undefined ||
          item.hoTab ===
            (router.query.tab === 'laboratories'
              ? 'laboratories'
              : 'methods')) &&
        (item.riskPage === undefined ||
          item.riskPage ===
            (String(router.query.active) === '1' ? '1' : '0')) &&
        (item.documentPage === undefined ||
          item.documentPage === String(router.query.active || '0')) &&
        (item.companiesPage === undefined ||
          item.companiesPage ===
            (resolveCompaniesPage(router.query.active).id === 'groups'
              ? '1'
              : '0')) &&
        (path === item.href ||
          // MASTER/consultancy dashboard renders the same CompaniesWizard.
          // Match only when Empresas is present in the permitted menu.
          (path === RoutesEnum.DASHBOARD &&
            item.href === RoutesEnum.COMPANIES) ||
          (!item.exact && path.startsWith(`${item.href}/`))),
    )
    .sort(
      (a, b) =>
        b.href.length - a.href.length || b.trail.length - a.trail.length,
    )[0];
  // Group landing routes render their first permitted page (e.g. Usuários).
  const defaultChild =
    matched && reviewedGroups.has(matched.section)
      ? items.find((item) => item.group === matched.id && item.href !== '#')
      : undefined;
  const menuActive =
    destinations.find((item) => item.id === defaultChild?.id) ?? matched;
  const active =
    menuActive && reviewedGroups.has(menuActive.section)
      ? menuActive
      : undefined;
  const internalFavorites = items.some(
    (item) => item.label === 'Caracterização',
  )
    ? getInternalNavigationFavorites({
        companyId,
        tabWorkspaceId: workspaceId || undefined,
        showAiProfiles: isMaster,
      })
    : [];
  return {
    items,
    groups,
    active,
    menuActive,
    rootLabel: resolveNavigationRoot(menuActive),
    levels: getNavigationLevels(menuActive?.id ?? '', items, groups),
    companyId,
    favoriteCatalog: [...items, ...internalFavorites],
  };
}
