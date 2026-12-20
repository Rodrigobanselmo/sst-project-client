import { FORM_TAB_ENUM, PageRoutes } from '@v2/constants/pages/routes';
import { CompanyActionEnum } from 'core/enums/company-action.enum';
import { RoutesEnum } from 'core/enums/routes.enums';
import {
  COMPANY_PRIMARY_STAGE_LABELS,
  companyPrimaryStagePath,
  getCompanyWorkspaceContextualNavItems,
} from './company-primary-navigation.constants';

export const COMPANIES_LIST_PATHNAME = '/dashboard/empresas';

export const isCompanyFlowPathname = (pathname: string) =>
  pathname.startsWith('/dashboard/empresas') ||
  pathname === '/dashboard/esocial';

export const isCompaniesListPathname = (pathname: string) =>
  pathname === COMPANIES_LIST_PATHNAME ||
  pathname === `${COMPANIES_LIST_PATHNAME}/`;

/** Home do workspace da empresa — não a listagem global. */
export function getCompanyWorkspaceHomePath(companyId: string) {
  return RoutesEnum.COMPANY_HOME.replace(':companyId', companyId);
}

type BreadcrumbSegment = {
  name: string;
  value: string;
  onDropSelect?: () => void;
  action?: () => string | void;
};

/**
 * Remove "Dashboard" do path.
 * Na listagem, o primeiro item continua Empresas → /dashboard/empresas.
 * Dentro do workspace, começa pelo nome da empresa → /novo/inicio.
 */
