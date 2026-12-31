import { readHoFieldPath } from 'core/constants/ho-field-navigation';
import { NAVIGATION_MODES_ENABLED } from 'core/constants/navigation-modes';
import {
  COMPANY_WORKSPACE_CONTEXTUAL_NAV_ITEMS,
  resolveCompanyWorkspaceContextualActiveId,
} from 'core/constants/company-primary-navigation.constants';
import {
  resolveModelScope,
  withModelScope,
} from 'core/constants/company-models-navigation.constants';
import {
  resolveDocumentModelType,
  getCompanyModelsTypePath,
} from 'core/constants/company-models-navigation.constants';
import { useCompanyDocumentModels } from 'core/hooks/useCompanyDocumentModels';
import { getCompanyModelPath } from 'core/constants/company-models-navigation.constants';
import {
  isCompanyModelsPathname,
  COMPANY_MODELS_LABEL,
  COMPANY_PGR_BUILDER_LABEL,
  COMPANY_MODELS_PATHNAME,
  getCompanyModelsPath,
  getCompanyPgrBuilderPath,
} from 'core/constants/company-models-navigation.constants';
import {
  getAlertsNavItems,
  resolveAlertsGroup,
} from 'core/constants/alerts-navigation.constants';
import { useFetchReadFormModel } from '@v2/services/forms/form/read-form-model/hooks/useFetchReadFormModel';
import { useFetchReadFormPreliminaryLibraryQuestion } from '@v2/services/forms/form-preliminary-library/read-form-preliminary-library-question/hooks/useFetchReadFormPreliminaryLibraryQuestion';
import { useFetchReadFormPreliminaryLibraryBlock } from '@v2/services/forms/form-preliminary-library/read-form-preliminary-library-block/hooks/useFetchReadFormPreliminaryLibraryBlock';
import { useFormStructures } from '@v2/services/forms/form-structures/form-structures.service';
import { useFetchReadFormApplication } from '@v2/services/forms/form-application/read-form-application/hooks/useFetchReadFormApplication';
import {
  COMPANY_MANAGEMENT_PAGE_LABEL,
  COMPANY_ACTIONS_ESTABLISHMENTS_LABEL,
  getCompanySettingsNavItems,
} from 'core/constants/company-primary-navigation.constants';
import {
  ESOCIAL_LABEL,
  ESOCIAL_COMPANY_PATHNAME,
  ESOCIAL_PORTFOLIO_PATHNAME,
  getEsocialCompanyPath,
  getEsocialPageNavItems,
  getEsocialEventNavItems,
} from 'core/constants/esocial-navigation.constants';
import {
  RISK_LINKAGE_VIEWS,
  parseRiskLinkageView,
} from 'core/constants/risk-linkage-navigation.constants';
import { getGseAreaNavItems } from 'core/constants/gse-area-navigation.constants';
import { RISK_AREA_NAV_ITEMS } from 'core/constants/risk-area-navigation.constants';
import { useCallback, useMemo } from 'react';
import {
  alignCompanyBreadcrumbs,
  getNavigationLevels,
} from '../../../CompanyFlow/navigation-hierarchy';

import { initialCompanySelectState } from 'components/organisms/modals/ModalSelectCompany';
import { initialDocPgrSelectState } from 'components/organisms/modals/ModalSelectDocPgr';
import { initialWorkspaceSelectState } from 'components/organisms/modals/ModalSelectWorkspace';
import { useRouter } from 'next/router';
import { useNavigationHref } from 'core/hooks/useNavigationHref';

import { brandNameConstant } from 'core/constants/brand.constant';
import {
  CHARACTERIZATION_AMBIENTES_PATHNAME,
  CHARACTERIZATION_GSE_PATHNAME,
  CHARACTERIZATION_MODULE_LABEL,
  ASSISTENTE_GSE_NAV_LABEL,
  ASSISTENTE_GSE_PATHNAME,
  CHARACTERIZATION_AI_PROFILES_NAV_LABEL,
  CHARACTERIZATION_AI_PROFILES_PATHNAME,
  CHARACTERIZATION_MODULE_ROUTE_VALUE,
  CHEMICAL_PRODUCTS_NAV_LABEL,
  CHEMICAL_PRODUCTS_PATHNAME,
  COMPANY_SST_PATHNAME,
  getAssistenteGseHref,
  getCharacterizationAiProfilesHref,
  getCharacterizationSstPath,
  getCharacterizationSubTabLabel,
  getChemicalProductsHref,
  parseCharacterizationActiveTab,
} from 'core/constants/characterization-navigation.constants';
import {
  ABSENTEEISM_TAB_PATHNAME,
  ACTION_PLAN_PATHNAME,
  RISK_MATRICES_BREADCRUMB_LABEL,
  RISK_MATRICES_MODULE_ROUTE_VALUE,
  RISK_MATRICES_PATHNAME,
  RISK_MATRIX_VERSION_PATHNAME,
  getRiskMatricesListPath,
  COMPANY_HOME_PATHNAME,
  COMPANY_STAGE_BREADCRUMB,
  DOCUMENTS_LIST_MODULE_ROUTE_VALUE,
  DOCUMENTS_LIST_PATHNAME,
  DOCUMENTS_MODULE_ROUTE_VALUE,
  DOCUMENT_TYPE_BREADCRUMB_LABELS,
  FORM_TAB_BREADCRUMB_LABELS,
  FORMS_MODULE_ROUTE_VALUE,
  FORMS_TAB_PATHNAME,
  getDocumentsListPath,
  getDocumentsStagePath,
  getAbsenteeismListPath,
  getAbsenteeismMetricsPath,
  getFormsAppliedListPath,
  getFormsTabListPath,
  isCompanyFlowPathname,
  normalizeCompanyFlowBreadcrumbs,
} from 'core/constants/company-breadcrumb.constants';
import { FORM_TAB_ENUM, PageRoutes } from '@v2/constants/pages/routes';
import { CompanyActionEnum } from 'core/enums/company-action.enum';
import { ModalEnum } from 'core/enums/modal.enums';
import { RoutesEnum } from 'core/enums/routes.enums';
import { useModal } from 'core/hooks/useModal';
import { ICompany, IWorkspace } from 'core/interfaces/api/ICompany';
import { IRiskGroupData } from 'core/interfaces/api/IRiskData';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { getCompanyName } from 'core/utils/helpers/companyName';

