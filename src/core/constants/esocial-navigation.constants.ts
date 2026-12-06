import { RoutesEnum } from 'core/enums/routes.enums';

export const ESOCIAL_LABEL = 'eSocial';
export const ESOCIAL_COMPANY_PAGE_LABEL = 'Acompanhamento da empresa';
export const ESOCIAL_PORTFOLIO_PAGE_LABEL = 'Empresas atendidas';
export const ESOCIAL_COMPANY_PATHNAME =
  '/dashboard/empresas/[companyId]/esocial';
export const ESOCIAL_PORTFOLIO_PATHNAME = '/dashboard/esocial';

export function getEsocialCompanyPath(companyId: string) {
  return RoutesEnum.ESOCIAL.replace(':companyId', companyId);
}

/** Retains navigation context only; portfolio access remains validated by its API. */
export function getEsocialPortfolioPath(companyId?: string) {
  return `${RoutesEnum.ESOCIAL_PORTFOLIO}${companyId ? `?${new URLSearchParams({ companyId })}` : ''}`;
}

export const ESOCIAL_EVENT_PAGES = [
  { id: 'S-2210', label: 'CAT · S-2210' },
  { id: 'S-2240', label: 'Condições ambientais · S-2240' },
  { id: 'S-2220', label: 'ASO · S-2220' },
  { id: 'S-2221', label: 'Toxicológico · S-2221' },
  { id: 'S-3000', label: 'Exclusões · S-3000' },
] as const;
export function getEsocialEventPath(companyId: string, event: string) {
  return `${getEsocialCompanyPath(companyId)}/eventos/${event}`;
}

export function getEsocialPageNavItems(companyId: string) {
  return [
    {
      id: 'company',
      label: ESOCIAL_COMPANY_PAGE_LABEL,
      href: getEsocialCompanyPath(companyId),
    },
    {
      id: 'portfolio',
      label: ESOCIAL_PORTFOLIO_PAGE_LABEL,
      href: getEsocialPortfolioPath(companyId),
    },
  ];
}

export function getEsocialEventNavItems(companyId: string) {
  return ESOCIAL_EVENT_PAGES.map((event) => ({
    ...event,
    href: getEsocialEventPath(companyId, event.id),
  }));
}