export function normalizeCompanyFlowBreadcrumbs(
  segments: BreadcrumbSegment[],
  pathname: string,
  companyId?: string,
): BreadcrumbSegment[] {
  if (!isCompanyFlowPathname(pathname)) return segments;

  const withoutDashboard = segments.filter(
    (segment) =>
      segment.value !== 'dashboard' &&
      segment.name?.toLowerCase() !== 'dashboard',
  );

  const useWorkspaceHome =
    !isCompaniesListPathname(pathname) && Boolean(companyId);

  const normalized = withoutDashboard
    .filter((segment) => !useWorkspaceHome || segment.value !== 'empresas')
    .map((segment) => {
      if (useWorkspaceHome && segment.value === companyId) {
        return {
          ...segment,
          action: () =>
            getCompanyWorkspaceHomePath(companyId!).replace(/^\//, ''),
        };
      }
      if (segment.value === 'empresas') {
        return {
          ...segment,
          name: 'Empresas',
          action: () => COMPANIES_LIST_PATHNAME.replace(/^\//, ''),
        };
      }
      return segment;
    });

  if (isCompaniesListPathname(pathname)) {
    return normalized.filter((segment) => segment.value === 'empresas');
  }

  return normalized;
}

export const COMPANY_HOME_PATHNAME =
  '/dashboard/empresas/[companyId]/novo/[stage]';

export const ABSENTEEISM_TAB_PATHNAME =
  '/dashboard/empresas/[companyId]/absenteismo/[absenteeismsTab]';

export const ACTION_PLAN_PATHNAME =
  '/dashboard/empresas/[companyId]/plano-de-acao';

export const RISK_MATRICES_PATHNAME =
  '/dashboard/empresas/[companyId]/matrizes-risco';

export const RISK_MATRIX_VERSION_PATHNAME =
  '/dashboard/empresas/[companyId]/matrizes-risco/[matrixId]/versoes/[versionId]';

export const RISK_MATRICES_BREADCRUMB_LABEL = 'Matrizes de Risco';

export const RISK_MATRICES_MODULE_ROUTE_VALUE = 'matrizes-risco-modulo';

export function getRiskMatricesListPath(companyId: string) {
  return RoutesEnum.RISK_MATRICES.replace(':companyId', companyId);
}

export const FORMS_TAB_PATHNAME =
  '/dashboard/empresas/[companyId]/formularios/[formTab]';

export type CompanyAreaNavItem = {
  label: string;
  href: string;
};

const companyHomeStagePath = (companyId: string, stage: string) =>
  RoutesEnum.COMPANY.replace(':companyId', companyId).replace(':stage', stage);

export const getAbsenteeismListPath = (companyId: string) =>
  RoutesEnum.ABSENTEEISM.replace(':companyId', companyId);

export const getAbsenteeismMetricsPath = (companyId: string) =>
  getAbsenteeismListPath(companyId).replace('/lista', '/metricas');

export const getFormsAppliedListPath = (companyId: string) =>
  PageRoutes.FORMS.FORMS_APPLICATION.LIST.replace(
    '[companyId]',
    companyId,
  ).replace('[formTab]', FORM_TAB_ENUM.APPLIED);

export const COMPANY_STAGE_BREADCRUMB: Record<
  string,
  { label: string; getPath: (companyId: string) => string }
> = {
  [CompanyActionEnum.HOME_PAGE]: {
    label: 'Início da empresa',
    getPath: getCompanyWorkspaceHomePath,
  },
  [CompanyActionEnum.COMPANY_GROUP_PAGE]: {
    label: COMPANY_PRIMARY_STAGE_LABELS[CompanyActionEnum.COMPANY_GROUP_PAGE],
    getPath: (id) =>
      companyPrimaryStagePath(id, CompanyActionEnum.COMPANY_GROUP_PAGE),
  },
  [CompanyActionEnum.EMPLOYEES_GROUP_PAGE]: {
    label: COMPANY_PRIMARY_STAGE_LABELS[CompanyActionEnum.EMPLOYEES_GROUP_PAGE],
    getPath: (id) =>
      companyPrimaryStagePath(id, CompanyActionEnum.EMPLOYEES_GROUP_PAGE),
  },
  [CompanyActionEnum.SST_GROUP_PAGE]: {
    label: COMPANY_PRIMARY_STAGE_LABELS[CompanyActionEnum.SST_GROUP_PAGE],
    getPath: (id) =>
      companyPrimaryStagePath(id, CompanyActionEnum.SST_GROUP_PAGE),
  },
  [CompanyActionEnum.DOCUMENTS_GROUP_PAGE]: {
    label: COMPANY_PRIMARY_STAGE_LABELS[CompanyActionEnum.DOCUMENTS_GROUP_PAGE],
    getPath: (id) =>
      companyPrimaryStagePath(id, CompanyActionEnum.DOCUMENTS_GROUP_PAGE),
  },
};

export const FORM_TAB_BREADCRUMB_LABELS: Record<string, string> = {
  [FORM_TAB_ENUM.APPLIED]: 'Formulários Aplicados',
  [FORM_TAB_ENUM.MODEL]: 'Modelos de Formulário',
  [FORM_TAB_ENUM.PRELIMINARY_LIBRARY]: 'Biblioteca de Perguntas Preliminares',
  [FORM_TAB_ENUM.STRUCTURES]: 'Estruturas de Escalas e Dimensões',
};

/** Valor estável do segmento "Programas e Laudos" no breadcrumb (`useLocation`). */
export const DOCUMENTS_MODULE_ROUTE_VALUE = 'documentos-modulo';

/** Valor estável do segmento "Acervo Técnico" no breadcrumb (`useLocation`). */
export const DOCUMENTS_LIST_MODULE_ROUTE_VALUE = 'acervo-tecnico-modulo';

export const DOCUMENTS_LIST_PATHNAME =
  '/dashboard/empresas/[companyId]/documentos';

export function getDocumentsListPath(companyId: string) {
  return PageRoutes.DOCUMENTS.LIST.replace('[companyId]', companyId);
}

export const DOCUMENT_TYPE_BREADCRUMB_LABELS: Record<number, string> = {
  0: 'PGR',
  1: 'PCMSO',
  2: 'Periculosidade',
  3: 'Insalubridade',
  4: 'LTCAT',
  5: 'FRPS',
  6: 'OS — Ordem de Serviço',
};

export type DocumentsSubareaNavItem = {
  label: string;
  active: number;
};

export function getDocumentsSubareaNavItems(): DocumentsSubareaNavItem[] {
  return [
    { label: DOCUMENT_TYPE_BREADCRUMB_LABELS[0], active: 0 },
    { label: DOCUMENT_TYPE_BREADCRUMB_LABELS[1], active: 1 },
    { label: DOCUMENT_TYPE_BREADCRUMB_LABELS[2], active: 2 },
    { label: DOCUMENT_TYPE_BREADCRUMB_LABELS[3], active: 3 },
    { label: DOCUMENT_TYPE_BREADCRUMB_LABELS[4], active: 4 },
    { label: DOCUMENT_TYPE_BREADCRUMB_LABELS[5], active: 5 },
    { label: DOCUMENT_TYPE_BREADCRUMB_LABELS[6], active: 6 },
  ];
}

export function getDocumentsStagePath(
  companyId: string,
  active = 0,
  tabWorkspaceId?: string,
) {
  const base = companyHomeStagePath(
    companyId,
    CompanyActionEnum.DOCUMENTS_GROUP_PAGE,
  );
  const params = new URLSearchParams();
  if (active > 0) params.set('active', String(active));
  if (tabWorkspaceId) params.set('tabWorkspaceId', tabWorkspaceId);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export const COMPANY_OS_PATHNAME = '/dashboard/empresas/[companyId]/os';

export const FORMS_MODULE_ROUTE_VALUE = 'formularios-modulo';

export type FormsSubareaNavItem = {
  label: string;
  formTab: string;
};

export function getFormsTabListPath(companyId: string, formTab: string) {
  return PageRoutes.FORMS.FORMS_APPLICATION.LIST.replace(
    '[companyId]',
    companyId,
  ).replace('[formTab]', formTab);
}

export function getFormsSubareaNavItems(): FormsSubareaNavItem[] {
  return [
    {
      label: FORM_TAB_BREADCRUMB_LABELS[FORM_TAB_ENUM.APPLIED],
      formTab: FORM_TAB_ENUM.APPLIED,
    },
    {
      label: FORM_TAB_BREADCRUMB_LABELS[FORM_TAB_ENUM.MODEL],
      formTab: FORM_TAB_ENUM.MODEL,
    },
    {
      label: FORM_TAB_BREADCRUMB_LABELS[FORM_TAB_ENUM.PRELIMINARY_LIBRARY],
      formTab: FORM_TAB_ENUM.PRELIMINARY_LIBRARY,
    },
    {
      label: FORM_TAB_BREADCRUMB_LABELS[FORM_TAB_ENUM.STRUCTURES],
      formTab: FORM_TAB_ENUM.STRUCTURES,
    },
  ];
}

/** Menu leve após o nome da empresa no breadcrumb (primeira versão). */
export function getCompanyAreaNavItems(
  companyId: string,
): CompanyAreaNavItem[] {
  return getCompanyWorkspaceContextualNavItems({ companyId }).map((item) => ({
    label: item.label,
    href: item.href,
  }));
}