export enum RoutesParamsEnum {
  BRAND = 'BRAND',
  DOCUMENTS = 'seus_documentos',
  COMPANY = '[companyId]',
  CLINIC = 'clinicas',
  DOC = '[docId]',
  STAGE = '[stage]',
  PGR = 'pgr',
  PCMSO = 'pcmso',
  WORKSPACE = '[workspaceId]',
  CHARACTERIZATION = '[characterization]',
}

type IRouteMapValue = {
  name: string;
  value: string;
  onDropSelect?: () => void;
  action?: () => string | void;
};

type IRouteMap = Record<RoutesParamsEnum, IRouteMapValue | null>;

export const useLocation = (navigation: {
  menuActive?: {
    section: string;
    trail: string[];
    href: string;
    navigationHref?: string;
  };
  levels: ReturnType<typeof getNavigationLevels>;
}) => {
  const { query, pathname, push, asPath } = useRouter();
  const { data: company } = useQueryCompany();
  const { onStackOpenModal } = useModal();
  const companyId = useMemo(
    () => (typeof query.companyId === 'string' ? query.companyId : company.id),
    [company.id, query.companyId],
  );
  const navigationHref = useNavigationHref(companyId);

  const isAppliedFormDetail =
    pathname === '/dashboard/empresas/[companyId]/formularios/aplicados/[id]';
  // Observe the detail screen's existing query; never fetch names on unrelated routes.
  const { formApplication: breadcrumbApplication } =
    useFetchReadFormApplication(
      {
        companyId,
        applicationId: isAppliedFormDetail ? String(query.id || '') : '',
      },
      { enabled: false },
    );

  const isModelDetail =
    pathname === '/dashboard/empresas/[companyId]/formularios/modelos/[id]';
  const { form: breadcrumbModel } = useFetchReadFormModel(
    { companyId, formId: isModelDetail ? String(query.id || '') : '' },
    { enabled: false },
  );
  const { question: breadcrumbQuestion } =
    useFetchReadFormPreliminaryLibraryQuestion({
      companyId,
      questionId: String(query.questionId || ''),
      enabled: false,
    });
  const { block: breadcrumbBlock } = useFetchReadFormPreliminaryLibraryBlock({
    companyId,
    blockId: String(query.blockId || ''),
    enabled: false,
  });
  const { data: breadcrumbStructures } = useFormStructures(companyId, false);
  const catalogDetailName = query.questionId
    ? breadcrumbQuestion?.name
    : query.blockId
      ? breadcrumbBlock?.name
      : query.structureId
        ? breadcrumbStructures?.find((item) => item.id === query.structureId)
            ?.name
        : undefined;

  const onSelectCompany = useCallback(
    (cb: (company: ICompany) => void) => {
      onStackOpenModal(ModalEnum.COMPANY_SELECT, {
        multiple: false,
        onSelect: (company: ICompany) => {
          cb(company);
        },
      } as Partial<typeof initialCompanySelectState>);
    },
    [onStackOpenModal],
  );

  const onSelectWorkspace = useCallback(
    (cb: (workspace: IWorkspace) => void, companyId: string) => {
      onStackOpenModal(ModalEnum.WORKSPACE_SELECT, {
        multiple: false,
        companyId,
        onSelect: (workspace: IWorkspace) => {
          cb(workspace);
        },
      } as Partial<typeof initialWorkspaceSelectState>);
    },
    [onStackOpenModal],
  );

  const onSelectDoc = useCallback(
    (cb: (rgd: IRiskGroupData) => void, companyId: string) => {
      onStackOpenModal(ModalEnum.DOC_PGR_SELECT, {
        multiple: false,
        companyId,
        onSelect: (rgd: IRiskGroupData) => {
          cb(rgd);
        },
      } as Partial<typeof initialDocPgrSelectState>);
    },
    [onStackOpenModal],
  );

  const onDropSelect = useCallback(() => {
    const includeCompany = pathname.includes(RoutesParamsEnum.COMPANY);
    const includeWorkspace = pathname.includes(RoutesParamsEnum.WORKSPACE);
    const includeDoc =
      pathname.includes(RoutesParamsEnum.DOCUMENTS) || query.riskGroupId;
    if (!includeCompany) return;

    const onChangeRoute = ({
      company,
      workspace,
      doc,
    }: {
      company: ICompany;
      workspace?: IWorkspace;
      doc?: IRiskGroupData;
    }) => {
      const queryParams = asPath
        .split('?')[1]
        ?.split('&')
        .map((q) =>
          q.includes('riskGroupId=')
            ? doc?.id
              ? `riskGroupId=${doc?.id}`
              : ''
            : q,
        )
        .join('&');

      push(
        '/' +
          pathname
            .replace(RoutesParamsEnum.COMPANY, company.id)
            .replace(RoutesParamsEnum.WORKSPACE, workspace?.id || '')
            .replace(
              RoutesParamsEnum.CHARACTERIZATION,
              (query?.characterization as string) || '',
            )
            .replace(RoutesParamsEnum.DOC, doc?.id || '') +
          '?' +
          queryParams,
      );
    };

    onSelectCompany((company) => {
      if (includeWorkspace) {
        onSelectWorkspace((workspace) => {
          if (includeDoc) {
            onSelectDoc((doc) => {
              onChangeRoute({ company, workspace, doc });
            }, company.id);
          } else {
            onChangeRoute({ company, workspace });
          }
        }, company.id);
      } else if (includeDoc) {
        onSelectDoc((doc) => {
          onChangeRoute({ company, doc });
        }, company.id);
      } else {
        onChangeRoute({ company });
      }
    });
  }, [
    asPath,
    onSelectCompany,
    onSelectDoc,
    onSelectWorkspace,
    pathname,
    push,
    query.characterization,
    query.riskGroupId,
  ]);

  const routeMap = useMemo<IRouteMap>(() => {
    const docId = query.docId as string;
    const companyName = getCompanyName(company);

    return {
      [RoutesParamsEnum.WORKSPACE]: {
        value: RoutesParamsEnum.WORKSPACE,
        name: '',
      },
      [RoutesParamsEnum.DOCUMENTS]: {
        value: RoutesParamsEnum.DOCUMENTS,
        name: '',
      },
      [RoutesParamsEnum.CHARACTERIZATION]: {
        value: RoutesParamsEnum.CHARACTERIZATION,
        name: query?.characterization as string,
      },
      [RoutesParamsEnum.DOC]: {
        value: RoutesParamsEnum.DOC,
        name: '',
      },
      [RoutesParamsEnum.CLINIC]: {
        value: RoutesParamsEnum.CLINIC,
        name: RoutesParamsEnum.CLINIC,
      },
      [RoutesParamsEnum.PGR]: {
        value: RoutesParamsEnum.PGR,
        name: 'PGR',
        action: () =>
          RoutesEnum.PGR_DOCUMENT.replace(':companyId', companyId).replace(
            ':riskGroupId',
            docId,
          ),
      },
      [RoutesParamsEnum.PCMSO]: {
        value: RoutesParamsEnum.PCMSO,
        name: 'PCMSO',
        action: () =>
          RoutesEnum.PCMSO_DOCUMENT.replace(':companyId', companyId).replace(
            ':riskGroupId',
            docId,
          ),
      },
      [RoutesParamsEnum.BRAND]: {
        value: '',
        name: brandNameConstant.toLowerCase(),
      },
      [RoutesParamsEnum.COMPANY]: {
        value: companyId,
        name: companyName || 'empresa',
        onDropSelect: () => onDropSelect(),
        action: () => {
          if (company.isClinic)
            return RoutesEnum.CLINIC.replace(':companyId', companyId);

          if (!company.isClinic)
            return RoutesEnum.COMPANY.replace(':companyId', companyId).replace(
              ':stage',
              CompanyActionEnum.HOME_PAGE,
            );
        },
      },
      [RoutesParamsEnum.STAGE]: {
        value: '',
        name: '',
      },
    };
  }, [company, companyId, onDropSelect, query.characterization, query.docId]);

  const modelScope = resolveModelScope(query.modelScope);
  const documentModels = useCompanyDocumentModels(
    companyId,
    isCompanyModelsPathname(pathname),
    modelScope,
  );
  const documentModelType = resolveDocumentModelType(
    documentModels.data?.find((item) => String(item.id) === query.modelId)
      ?.type || query.modelType,
  );
  const documentModelName = documentModels.data?.find(
    (item) => String(item.id) === query.modelId,
  )?.name;
  const rawRoutes = useMemo(() => {
    const notIncluded = [
      {
        pathname: '/dashboard/empresas/[companyId]/novo/[stage]',
        value: 'novo',
      },
    ]
      .map((v) => v.pathname == pathname && v.value)
      .filter((v) => v);

    if (isCompanyModelsPathname(pathname)) {
      const home = routeMap[RoutesParamsEnum.COMPANY];
      return [
        { ...home, name: home?.name || 'Início da empresa', value: companyId },
        {
          name: 'Programas e Laudos',
          value: 'programs',
          action: () =>
            RoutesEnum.COMPANY_DOCUMENTS.replace(':companyId', companyId),
        },
        {
          name: COMPANY_MODELS_LABEL,
          value: 'modelos',
          action: () => getCompanyModelsPath(companyId),
        },
        {
          name:
            modelScope === 'system'
              ? 'Modelos do sistema'
              : 'Modelos da empresa',
          value: 'model-scope',
          action: () =>
            withModelScope(getCompanyModelsPath(companyId), modelScope),
        },
        {
          name: pathname.endsWith('/os')
            ? 'OS — Ordem de Serviço'
            : documentModelType.label,
          value: 'document-model-type',
          action: () =>
            withModelScope(
              getCompanyModelsTypePath(
                companyId,
                pathname.endsWith('/os') ? 'OS' : documentModelType.id,
              ),
              modelScope,
            ),
        },
        ...(pathname === COMPANY_MODELS_PATHNAME || pathname.endsWith('/os')
          ? []
          : [
              {
                name: query.modelId
                  ? documentModelName || 'Carregando modelo…'
                  : COMPANY_PGR_BUILDER_LABEL,
                value: query.modelId
                  ? String(query.modelId)
                  : 'criar-modelo-pgr',
                action: () =>
                  query.modelId
                    ? withModelScope(
                        getCompanyModelPath(companyId, String(query.modelId)),
                        modelScope,
                      )
                    : getCompanyPgrBuilderPath(companyId),
              },
            ]),
      ];
    }

    const routesPath = pathname
      .split('/')
      .map(
        (route) =>
          routeMap?.[route as RoutesParamsEnum] ?? {
            name: route,
            value: route,
          },
      )
      .filter((route) => route && ![...notIncluded].includes(route.value));

    if (
      routesPath.length <= 1 &&
      routeMap[RoutesParamsEnum.BRAND] &&
      !isCompanyFlowPathname(pathname)
    ) {
      routesPath.unshift(routeMap[RoutesParamsEnum.BRAND] as any);
    }

    const characterizationModule = {
      name: CHARACTERIZATION_MODULE_LABEL,
      value: CHARACTERIZATION_MODULE_ROUTE_VALUE,
      action: () => getCharacterizationSstPath(companyId),
    };

    const hideSegmentValues = new Set([
      'sst',
      'caracterizacao',
      'grupos-homogenios',
    ]);

    if (pathname === COMPANY_SST_PATHNAME && query.stage === 'sst') {
      const tab = parseCharacterizationActiveTab(query.active);
      const filtered = routesPath.filter(
        (r) => !hideSegmentValues.has(r.value),
      );
      const companyIdx = filtered.findIndex((r) => r.value === companyId);
      const insertAt = companyIdx >= 0 ? companyIdx + 1 : filtered.length;
      filtered.splice(insertAt, 0, characterizationModule, {
        name: getCharacterizationSubTabLabel(tab),
        value: `caracterizacao-${tab}`,
        action: () => `${getCharacterizationSstPath(companyId)}?active=${tab}`,
      });
      const riskPage = RISK_AREA_NAV_ITEMS.find((item) => item.value === tab);
      if (riskPage) {
        const riskIndex = insertAt + 1;
        const overviewTab = RISK_AREA_NAV_ITEMS[0].value;
        const workspaceQuery = query.tabWorkspaceId
          ? `&tabWorkspaceId=${encodeURIComponent(String(query.tabWorkspaceId))}`
          : '';
        filtered[riskIndex] = {
          name: 'Riscos',
          value: 'characterization-risks',
          action: () =>
            `${getCharacterizationSstPath(companyId)}?active=${overviewTab}${workspaceQuery}`,
        };
        filtered.splice(riskIndex + 1, 0, {
          name: riskPage.label,
          value: `risk-page-${tab}`,
          action: () =>
            `${getCharacterizationSstPath(companyId)}?active=${tab}${workspaceQuery}`,
        });
        if (tab === 5) {
          const view = RISK_LINKAGE_VIEWS.find(
            (item) => item.id === parseRiskLinkageView(query.linkageView),
          )!;
          filtered.splice(riskIndex + 2, 0, {
            name: view.label,
            value: 'risk-linkage-view',
            action: () =>
              `${getCharacterizationSstPath(companyId)}?active=5${workspaceQuery}&linkageView=${view.id}`,
          });
        }
        if (tab === overviewTab) {
          const view =
            query.riskView === 'technical' || query.riskView === 'presence'
              ? query.riskView
              : 'list';
          filtered.splice(riskIndex + 2, 0, {
            name:
              view === 'technical'
                ? 'Dados Técnicos'
                : view === 'presence'
                  ? 'Mapa de Presença'
                  : 'Lista',
            value: `risk-view-${view}`,
            action: () =>
              `${getCharacterizationSstPath(companyId)}?active=0${workspaceQuery}&riskView=${view}`,
          });
          if (view === 'technical') {
            const other = query.riskFamily === 'other';
            filtered.splice(riskIndex + 3, 0, {
              name: other ? 'Demais Fatores' : 'Físicos e Químicos',
              value: 'risk-family',
              action: () =>
                `${getCharacterizationSstPath(companyId)}?active=0${workspaceQuery}&riskView=technical&riskFamily=${other ? 'other' : 'physical-chemical'}`,
            });
          }
        }
      }
      if (tab === 2) {
        const pages = getGseAreaNavItems({
          companyId,
          tabWorkspaceId:
            typeof query.tabWorkspaceId === 'string'
              ? query.tabWorkspaceId
              : undefined,
        });
        filtered[insertAt + 1] = {
          name: 'GSE',
          value: 'characterization-gse',
          action: () => pages[0].href,
        };
        filtered.splice(insertAt + 2, 0, {
          name: pages[0].label,
          value: 'gse-page-management',
          action: () => pages[0].href,
        });
      }
      return filtered;
    }

    if (pathname === CHARACTERIZATION_AMBIENTES_PATHNAME) {
      const filtered = routesPath.filter((r) => r.value !== 'caracterizacao');
      const companyIdx = filtered.findIndex((r) => r.value === companyId);
      const insertAt = companyIdx >= 0 ? companyIdx + 1 : filtered.length;
      filtered.splice(insertAt, 0, characterizationModule, {
        name: getCharacterizationSubTabLabel(1),
        value: 'caracterizacao-ambientes',
        action: () => `${getCharacterizationSstPath(companyId)}?active=1`,
      });
      return filtered;
    }

    if (pathname === CHARACTERIZATION_GSE_PATHNAME) {
      const filtered = routesPath.filter(
        (r) => r.value !== 'grupos-homogenios',
      );
      const companyIdx = filtered.findIndex((r) => r.value === companyId);
      const insertAt = companyIdx >= 0 ? companyIdx + 1 : filtered.length;
      const gsePages = getGseAreaNavItems({
        companyId,
        tabWorkspaceId:
          typeof query.tabWorkspaceId === 'string'
            ? query.tabWorkspaceId
            : undefined,
      });
      filtered.splice(
        insertAt,
        0,
        characterizationModule,
        {
          name: 'GSE',
          value: 'characterization-gse',
          action: () => gsePages[0].href,
        },
        {
          name: gsePages[0].label,
          value: 'gse-page-management',
          action: () => gsePages[0].href,
        },
      );
      return filtered;
    }

    if (pathname === CHEMICAL_PRODUCTS_PATHNAME) {
      const filtered = routesPath.filter(
        (r) => r.value !== 'produtos-quimicos',
      );
      const companyIdx = filtered.findIndex((r) => r.value === companyId);
      const insertAt = companyIdx >= 0 ? companyIdx + 1 : filtered.length;
      const tabWorkspaceId = query.tabWorkspaceId as string | undefined;
      filtered.splice(insertAt, 0, characterizationModule, {
        name: CHEMICAL_PRODUCTS_NAV_LABEL,
        value: 'caracterizacao-produtos-quimicos',
        action: () =>
          getChemicalProductsHref({
            companyId,
            tabWorkspaceId,
          }),
      });
      const chemicalViews = [
        { id: 'products', label: 'Produtos' },
        { id: 'scenarios', label: 'Cenários de uso' },
        { id: 'prioritization', label: 'Priorização' },
      ];
      const currentView =
        chemicalViews.find((view) => view.id === query.chemicalView) ||
        chemicalViews[0];
      filtered.splice(insertAt + 2, 0, {
        name: currentView.label,
        value: 'chemical-products-view',
        action: () =>
          `${getChemicalProductsHref({ companyId, tabWorkspaceId })}${tabWorkspaceId ? '&' : '?'}chemicalView=${currentView.id}`,
      });
      return filtered;
    }

    if (pathname === ASSISTENTE_GSE_PATHNAME) {
      const filtered = routesPath.filter((r) => r.value !== 'assistente-gse');
      const companyIdx = filtered.findIndex((r) => r.value === companyId);
      const insertAt = companyIdx >= 0 ? companyIdx + 1 : filtered.length;
      const tabWorkspaceId = query.tabWorkspaceId as string | undefined;
      const gsePages = getGseAreaNavItems({ companyId, tabWorkspaceId });
      filtered.splice(
        insertAt,
        0,
        characterizationModule,
        {
          name: 'GSE',
          value: 'characterization-gse',
          action: () => gsePages[0].href,
        },
        {
          name: ASSISTENTE_GSE_NAV_LABEL,
          value: 'gse-page-assistant',
          action: () =>
            getAssistenteGseHref({
              companyId,
              tabWorkspaceId,
            }),
        },
      );
      return filtered;
    }

    if (pathname === CHARACTERIZATION_AI_PROFILES_PATHNAME) {
      const filtered = routesPath.filter(
        (r) => r.value !== 'modelos-ia-caracterizacao',
      );
      const companyIdx = filtered.findIndex((r) => r.value === companyId);
      const insertAt = companyIdx >= 0 ? companyIdx + 1 : filtered.length;
      const tabWorkspaceId = query.tabWorkspaceId as string | undefined;
      filtered.splice(insertAt, 0, characterizationModule, {
        name: CHARACTERIZATION_AI_PROFILES_NAV_LABEL,
        value: 'caracterizacao-modelos-ia',
        action: () =>
          getCharacterizationAiProfilesHref({
            companyId,
            tabWorkspaceId,
          }),
      });
      return filtered;
    }

    const insertAfterCompany = (
      segments: IRouteMapValue[],
      extra: IRouteMapValue[],
    ) => {
      const companyIdx = segments.findIndex((r) => r.value === companyId);
      const insertAt = companyIdx >= 0 ? companyIdx + 1 : segments.length;
      segments.splice(insertAt, 0, ...extra);
      return segments;
    };

    if (
      pathname.startsWith('/dashboard/empresas/[companyId]/monitoramento-ho')
    ) {
      const isFieldAssessments = pathname.includes('/avaliacoes-de-campo');
      const fieldPath = readHoFieldPath(query.fieldPath);
      const fieldRoot = `/dashboard/empresas/${companyId}/monitoramento-ho/avaliacoes-de-campo`;
      const workspaceQuery = query.tabWorkspaceId
        ? `?tabWorkspaceId=${encodeURIComponent(String(query.tabWorkspaceId))}`
        : '';
      const href = `/dashboard/empresas/${companyId}/monitoramento-ho${query.tabWorkspaceId ? `?tabWorkspaceId=${encodeURIComponent(String(query.tabWorkspaceId))}` : ''}`;
      return insertAfterCompany(
        routesPath.filter(
          (route) =>
            ![
              'monitoramento-ho',
              'avaliacoes-de-campo',
              'equipamentos',
              'inventario',
              'fisicos',
              'quimicos',
              'ruido',
              'calor',
              'vibracoes',
              '[...fieldPath]',
            ].includes(route.value),
        ),
        [
          {
            name: 'Monitoramento de HO',
            value: 'monitoramento-ho',
            action: () => href,
          },
          ...(pathname.includes('/equipamentos')
            ? ['Equipamentos', 'Inventário'].map((name, i) => ({
                name,
                value: i ? 'ho-inventory' : 'ho-equipment',
                action: () =>
                  fieldRoot.replace(
                    'avaliacoes-de-campo',
                    'equipamentos/inventario',
                  ) + workspaceQuery,
              }))
            : [
                {
                  name: isFieldAssessments
                    ? 'Avaliações de campo'
                    : 'Campanhas',
                  value: isFieldAssessments
                    ? 'ho-field-assessments'
                    : 'ho-campaigns',
                  action: () =>
                    isFieldAssessments
                      ? `/dashboard/empresas/${companyId}/monitoramento-ho/avaliacoes-de-campo${query.tabWorkspaceId ? `?tabWorkspaceId=${encodeURIComponent(String(query.tabWorkspaceId))}` : ''}`
                      : href,
                },
              ]),
          ...(fieldPath.group
            ? [
                {
                  name: fieldPath.group.label,
                  value: fieldPath.group.id,
                  action: () =>
                    `${fieldRoot}/${fieldPath.group!.id}${workspaceQuery}`,
                },
              ]
            : []),
          ...(fieldPath.agent
            ? [
                {
                  name: fieldPath.agent.label,
                  value: fieldPath.agent.id,
                  action: () =>
                    `${fieldRoot}/fisicos/${fieldPath.agent!.id}${workspaceQuery}`,
                },
              ]
            : []),
        ],
      );
    }

    if (pathname === COMPANY_HOME_PATHNAME) {
      const stage = query.stage as string | undefined;
      const stageConfig = stage ? COMPANY_STAGE_BREADCRUMB[stage] : undefined;
      const hideStageValues = new Set([
        'inicio',
        'sst',
        'empregados',
        'empresa',
        'documentos',
      ]);
      const filtered = routesPath.filter((r) => !hideStageValues.has(r.value));

      if (stage === CompanyActionEnum.DOCUMENTS_GROUP_PAGE) {
        const active = Number(query.active ?? 0);
        const activeLabel =
          DOCUMENT_TYPE_BREADCRUMB_LABELS[active] ??
          DOCUMENT_TYPE_BREADCRUMB_LABELS[0];

        return insertAfterCompany(filtered, [
          {
            name: 'Programas e Laudos',
            value: DOCUMENTS_MODULE_ROUTE_VALUE,
            action: () =>
              getDocumentsStagePath(
                companyId,
                active,
                query.tabWorkspaceId as string | undefined,
              ),
          },
          {
            name: activeLabel,
            value: `documentos-tipo-${active}`,
            action: () =>
              getDocumentsStagePath(
                companyId,
                active,
                query.tabWorkspaceId as string | undefined,
              ),
          },
        ]);
      }

      if (stageConfig) {
        return insertAfterCompany(filtered, [
          ...(stage === CompanyActionEnum.COMPANY_GROUP_PAGE
            ? [
                {
                  name: COMPANY_MANAGEMENT_PAGE_LABEL,
                  value: 'company-settings-module',
                  action: () => stageConfig.getPath(companyId),
                },
              ]
            : []),
          {
            name:
              stage === CompanyActionEnum.COMPANY_GROUP_PAGE
                ? COMPANY_ACTIONS_ESTABLISHMENTS_LABEL
                : stageConfig.label,
            value: `company-stage-${stage}`,
            action: () => stageConfig.getPath(companyId),
          },
        ]);
      }
      return filtered;
    }

    if (pathname === '/dashboard/empresas/[companyId]/hierarquia') {
      const pages = getCompanySettingsNavItems(companyId);
      return [
        { ...routeMap[RoutesParamsEnum.COMPANY]!, value: companyId },
        {
          name: COMPANY_MANAGEMENT_PAGE_LABEL,
          value: 'company-settings-module',
          action: () => pages[0].href,
        },
        {
          name: COMPANY_ACTIONS_ESTABLISHMENTS_LABEL,
          value: 'company-actions-establishments',
          action: () => pages[0].href,
        },
        {
          name: 'Organograma',
          value: 'company-organogram',
          action: () => RoutesEnum.HIERARCHY.replace(':companyId', companyId),
        },
      ];
    }
    if (pathname === '/dashboard/empresas/[companyId]/alertas') {
      const pages = getCompanySettingsNavItems(companyId);
      const alertPage = getAlertsNavItems(companyId, company.isClinic).find(
        (item) =>
          item.id === resolveAlertsGroup(query.alertGroup, company.isClinic),
      )!;
      return [
        { ...routeMap[RoutesParamsEnum.COMPANY]!, value: companyId },
        {
          name: COMPANY_MANAGEMENT_PAGE_LABEL,
          value: 'company-settings-module',
          action: () => pages[0].href,
        },
        {
          name: pages[1].label,
          value: 'company-settings-page-alerts',
          action: () => pages[1].href,
        },
        {
          name: alertPage.label,
          value: 'alerts-group',
          action: () => alertPage.href,
        },
      ];
    }
    if (pathname === '/dashboard/empresas/[companyId]/cat') {
      return [
        { ...routeMap[RoutesParamsEnum.COMPANY]!, value: companyId },
        {
          name: 'CAT',
          value: 'cat',
          action: () => RoutesEnum.CAT.replace(':companyId', companyId),
        },
      ];
    }

    if (pathname === ABSENTEEISM_TAB_PATHNAME) {
      const tab = query.absenteeismsTab as string | undefined;
      const filtered = routesPath.filter(
        (r) => !['absenteismo', 'lista', 'metricas'].includes(r.value),
      );
      const segments = insertAfterCompany(filtered, [
        {
          name: 'Absenteísmo',
          value: 'absenteismo-modulo',
          action: () => getAbsenteeismListPath(companyId),
        },
      ]);
      segments.push({
        name: tab === 'metricas' ? 'Métricas' : 'Visão geral',
        value: `absenteeism-page-${tab === 'metricas' ? 'metrics' : 'list'}`,
        action: () =>
          tab === 'metricas'
            ? getAbsenteeismMetricsPath(companyId)
            : getAbsenteeismListPath(companyId),
      });
      return segments;
    }

    if (
      pathname === ESOCIAL_COMPANY_PATHNAME ||
      pathname.startsWith(`${ESOCIAL_COMPANY_PATHNAME}/`) ||
      pathname === ESOCIAL_PORTFOLIO_PATHNAME
    ) {
      const page =
        getEsocialPageNavItems(companyId)[
          pathname === ESOCIAL_PORTFOLIO_PATHNAME ? 1 : 0
        ];
      return [
        { ...routeMap[RoutesParamsEnum.COMPANY]!, value: companyId },
        {
          name: ESOCIAL_LABEL,
          value: 'esocial-module',
          action: () => getEsocialCompanyPath(companyId),
        },
        {
          name: page.label,
          value: `esocial-page-${page.id}`,
          action: () => page.href,
        },
        ...(query.event
          ? getEsocialEventNavItems(companyId)
              .filter((item) => item.id === query.event)
              .map((item) => ({
                name: item.label,
                value: `esocial-event-${item.id}`,
                action: () => item.href,
              }))
          : []),
        ...(pathname.endsWith('/certificados')
          ? [{ name: 'Certificados', value: 'esocial-certificates' }]
          : []),
      ];
    }

    if (pathname === ACTION_PLAN_PATHNAME) {
      const filtered = routesPath.filter((r) => r.value !== 'plano-de-acao');
      return insertAfterCompany(filtered, [
        {
          name: 'Plano de Ação',
          value: 'plano-de-acao-modulo',
          action: () =>
            RoutesEnum.ACTION_PLAN.replace(':companyId', companyId) +
            (query.tabWorkspaceId
              ? `?tabWorkspaceId=${encodeURIComponent(String(query.tabWorkspaceId))}`
              : ''),
        },
        {
          name:
            String(query.tabTableIndex) === '3'
              ? 'Visualização PGR'
              : String(query.tabTableIndex) === '2'
                ? 'Revisão e aprovação'
                : 'Visão geral',
          value: 'action-plan-page',
          action: () =>
            RoutesEnum.ACTION_PLAN.replace(':companyId', companyId) +
            `?tabTableIndex=${['2', '3'].includes(String(query.tabTableIndex)) ? String(query.tabTableIndex) : '1'}` +
            (query.tabWorkspaceId
              ? `&tabWorkspaceId=${encodeURIComponent(String(query.tabWorkspaceId))}`
              : ''),
        },
        ...(['2', '3'].includes(String(query.tabTableIndex))
          ? []
          : [
              {
                name: query.view === 'grouped' ? 'Ações' : 'Vínculos',
                value: 'action-plan-overview-page',
                action: () =>
                  RoutesEnum.ACTION_PLAN.replace(':companyId', companyId) +
                  `?tabTableIndex=1&view=${query.view === 'grouped' ? 'grouped' : 'links'}` +
                  (query.tabWorkspaceId
                    ? `&tabWorkspaceId=${encodeURIComponent(String(query.tabWorkspaceId))}`
                    : ''),
              },
            ]),
      ]);
    }

    if (pathname === RISK_MATRICES_PATHNAME) {
      const filtered = routesPath.filter((r) => r.value !== 'matrizes-risco');
      return insertAfterCompany(filtered, [
        {
          name: RISK_MATRICES_BREADCRUMB_LABEL,
          value: RISK_MATRICES_MODULE_ROUTE_VALUE,
          action: () => getRiskMatricesListPath(companyId),
        },
      ]);
    }

    if (pathname === RISK_MATRIX_VERSION_PATHNAME) {
      const filtered = routesPath.filter(
        (r) =>
          ![
            'matrizes-risco',
            'versoes',
            query.matrixId as string,
            query.versionId as string,
          ].includes(r.value),
      );
      return insertAfterCompany(filtered, [
        {
          name: RISK_MATRICES_BREADCRUMB_LABEL,
          value: RISK_MATRICES_MODULE_ROUTE_VALUE,
          action: () => getRiskMatricesListPath(companyId),
        },
        {
          name: 'Editor',
          value: 'matriz-risco-editor',
        },
      ]);
    }

    if (pathname === DOCUMENTS_LIST_PATHNAME) {
      const filtered = routesPath.filter((r) => r.value !== 'documentos');
      return insertAfterCompany(filtered, [
        {
          name: 'Programas e Laudos',
          value: 'programas-laudos',
          action: () => `/dashboard/empresas/${companyId}/novo/documentos`,
        },
        {
          name: 'Acervo Técnico',
          value: DOCUMENTS_LIST_MODULE_ROUTE_VALUE,
          action: () => getDocumentsListPath(companyId),
        },
      ]);
    }

    if (
      pathname.startsWith('/dashboard/empresas/') &&
      pathname.includes('/documentos/') &&
      pathname !== DOCUMENTS_LIST_PATHNAME
    ) {
      const filtered = routesPath.filter(
        (r) => r.value !== 'documentos' && r.value !== (query.id as string),
      );
      return insertAfterCompany(filtered, [
        {
          name: 'Programas e Laudos',
          value: 'programas-laudos',
          action: () => `/dashboard/empresas/${companyId}/novo/documentos`,
        },
        {
          name: 'Acervo Técnico',
          value: DOCUMENTS_LIST_MODULE_ROUTE_VALUE,
          action: () => getDocumentsListPath(companyId),
        },
      ]);
    }

    if (pathname === FORMS_TAB_PATHNAME) {
      const formTab = query.formTab as string | undefined;
      const filtered = routesPath.filter(
        (r) => r.value !== 'formularios' && r.value !== formTab,
      );
      const segments = insertAfterCompany(filtered, [
        {
          name: 'Formulários',
          value: FORMS_MODULE_ROUTE_VALUE,
          action: () => getFormsAppliedListPath(companyId),
        },
      ]);
      const tabLabel = formTab
        ? FORM_TAB_BREADCRUMB_LABELS[formTab]
        : undefined;
      if (tabLabel) {
        segments.push({
          name: tabLabel,
          value: `formularios-${formTab}`,
          action: () =>
            PageRoutes.FORMS.FORMS_APPLICATION.LIST.replace(
              '[companyId]',
              companyId,
            ).replace('[formTab]', formTab || FORM_TAB_ENUM.APPLIED),
        });
      }
      if (formTab === FORM_TAB_ENUM.PRELIMINARY_LIBRARY) {
        const view =
          query.blockId || (!query.questionId && query.libraryView === 'blocks')
            ? 'blocks'
            : 'questions';
        const workspace =
          typeof query.tabWorkspaceId === 'string'
            ? `&tabWorkspaceId=${encodeURIComponent(query.tabWorkspaceId)}`
            : '';
        segments.push({
          name: view === 'blocks' ? 'Blocos' : 'Perguntas',
          value: `forms-library-${view}`,
          action: () =>
            getFormsTabListPath(companyId, FORM_TAB_ENUM.PRELIMINARY_LIBRARY) +
            `?libraryView=${view}${workspace}`,
        });
      }
      if (query.questionId || query.blockId || query.structureId) {
        segments.push({
          name: catalogDetailName || 'Detalhe',
          value: 'forms-catalog-current',
          action: () => asPath,
        });
      }
      return segments;
    }

    if (
      isModelDetail ||
      pathname === '/dashboard/empresas/[companyId]/formularios/modelos/add'
    ) {
      const workspace =
        typeof query.tabWorkspaceId === 'string'
          ? `?tabWorkspaceId=${encodeURIComponent(query.tabWorkspaceId)}`
          : '';
      const listPath =
        getFormsTabListPath(companyId, FORM_TAB_ENUM.MODEL) + workspace;
      return insertAfterCompany(
        routesPath.filter(
          (r) =>
            !['formularios', 'modelos', 'add', String(query.id)].includes(
              r.value,
            ),
        ),
        [
          {
            name: 'Formulários',
            value: FORMS_MODULE_ROUTE_VALUE,
            action: () => getFormsAppliedListPath(companyId) + workspace,
          },
          {
            name: 'Modelos de Formulário',
            value: 'formularios-modelos',
            action: () => listPath,
          },
          {
            name: isModelDetail
              ? breadcrumbModel?.name || 'Modelo'
              : 'Novo modelo',
            value: 'form-model-current',
            action: () => asPath,
          },
        ],
      );
    }

    if (isAppliedFormDetail) {
      const filtered = routesPath.filter(
        (r) =>
          !['formularios', 'aplicados', String(query.id)].includes(r.value),
      );
      const workspace =
        typeof query.tabWorkspaceId === 'string'
          ? `?tabWorkspaceId=${encodeURIComponent(query.tabWorkspaceId)}`
          : '';
      return insertAfterCompany(filtered, [
        {
          name: 'Formulários',
          value: FORMS_MODULE_ROUTE_VALUE,
          action: () => getFormsAppliedListPath(companyId) + workspace,
        },
        {
          name: 'Formulários aplicados',
          value: 'formularios-aplicados',
          action: () => getFormsAppliedListPath(companyId) + workspace,
        },
        {
          name: breadcrumbApplication?.name || 'Campanha',
          value: 'form-application-current',
          action: () =>
            `/dashboard/empresas/${companyId}/formularios/aplicados/${query.id}${workspace}`,
        },
      ]);
    }

    if (
      pathname.startsWith('/dashboard/empresas/') &&
      pathname.includes('/formularios/') &&
      pathname !== FORMS_TAB_PATHNAME
    ) {
      const filtered = routesPath.filter(
        (r) =>
          ![
            'formularios',
            'aplicados',
            'modelos',
            'biblioteca-preliminar',
            'add',
            'edit',
          ].includes(r.value),
      );
      return insertAfterCompany(filtered, [
        {
          name: 'Formulários',
          value: FORMS_MODULE_ROUTE_VALUE,
          action: () => getFormsAppliedListPath(companyId),
        },
      ]);
    }

    const technicalLabels: Record<string, string> = {
      'fatores-riscos': 'Fatores de Risco',
      'metodos-ho': 'Métodos de HO',
      'epis-e-ca': 'EPI e CA',
      exames: 'Exames',
      profissionais: 'Profissionais',
      todos: 'Todos',
      edit: 'Editar',
    };
    return routesPath.map((route) =>
      technicalLabels[route.value]
        ? { ...route, name: technicalLabels[route.value] }
        : route.value === 'monitoramento-ho'
          ? { ...route, name: 'Monitoramento de HO' }
          : route.value === 'canais'
            ? { ...route, name: 'Canais de comunicação' }
            : route,
    );
  }, [
    companyId,
    company.isClinic,
    pathname,
    query.fieldPath,
    query.alertGroup,
    query.event,
    query.absenteeismsTab,
    documentModelType.id,
    documentModelType.label,
    documentModelName,
    modelScope,
    query.modelId,
    query.active,
    query.formTab,
    query.id,
    isAppliedFormDetail,
    breadcrumbApplication?.name,
    breadcrumbModel?.name,
    isModelDetail,
    catalogDetailName,
    query.questionId,
    query.blockId,
    query.structureId,
    query.libraryView,
    asPath,
    query.matrixId,
    query.stage,
    query.riskView,
    query.riskFamily,
    query.linkageView,
    query.chemicalView,
    query.tabWorkspaceId,
    query.tabTableIndex,
    query.view,
    query.versionId,
    routeMap,
  ]);

  const prototypeModuleId = NAVIGATION_MODES_ENABLED
    ? resolveCompanyWorkspaceContextualActiveId({
        pathname,
        asPath,
        companyId,
        stage: typeof query.stage === 'string' ? query.stage : null,
      })
    : null;
  const prototypeModule = COMPANY_WORKSPACE_CONTEXTUAL_NAV_ITEMS.find(
    (item) => item.id === prototypeModuleId,
  );
  const prototypeDestination = useMemo(
    () =>
      prototypeModule
        ? {
            section: 'companyManagement',
            trail: ['Módulos da empresa', prototypeModule.label],
            href: prototypeModule.getHref({ companyId }),
          }
        : undefined,
    [prototypeModule, companyId],
  );
  const routes = useMemo(
    () =>
      alignCompanyBreadcrumbs(
        normalizeCompanyFlowBreadcrumbs(rawRoutes, pathname, companyId),
        companyId,
        navigation.menuActive ?? prototypeDestination,
        navigation.levels,
      ),
    [
      rawRoutes,
      pathname,
      companyId,
      navigation.menuActive,
      navigation.levels,
      prototypeDestination,
    ],
  );

  const getRoutePath = (routeValue: IRouteMapValue, index: number) => {
    if (routeValue?.action) {
      const path = routeValue.action();
      if (path)
        return navigationHref(`/${path.replace(/^\//, '')}`).replace(/^\//, '');
    }

    const route = routes
      .map((r) => r.value)
      .slice(0, index + 1)
      .filter((i) => i)
      .join('/');

    return navigationHref(`/${route}`).replace(/^\//, '');
  };

  const companyBreadcrumbIndex = useMemo(
    () => routes.findIndex((r) => r.value === companyId),
    [routes, companyId],
  );

  const showCompanyAreaMenu = useMemo(
    () =>
      companyBreadcrumbIndex >= 0 &&
      (pathname.includes('/empresas/') ||
        pathname === ESOCIAL_PORTFOLIO_PATHNAME) &&
      !company.isClinic,
    [company.isClinic, companyBreadcrumbIndex, pathname],
  );

  const characterizationBreadcrumbIndex = useMemo(
    () =>
      routes.findIndex((r) => r.value === CHARACTERIZATION_MODULE_ROUTE_VALUE),
    [routes],
  );

  const showCharacterizationSubareaMenu = useMemo(
    () => characterizationBreadcrumbIndex >= 0,
    [characterizationBreadcrumbIndex],
  );

  const formsBreadcrumbIndex = useMemo(
    () => routes.findIndex((r) => r.value === FORMS_MODULE_ROUTE_VALUE),
    [routes],
  );

  const showFormsSubareaMenu = useMemo(
    () => formsBreadcrumbIndex >= 0 && pathname.includes('/formularios'),
    [formsBreadcrumbIndex, pathname],
  );

  const documentsBreadcrumbIndex = useMemo(
    () => routes.findIndex((r) => r.value === DOCUMENTS_MODULE_ROUTE_VALUE),
    [routes],
  );

  const showDocumentsSubareaMenu = useMemo(
    () =>
      documentsBreadcrumbIndex >= 0 &&
      pathname === COMPANY_HOME_PATHNAME &&
      query.stage === CompanyActionEnum.DOCUMENTS_GROUP_PAGE,
    [documentsBreadcrumbIndex, pathname, query.stage],
  );

  return {
    getRoutePath,
    routes,
    companyBreadcrumbIndex,
    showCompanyAreaMenu,
    characterizationBreadcrumbIndex,
    showCharacterizationSubareaMenu,
    formsBreadcrumbIndex,
    showFormsSubareaMenu,
    documentsBreadcrumbIndex,
    showDocumentsSubareaMenu,
    companyId,
  };
};
