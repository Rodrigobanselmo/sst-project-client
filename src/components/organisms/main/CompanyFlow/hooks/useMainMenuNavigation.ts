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
  const { companyId = '' } = useGetCompanyId();
  const { sections } = useDrawerItems();
  const items: GridNavigationItem[] = [];
  const groups: Array<{
    id: string;
    label: string;
    depth?: number;
    parentId?: string;
  }> = [];
  const destinations: Array<{
    id: string;
    href: string;
    trail: string[];
    section: string;
    exact?: boolean;
    companiesPage?: string;
  }> = [];
  const resolveHref = (href: string) =>
    href.replace(':companyId', companyId).replace(':stage', 'empresa');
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
        if (!node.href?.includes(':companyId') || companyId) {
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
              href: (node.activePrefix
                ? resolveHref(node.activePrefix)
                : href
              ).split('?')[0],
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
          depth: depth + 1,
          parentId: group,
        });
        visit(node.items, id, section, nextTrail, depth + 1);
      }
    });
  };
  sections.forEach((section) => {
    const id = section.data.id ?? 'profile';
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
  const menuActive = destinations
    .filter(
      (item) =>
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
    .sort((a, b) => b.href.length - a.href.length)[0];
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
    companyId,
    favoriteCatalog: [...items, ...internalFavorites],
  };
}
