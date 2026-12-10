import { RoutesEnum } from 'core/enums/routes.enums';

export const COMPANIES_PAGE_NAV_ITEMS = [
  {
    id: 'management',
    label: 'Empresas',
    href: `${RoutesEnum.COMPANIES}?active=0`,
  },
  {
    id: 'groups',
    label: 'Grupo empresarial',
    href: `${RoutesEnum.COMPANIES}?active=1`,
  },
] as const;

export function resolveCompaniesPage(active: unknown) {
  return active === '1'
    ? COMPANIES_PAGE_NAV_ITEMS[1]
    : COMPANIES_PAGE_NAV_ITEMS[0];
}
