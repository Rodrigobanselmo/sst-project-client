import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { editorCommandSearchSx } from 'components/organisms/main/CompanyFlow/RiskCommandBar';
import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import { examRiskPresentationSx } from './exam-risk-presentation.styles';
import { coverageAiOpenOptions } from './exam-risk-ai-coverage-context.util';
import { buildCoverageExamAdoptionSeed } from './exam-risk-adoption.util';
import {
  cloneElement,
  FC,
  ReactElement,
  useEffect,
  useMemo,
  useState,
} from 'react';

import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import { Alert, Box, BoxProps, FormControlLabel, Switch } from '@mui/material';
import SCheckBox from 'components/atoms/SCheckBox';
import STooltip from 'components/atoms/STooltip';
import {
  STable,
  STableBody,
  STableHeader,
  STableHRow,
  STableRow,
} from 'components/atoms/STable';
import IconButtonRow from 'components/atoms/STable/components/Rows/IconButtonRow';
import TextIconRow from 'components/atoms/STable/components/Rows/TextIconRow';
import { FilterTagList } from 'components/atoms/STable/components/STableFilter/FilterTag/FilterTagList';
import { useFilterTable } from 'components/atoms/STable/components/STableFilter/hooks/useFilterTable';
import STablePagination from 'components/atoms/STable/components/STablePagination';
import STableSearch from 'components/atoms/STable/components/STableSearch';
import { STagRisk } from 'components/atoms/STagRisk';
import {
  brandIdentityToolbarAddSx,
  tableUtilityPillButtonProps,
  tableUtilityPillSx,
} from 'configs/theme/brand-identity-fill';
import { TableSortColumnHeader } from 'components/organisms/tables/common/TableSortColumnHeader';
import { examRiskFilterList } from 'components/organisms/tables/ExamsRiskTable/examRiskFilterList';
import STableTitle from 'components/atoms/STable/components/STableTitle';
import SText from 'components/atoms/SText';
import { CompanyFlowTableSection } from 'components/organisms/main/CompanyFlow/CompanyFlowTableSection';
import { initialExamRiskState } from 'components/organisms/modals/ModalEditExamRisk/hooks/useEditExams';
import { initialCompanySelectState } from 'components/organisms/modals/ModalSelectCompany';

import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import { persistKeys, usePersistedState } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';

import EditIcon from 'assets/icons/SEditIcon';
import { SExamIcon } from 'assets/icons/SExamIcon';

import { ModalEnum } from 'core/enums/modal.enums';
import { QueryEnum } from 'core/enums/query.enums';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import {
  TableCheckSelect,
  TableCheckSelectAll,
  useTableSelect,
} from 'core/hooks/useTableSelect';
import { useTableSearchAsync } from 'core/hooks/useTableSearchAsync';
import { useThrottle } from 'core/hooks/useThrottle';
import { ICompany } from 'core/interfaces/api/ICompany';
import { IExamToRisk } from 'core/interfaces/api/IExam';
import { IPcmsoExamDefaults } from 'core/interfaces/api/IPcmsoExamDefaults';
import { useMutBulkDeleteExamRisk } from 'core/services/hooks/mutations/checklist/exams/useMutBulkDeleteExamRisk/useMutBulkDeleteExamRisk';
import {
  IBulkExamRiskPatch,
  useMutBulkUpdateExamRisk,
} from 'core/services/hooks/mutations/checklist/exams/useMutBulkUpdateExamRisk/useMutBulkUpdateExamRisk';
import { useMutCopyExamRisk } from 'core/services/hooks/mutations/checklist/exams/useMutCopyExamRisk/useMutCopyExamRisk';
import { useMutUpdatePcmsoExamDefaults } from 'core/services/hooks/mutations/checklist/exams/useMutUpdatePcmsoExamDefaults/useMutUpdatePcmsoExamDefaults';
import { IQueryExam } from 'core/services/hooks/queries/useQueryExams/useQueryExams';
import { useQueryExamsRisk } from 'core/services/hooks/queries/useQueryExamsRisk/useQueryExamsRisk';
import { useQueryPcmsoExamDefaults } from 'core/services/hooks/queries/useQueryPcmsoExamDefaults/useQueryPcmsoExamDefaults';
import { queryClient } from 'core/services/queryClient';
import { getCompanyName } from 'core/utils/helpers/companyName';
import { mapPcmsoDefaultsToExamRisk } from 'core/utils/helpers/pcmsoExamDefaults';
import SFlex from 'components/atoms/SFlex';
import { SButton } from 'components/atoms/SButton';
import { ApplyExamRiskSuggestionsModal } from './ApplyExamRiskSuggestionsModal';
import { CompanyExamRiskAiSuggestionsModal } from './CompanyExamRiskAiSuggestionsModal';
import { BulkEditExamRiskModal } from './BulkEditExamRiskModal';
import { PcmsoExamDefaultsModal } from './PcmsoExamDefaultsModal';
import { CharacterizationStatusChip } from './CharacterizationStatusChip';
import { CoverageStatusChip } from './CoverageStatusChip';
import { ExamRiskCoverageDecisionBlocks } from './ExamRiskCoverageDecisionBlocks';
import { ExamRiskCoverageDetailDrawer } from './ExamRiskCoverageDetailDrawer';
import { ExamRiskCoverageSummaryCards } from './ExamRiskCoverageSummaryCards';
import { ExamRiskWorkspaceContextBanner } from './ExamRiskWorkspaceContextBanner';
import { LibraryStatusChip } from './LibraryStatusChip';
import { getExamAge, getExamPeriodic } from './exam-risk-display.util';
import { useFetchBrowseAllWorkspaces } from '@v2/services/enterprise/workspace/browse-all-workspaces/hooks/useFetchBrowseAllWorkspaces';
import {
  buildDecisionCountsFromItems,
  matchesCoverageFilter,
  type ExamRiskCoverageFilter,
} from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage-decision.util';
import { companyExamRiskCoverageQueryKeys } from '@v2/services/medicine/company-exam-risk-coverage/hooks/company-exam-risk-coverage.query-keys';
import { useFetchCompanyExamRiskCoverage } from '@v2/services/medicine/company-exam-risk-coverage/hooks/useFetchCompanyExamRiskCoverage';
import {
  CompanyExamRiskCoverageStatusEnum,
  type ICompanyExamRiskCoverageItem,
} from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage.types';
import { useFetchExamRiskLinkStatus } from '@v2/services/medicine/company-exam-risk-link-status/hooks/useFetchExamRiskLinkStatus';
import { refetchExamRiskLinkStatusQueries } from '@v2/services/medicine/company-exam-risk-link-status/hooks/refetch-exam-risk-link-status';
import type { IExamRiskLinkStatusItem } from '@v2/services/medicine/company-exam-risk-link-status/company-exam-risk-link-status.types';
import {
  buildExamRiskStatusBannerParts,
  canShowApplyRecommendedExams,
  hasExamRiskStatusBannerWarnings,
  isExamRiskLinkPending,
  resolveApplyRecommendedExams,
} from '@v2/services/medicine/company-exam-risk-link-status/pcmso-link-status-display.util';
import { useQueryClient as useTanstackQueryClient } from '@tanstack/react-query';
const isCoveragePendingStatus = (
  status: CompanyExamRiskCoverageStatusEnum | undefined,
) =>
  status === CompanyExamRiskCoverageStatusEnum.MISSING_RECOMMENDED_EXAMS ||
  status === CompanyExamRiskCoverageStatusEnum.MIXED ||
  status === CompanyExamRiskCoverageStatusEnum.LOCAL_ONLY;

const formatWorkspaceContextLabel = (
  workspace?: {
    name?: string | null;
    abbreviation?: string | null;
  } | null,
) => {
  if (!workspace?.name?.trim()) return null;
  const name = workspace.name.trim();
  const abbreviation = workspace.abbreviation?.trim();
  return abbreviation ? `${name} — ${abbreviation}` : name;
};

const PERIODICITY_LEGEND =
  'A = Admissional · P = Periódico · M = Mudança · R = Retorno · D = Demissional';
const SEX_LEGEND = 'M = Masculino · F = Feminino';

const renderLegendCell = (text: string, tooltip?: string) => {
  const cell = <TextIconRow clickable text={text} />;

  if (!tooltip) return cell;

  return (
    <STooltip
      title={tooltip}
      minLength={0}
      withWrapper
      placement="top"
      boxProps={{ sx: { width: '100%', height: '100%' } }}
    >
      {cell}
    </STooltip>
  );
};

export { getExamAge, getExamPeriodic } from './exam-risk-display.util';
import {
  formatExamRiskQualitativeDegreeLabel,
  formatExamRiskQuantitativeDegreeLabel,
} from 'core/utils/helpers/exam-risk-degree-display.util';

type ApplySuggestionsContext = {
  riskId: string;
  riskName: string;
  riskType?: string;
  riskEsocialCode?: string | null;
  missingExams: IExamRiskLinkStatusItem['missingRecommendedExams'];
};

type AiSuggestionsContext = {
  riskId: string;
  riskName: string;
  riskType?: string;
  riskSubTypes?: { id: number; name: string }[];
  riskCas?: string | null;
  riskEsocialCode?: string | null;
  mode?: 'SUGGEST' | 'REVIEW';
  autoStart?: boolean;
};

type ExamRiskColumnKey =
  | 'RISK'
  | 'RISK_TYPE'
  | 'EXAM'
  | 'LIBRARY_STATUS'
  | 'COVERAGE_STATUS'
  | 'PERIODICITY'
  | 'SEX'
  | 'AGE'
  | 'VALIDITY'
  | 'CONSIDER_DAYS'
  | 'MIN_QUALITATIVE'
  | 'MIN_QUANTITATIVE';

type SortField = 'risk' | 'exam' | 'validity' | 'type';

type ColumnDef = {
  key: ExamRiskColumnKey;
  label: string;
  width: string;
  sortField?: SortField;
  justify?: string;
};

const COLUMN_DEFS: ColumnDef[] = [
  {
    key: 'RISK_TYPE',
    label: 'Tipo do fator de risco',
    width: 'minmax(160px, 1.4fr)',
    sortField: 'type',
  },
  {
    key: 'RISK',
    label: 'Fator de risco',
    width: 'minmax(250px, 5fr)',
    sortField: 'risk',
  },
  {
    key: 'EXAM',
    label: 'Exame',
    width: 'minmax(150px, 5fr)',
    sortField: 'exam',
  },
  { key: 'PERIODICITY', label: 'Periodicidade', width: '120px' },
  { key: 'SEX', label: 'Sexo', width: '55px' },
  { key: 'AGE', label: 'Faixa etária', width: '135px' },
  {
    key: 'VALIDITY',
    label: 'Periodicidade (meses)',
    width: '130px',
    sortField: 'validity',
    justify: 'center',
  },
  {
    key: 'CONSIDER_DAYS',
    label: 'Considerar (dias)',
    width: '120px',
    justify: 'center',
  },
  { key: 'MIN_QUALITATIVE', label: 'Qualitativo mínimo', width: '130px' },
  { key: 'MIN_QUANTITATIVE', label: 'Quantitativo mínimo', width: '130px' },
];

export const ExamsRiskTable: FC<
  { children?: any } & BoxProps & {
      hideTitle?: boolean;
      polished?: boolean;
      rowsPerPage?: number;
      onSelectData?: (company: IExamToRisk) => void;
      selectedData?: IExamToRisk[];
      query?: IQueryExam;
      companyFlowSticky?: boolean;
      companyFlowBelowTabs?: boolean;
      enableBulkActions?: boolean;
      showPcmsoStatus?: boolean;
      workspaceId?: string;
      /** Precomputed label from parent (name — abbreviation). */
      workspaceLabel?: string | null;
      /** When true, characterization filter is "Todos os estabelecimentos". */
      isAllEstablishments?: boolean;
    }
> = ({
  hideTitle = false,
  polished = false,
  rowsPerPage,
  onSelectData,
  selectedData,
  query,
  companyFlowSticky = false,
  companyFlowBelowTabs = false,
  enableBulkActions = false,
  showPcmsoStatus = false,
  workspaceId,
  workspaceLabel: workspaceLabelProp,
  isAllEstablishments = false,
}) => {
  const { handleSearchChange, search, page, setPage } = useTableSearchAsync();
  const filterProps = useFilterTable(undefined, {
    setPage,
  });
  const [sort, setSort] = useState<{
    field: SortField;
    order: 'asc' | 'desc';
  } | null>(null);
  const [severitySort, setSeveritySort] = useState<'asc' | 'desc' | null>(null);
  const [showPendingOnly, setShowPendingOnly] = useState(false);
  const [coverageFilter, setCoverageFilter] =
    useState<ExamRiskCoverageFilter>('analyzed');
  const [showCoveragePendingOnly, setShowCoveragePendingOnly] = useState(false);
  const [coverageDetailRiskId, setCoverageDetailRiskId] = useState<
    string | null
  >(null);
  const [hiddenColumns, setHiddenColumns] = usePersistedState<
    Record<string, boolean>
  >(persistKeys.COLUMNS_EXAM_RISK, {});
  const { pageLimit, pageSizeOptions, createPageSizeChangeHandler } =
    useTablePageLimit(undefined, persistKeys.LIMIT_EXAM_RISK);

  const isSelect = !!onSelectData;
  const effectiveLimit = rowsPerPage ?? pageLimit;
  const examRiskFilters = useMemo(() => {
    const asArray = (value: unknown): string[] | undefined =>
      Array.isArray(value) && value.length ? value.map(String) : undefined;

    return {
      riskTypes: asArray(filterProps.filtersQuery.riskTypes),
      riskNames: asArray(filterProps.filtersQuery.riskNames),
      examNames: asArray(filterProps.filtersQuery.examNames),
      periodicity: asArray(filterProps.filtersQuery.periodicity),
      sex: asArray(filterProps.filtersQuery.sex),
      ageRange: asArray(filterProps.filtersQuery.ageRange),
    };
  }, [filterProps.filtersQuery]);

  const {
    orderBy: _ignoredOrderBy,
    orderByDirection: _ignoredOrderDir,
    ...restQuery
  } = (query ?? {}) as Record<string, unknown>;

  const {
    data: exams,
    isLoading: loadExams,
    isError,
    count,
    companyId,
    isFetching,
    isRefetching,
    refetch,
  } = useQueryExamsRisk(
    page,
    {
      search,
      workspaceId,
      ...restQuery,
      ...(examRiskFilters.riskTypes
        ? { riskTypes: examRiskFilters.riskTypes }
        : {}),
      ...(examRiskFilters.riskNames
        ? { riskNames: examRiskFilters.riskNames }
        : {}),
      ...(examRiskFilters.examNames
        ? { examNames: examRiskFilters.examNames }
        : {}),
      ...(examRiskFilters.periodicity
        ? { periodicity: examRiskFilters.periodicity }
        : {}),
      ...(examRiskFilters.sex ? { sex: examRiskFilters.sex } : {}),
      ...(examRiskFilters.ageRange
        ? { ageRange: examRiskFilters.ageRange }
        : {}),
      ...(sort ? { orderBy: sort.field, orderByDirection: sort.order } : {}),
    },
    effectiveLimit,
  );

  const linkIds = useMemo(
    () => (exams?.length ? exams.map((exam) => exam.id).join(',') : undefined),
    [exams],
  );

  const {
    data: pcmsoStatusData,
    isLoading: loadPcmsoStatus,
    isError: pcmsoStatusError,
  } = useFetchExamRiskLinkStatus(
    {
      companyId: companyId || '',
      workspaceId,
      linkIds,
      onlyPcmso: true,
      includeSummary: true,
    },
    showPcmsoStatus && Boolean(companyId),
  );

  const {
    data: coverageData,
    isLoading: loadCoverage,
    isError: coverageError,
    isFetching: fetchingCoverage,
  } = useFetchCompanyExamRiskCoverage(
    {
      companyId: companyId || '',
      workspaceId,
      page: 1,
      limit: 500,
      onlyPcmso: true,
    },
    showPcmsoStatus && Boolean(companyId),
  );

  const { workspaces: browseWorkspaces, isLoadingAllWorkspaces } =
    useFetchBrowseAllWorkspaces({
      companyId: companyId || '',
    });

  const workspaceContextLabel = useMemo(() => {
    if (workspaceLabelProp) return workspaceLabelProp;
    if (!workspaceId) return null;
    const fromBrowse = browseWorkspaces?.results?.find(
      (workspace) => workspace.id === workspaceId,
    );
    return formatWorkspaceContextLabel(
      fromBrowse
        ? {
            name: fromBrowse.name,
            abbreviation: (fromBrowse as { abbreviation?: string | null })
              .abbreviation,
          }
        : null,
    );
  }, [browseWorkspaces?.results, workspaceId, workspaceLabelProp]);

  // Reset the link page and coverage drawer when the scope changes.
  useEffect(() => {
    setCoverageDetailRiskId(null);
    setPage(1);
  }, [companyId, workspaceId, setPage]);

  const coverageMatchesCurrentWorkspace =
    !showPcmsoStatus ||
    coverageData == null ||
    (coverageData.meta.companyId === companyId &&
      (coverageData.meta.workspaceId || undefined) ===
        (workspaceId || undefined));

  const coverageSummaryForUi = coverageMatchesCurrentWorkspace
    ? coverageData?.summary
    : undefined;
  const coverageItemsForUi = coverageMatchesCurrentWorkspace
    ? coverageData?.items
    : undefined;
  const isCoverageScopeLoading =
    loadCoverage || (fetchingCoverage && !coverageMatchesCurrentWorkspace);

  const decisionCounts = useMemo(
    () =>
      buildDecisionCountsFromItems(
        coverageItemsForUi ?? [],
        coverageSummaryForUi,
      ),
    [coverageItemsForUi, coverageSummaryForUi],
  );

  const selectedCoverageItems = useMemo(
    () =>
      (coverageItemsForUi ?? []).filter((item) =>
        matchesCoverageFilter(item, coverageFilter),
      ),
    [coverageItemsForUi, coverageFilter],
  );

  const coverageByRiskId = useMemo(() => {
    const map = new Map<string, ICompanyExamRiskCoverageItem>();
    coverageItemsForUi?.forEach((item) => map.set(item.riskId, item));
    return map;
  }, [coverageItemsForUi]);

  const statusByLinkId = useMemo(() => {
    const map = new Map<number, IExamRiskLinkStatusItem>();
    pcmsoStatusData?.items.forEach((item) => map.set(item.linkId, item));
    return map;
  }, [pcmsoStatusData]);

  const statusByRiskExamKey = useMemo(() => {
    const map = new Map<string, IExamRiskLinkStatusItem>();
    pcmsoStatusData?.items.forEach((item) => {
      map.set(`${item.riskId}:${item.examId}`, item);
    });
    return map;
  }, [pcmsoStatusData]);

  const getStatusItemForRow = (row: IExamToRisk) =>
    statusByLinkId.get(row.id) ??
    statusByRiskExamKey.get(`${row.riskId}:${row.examId}`);

  const missingExamsByRiskId = useMemo(() => {
    const map = new Map<
      string,
      IExamRiskLinkStatusItem['missingRecommendedExams']
    >();

    pcmsoStatusData?.items.forEach((item) => {
      if (!item.missingRecommendedExams?.length) return;

      const current = map.get(item.riskId) ?? [];
      if (item.missingRecommendedExams.length >= current.length) {
        map.set(item.riskId, item.missingRecommendedExams);
      }
    });

    return map;
  }, [pcmsoStatusData]);

  const applyRecommendedExamsContext = useMemo(
    () => ({
      missingExamsByRiskId,
    }),
    [missingExamsByRiskId],
  );

  const columnDefs = useMemo(() => {
    if (!showPcmsoStatus) return COLUMN_DEFS;
    const examIndex = COLUMN_DEFS.findIndex((def) => def.key === 'EXAM');
    const next = [...COLUMN_DEFS];
    next.splice(
      examIndex + 1,
      0,
      {
        key: 'LIBRARY_STATUS',
        label: 'Na Biblioteca?',
        width: '140px',
      },
      {
        key: 'COVERAGE_STATUS',
        label: 'Cobertura do risco',
        width: '170px',
      },
    );
    return next;
  }, [showPcmsoStatus]);

  const columnsConfig = useMemo(
    () => columnDefs.map(({ key, label }) => ({ value: key, label })),
    [columnDefs],
  );

  const displayExams = useMemo(() => {
    let rows = [...(exams ?? [])];

    if (showPcmsoStatus && showPendingOnly) {
      rows = rows.filter((row) =>
        isExamRiskLinkPending(getStatusItemForRow(row)),
      );
    }

    if (showPcmsoStatus && showCoveragePendingOnly) {
      rows = rows.filter((row) =>
        isCoveragePendingStatus(
          coverageByRiskId.get(row.riskId)?.coverageStatus,
        ),
      );
    }

    if (showPcmsoStatus && severitySort) {
      rows.sort((left, right) => {
        const leftOrder =
          getStatusItemForRow(left)?.severityOrder ?? Number.MAX_SAFE_INTEGER;
        const rightOrder =
          getStatusItemForRow(right)?.severityOrder ?? Number.MAX_SAFE_INTEGER;
        return severitySort === 'asc'
          ? leftOrder - rightOrder
          : rightOrder - leftOrder;
      });
    }

    return rows;
  }, [
    exams,
    showPcmsoStatus,
    showPendingOnly,
    showCoveragePendingOnly,
    severitySort,
    statusByLinkId,
    statusByRiskExamKey,
    coverageByRiskId,
  ]);

  const { onStackOpenModal } = useModal();
  const copyExamMutation = useMutCopyExamRisk();
  const bulkUpdateMutation = useMutBulkUpdateExamRisk();
  const bulkDeleteMutation = useMutBulkDeleteExamRisk();
  const { preventWarn, preventDelete } = usePreventAction();

  const { data: pcmsoDefaults } = useQueryPcmsoExamDefaults(
    companyId,
    !isSelect,
  );
  const pcmsoDefaultsMutation = useMutUpdatePcmsoExamDefaults();
  const [pcmsoDefaultsOpen, setPcmsoDefaultsOpen] = useState(false);
  const [applySuggestionsOpen, setApplySuggestionsOpen] = useState(false);
  const [applySuggestionsContext, setApplySuggestionsContext] =
    useState<ApplySuggestionsContext | null>(null);
  const [aiSuggestionsOpen, setAiSuggestionsOpen] = useState(false);
  const [aiSuggestionsContext, setAiSuggestionsContext] =
    useState<AiSuggestionsContext | null>(null);

  // Close contextual panels when establishment changes.
  useEffect(() => {
    setApplySuggestionsOpen(false);
    setApplySuggestionsContext(null);
    setAiSuggestionsOpen(false);
    setAiSuggestionsContext(null);
  }, [companyId, workspaceId]);

  const isBulkMode = enableBulkActions && !isSelect;
  const {
    selectedData: selectedIds,
    onToggleSelected,
    onToggleAll,
    onIsSelected,
    setSelectedData: setSelectedIds,
  } = useTableSelect();

  // Edição em lote só pode atuar sobre vínculos da própria empresa. Vínculos
  // herdados/contratante (companyId diferente) não são editáveis em lote —
  // a API os ignora, então impedimos a seleção para evitar alteração parcial
  // silenciosa. Caso a linha não traga companyId, tratamos como editável
  // (comportamento legado) para não bloquear a empresa atual.
  const isRowEditable = (row: IExamToRisk) =>
    !row.companyId || row.companyId === companyId;

  const editablePageIds = (exams ?? [])
    .filter((exam) => isRowEditable(exam))
    .map((exam) => exam.id);
  const isAllPageSelected =
    editablePageIds.length > 0 &&
    editablePageIds.every((id) => onIsSelected(id));
  const [bulkEditOpen, setBulkEditOpen] = useState(false);

  const onPageSizeChange = createPageSizeChangeHandler((patch) => {
    if (patch.page) setPage(patch.page);
  });

  const onSort = (field: SortField, order: 'asc' | 'desc') => {
    setSeveritySort(null);
    setSort({ field, order });
    setPage(1);
  };

  const onHideColumn = (key: ExamRiskColumnKey) => {
    setHiddenColumns((prev) => ({ ...prev, [key]: true }));
  };

  const onClearTablePreferences = () => {
    setSort(null);
    setSeveritySort(null);
    setHiddenColumns({});
    filterProps.clearFilter();
    setPage(1);
  };

  const onToggleSeveritySort = () => {
    setSort(null);
    setSeveritySort((prev) => {
      if (!prev) return 'asc';
      if (prev === 'asc') return 'desc';
      return null;
    });
  };

  const isHidden = (key: ExamRiskColumnKey) =>
    key in hiddenColumns ? hiddenColumns[key] : false;

  const visibleDefs = columnDefs.filter((def) => !isHidden(def.key));

  const onImportExams = () => {
    onStackOpenModal(ModalEnum.COMPANY_SELECT, {
      title: 'Selecione a Empresa que deseja copiar os exames',
      onSelect: (companySelected: ICompany) => {
        preventWarn(
          <SText color="text.primary" textAlign={'justify'}>
            Você tem certeza que deseja importar toda a relação de Exame e
            riscos da empresa <b>{getCompanyName(companySelected)}</b>
            <SText
              color="text.primary"
              fontSize={13}
              mt={6}
              textAlign={'justify'}
            >
              Exames que já estão presentes na tabela atual serão ignorados na
              importação (Caso já possua um exame de &quot;Audiometria&quot;
              vinculado ao Ruído, ele não será considerado na importação caso a
              outra empresa possua)
            </SText>
          </SText>,
          () =>
            copyExamMutation.mutateAsync({
              companyId,
              fromCompanyId: companySelected.id,
            }),
          { confirmText: 'Importar', tag: 'add' },
        );
      },
    } as Partial<typeof initialCompanySelectState>);
  };

  const onAddExam = () => {
    // Novo vínculo abre pré-preenchido com os padrões de PCMSO da empresa.
    // Empresa sem configuração → patch vazio → mantém o comportamento atual.
    onStackOpenModal(ModalEnum.EXAM_RISK, {
      ...(mapPcmsoDefaultsToExamRisk(pcmsoDefaults) as object),
    } as typeof initialExamRiskState);
  };

  const onSavePcmsoDefaults = async (defaults: IPcmsoExamDefaults) => {
    await pcmsoDefaultsMutation.mutateAsync({ ...defaults, companyId });
    setPcmsoDefaultsOpen(false);
  };

  const onEditExam = (exam: IExamToRisk, onSaved?: () => void) => {
    onStackOpenModal(ModalEnum.EXAM_RISK, {
      ...(exam as any),
      ...(onSaved ? { callback: onSaved } : {}),
    } as typeof initialExamRiskState);
  };

  const onSelectRow = (exam: IExamToRisk) => {
    if (isSelect) {
      onSelectData(exam);
    } else onEditExam(exam);
  };

  const tanstackQueryClient = useTanstackQueryClient();

  const onRefetchExams = () => {
    refetch();
    queryClient.invalidateQueries([QueryEnum.EXAMS_RISK_DATA]);
    queryClient.invalidateQueries([QueryEnum.EXAMS_RISK]);
    void refetchExamRiskLinkStatusQueries();
    void tanstackQueryClient.invalidateQueries({
      queryKey: companyExamRiskCoverageQueryKeys.all(),
    });
  };
  const onRefetchThrottle = useThrottle(onRefetchExams, 1000);

  const onOpenApplySuggestions = (statusItem: IExamRiskLinkStatusItem) => {
    const missingExams = resolveApplyRecommendedExams(
      statusItem,
      applyRecommendedExamsContext,
    );

    if (!missingExams.length) return;

    setApplySuggestionsContext({
      riskId: statusItem.riskId,
      riskName: statusItem.risk.name,
      riskType: statusItem.risk.type,
      missingExams,
    });
    setApplySuggestionsOpen(true);
  };

  const onOpenAiSuggestions = (context: AiSuggestionsContext) => {
    setAiSuggestionsContext(context);
    setAiSuggestionsOpen(true);
  };

  const onCloseAiSuggestions = () => {
    setAiSuggestionsOpen(false);
    setAiSuggestionsContext(null);
  };

  const onOpenAdoptFromCoverage = (item: ICompanyExamRiskCoverageItem) => {
    const missingExams = item.missingRecommendedExams.map((exam) => ({
      examId: exam.examId,
      examName: exam.examName,
    }));
    if (!missingExams.length) return;

    setApplySuggestionsContext({
      riskId: item.riskId,
      riskName: item.riskName,
      riskType: item.riskGroup.id,
      missingExams,
    });
    setApplySuggestionsOpen(true);
  };

  const onConfigureManuallyFromCoverage = (
    item: ICompanyExamRiskCoverageItem,
    onSaved?: () => void,
  ) => {
    onStackOpenModal(ModalEnum.EXAM_RISK, {
      ...(mapPcmsoDefaultsToExamRisk(pcmsoDefaults) as object),
      ...(onSaved
        ? {
            id: 0,
            examId: 0,
            exam: initialExamRiskState.exam,
            callback: onSaved,
          }
        : {}),
      riskId: item.riskId,
      risk: {
        id: item.riskId,
        name: item.riskName,
        type: item.riskGroup.id,
      },
    } as unknown as typeof initialExamRiskState);
  };

  const onReviewCoverageWithAi = (item: ICompanyExamRiskCoverageItem) => {
    onOpenAiSuggestions({
      ...coverageAiOpenOptions(item),
      riskId: item.riskId,
      riskName: item.riskName,
      riskType: item.riskGroup.id,
      riskSubTypes: item.riskSubgroup
        ? [
            {
              id: Number(item.riskSubgroup.id) || 0,
              name: item.riskSubgroup.name,
            },
          ]
        : undefined,
    });
  };

  const onCloseApplySuggestions = () => {
    setApplySuggestionsOpen(false);
    setApplySuggestionsContext(null);
  };

  const onClearSelection = () => setSelectedIds([]);

  const onConfirmBulkEdit = async (patch: IBulkExamRiskPatch) => {
    if (selectedIds.length === 0) return;
    await bulkUpdateMutation.mutateAsync({
      ids: selectedIds,
      patch,
      companyId,
    });
    setBulkEditOpen(false);
    onClearSelection();
    onRefetchThrottle();
  };

  const onBulkDelete = () => {
    if (selectedIds.length === 0) return;
    preventDelete(
      async () => {
        await bulkDeleteMutation.mutateAsync({ ids: selectedIds, companyId });
        onClearSelection();
        onRefetchThrottle();
      },
      `Você tem certeza que deseja remover ${selectedIds.length} vínculo(s) selecionado(s)? Esta ação não pode ser desfeita.`,
      { confirmText: 'Remover' },
    );
  };

  const tableColumns = `${isBulkMode ? '40px ' : selectedData ? '15px ' : ''}${visibleDefs
    .map((def) => def.width)
    .join(' ')} ${showPcmsoStatus ? '108px' : '80px'}`;

  const pageIntro = (
    <>
      {!isSelect && hideTitle && (
        <SText color="text.secondary" fontSize={12} mb={4}>
          Aqui você pode relacionar exames a riscos específicos.
        </SText>
      )}
      {!isSelect && !hideTitle && (
        <STableTitle
          subtitle={
            <>
              Aqui você pode relacionar exames a riscos especificos
              <SText color="text.primary" fontSize={11}>
                (Exemplo: Todos os cargos que possuirem o risco de Ruído e o
                exame de Audiometria estiver vinculado, todos os empregados
                terão que realizar tal exame)
              </SText>
            </>
          }
          icon={SExamIcon}
        >
          Exames
        </STableTitle>
      )}
      {showPcmsoStatus && !isSelect && (
        <ExamRiskWorkspaceContextBanner
          workspaceLabel={workspaceContextLabel}
          isAllEstablishments={isAllEstablishments}
          isLoading={
            !isAllEstablishments &&
            Boolean(workspaceId) &&
            isLoadingAllWorkspaces &&
            !workspaceContextLabel
          }
        />
      )}
      {showPcmsoStatus && !isSelect && (
        <ExamRiskCoverageSummaryCards
          activeFilter={coverageFilter}
          onFilterChange={setCoverageFilter}
          counts={decisionCounts}
          isLoading={isCoverageScopeLoading}
          establishmentScoped={!isAllEstablishments}
        />
      )}
      {showPcmsoStatus &&
        !isSelect &&
        coverageMatchesCurrentWorkspace &&
        (coverageData?.meta.truncated ||
          (coverageData && coverageData.count > coverageData.items.length)) && (
          <Alert severity="warning" sx={{ mt: 1, mb: 1 }}>
            {coverageData?.meta.truncationMessage ||
              'A listagem disponível está limitada.'}{' '}
            Os registros carregados não representam necessariamente todos os
            riscos do estabelecimento. Os filtros atuam somente sobre os dados
            disponíveis.
          </Alert>
        )}
      {showPcmsoStatus && coverageError && !isCoverageScopeLoading && (
        <Alert severity="warning" sx={{ mt: 1, mb: 1, py: 0.5 }}>
          <SText color="text.primary" fontSize={12}>
            Não foi possível carregar a cobertura das recomendações por risco.
            Tente recarregar os dados no detalhamento dos vínculos de exames.
          </SText>
        </Alert>
      )}
    </>
  );

  const tableChrome = (
    <>
      {(!showPcmsoStatus || isSelect) && pageIntro}
      {showPcmsoStatus && !isSelect && (
        <SText fontSize={12} color="text.secondary" mb={1}>
          Pesquisa, filtros e operações abaixo se aplicam somente aos vínculos
          de exames.
        </SText>
      )}
      <STableSearch
        autoFocus={false}
        commandActions={polished}
        sx={
          polished
            ? editorCommandSearchSx
            : {
                '&&': { borderRadius: '999px' },
                '&& .MuiOutlinedInput-root, && .MuiOutlinedInput-notchedOutline':
                  {
                    borderRadius: '999px',
                  },
              }
        }
        onAddClick={onAddExam}
        onExportClick={onImportExams}
        onChange={(e) => handleSearchChange(e.target.value)}
        loadingReload={loadExams || isFetching || isRefetching}
        onReloadClick={onRefetchThrottle}
        identitySquareActions={!polished}
        pinToolbarWithFilter
        filterButtonSx={polished ? undefined : tableUtilityPillSx}
        filterProps={{
          filters: examRiskFilterList,
          ...filterProps,
          polished,
          title: 'Filtrar riscos e exames',
        }}
        toolbarBeforeFilter={
          <STableColumnsButton
            showLabel
            columns={columnsConfig}
            hiddenColumns={hiddenColumns}
            setHiddenColumns={setHiddenColumns}
            rounded={polished}
            tableButtonProps={
              polished ? { command: true } : tableUtilityPillButtonProps
            }
          />
        }
        toolbarAfterReload={
          <>
            {!isSelect && (
              <Box ml={2}>
                {polished ? (
                  <SActionButton
                    appearance="command"
                    startIcon={<SExamIcon />}
                    onClick={() => setPcmsoDefaultsOpen(true)}
                  >
                    Padrões de PCMSO
                  </SActionButton>
                ) : (
                  <SButton
                    variant="outlined"
                    onClick={() => setPcmsoDefaultsOpen(true)}
                    sx={{
                      ...brandIdentityToolbarAddSx,
                      width: 'auto',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Padrões de PCMSO
                  </SButton>
                )}
              </Box>
            )}
            {showPcmsoStatus && !isSelect && (
              <Box
                ml={2}
                display="flex"
                gap={8}
                flexWrap="wrap"
                alignItems="center"
              >
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={showPendingOnly}
                      onChange={(event) =>
                        setShowPendingOnly(event.target.checked)
                      }
                    />
                  }
                  label={
                    <SText
                      color="text.primary"
                      fontSize={12}
                      whiteSpace="nowrap"
                    >
                      Mostrar só pendências do vínculo
                    </SText>
                  }
                  sx={{ mr: 0 }}
                />
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={showCoveragePendingOnly}
                      onChange={(event) =>
                        setShowCoveragePendingOnly(event.target.checked)
                      }
                    />
                  }
                  label={
                    <SText
                      color="text.primary"
                      fontSize={12}
                      whiteSpace="nowrap"
                    >
                      Mostrar somente pendências de cobertura
                    </SText>
                  }
                  sx={{ mr: 0 }}
                />
              </Box>
            )}
          </>
        }
      />
      <FilterTagList filterProps={filterProps} />
      {showPcmsoStatus && !isSelect && pcmsoStatusData?.summary && (
        <Alert
          severity={
            hasExamRiskStatusBannerWarnings(pcmsoStatusData)
              ? 'warning'
              : 'info'
          }
          sx={{ mt: 1, mb: 1, py: 0.5 }}
        >
          <SText color="text.primary" fontSize={12}>
            {buildExamRiskStatusBannerParts(pcmsoStatusData).join(' · ')}
          </SText>
        </Alert>
      )}
      {showPcmsoStatus && pcmsoStatusError && (
        <Alert severity="warning" sx={{ mt: 2, mb: 1, py: 0.5 }}>
          <SText color="text.primary" fontSize={12}>
            Não foi possível carregar o status PCMSO desta página.
          </SText>
        </Alert>
      )}
      {isBulkMode && selectedIds.length > 0 && (
        <SFlex
          align="center"
          gap={8}
          mt={2}
          mb={1}
          sx={{
            backgroundColor: 'transparent',
            borderRadius: 1,
            px: 6,
            py: 3,
            flexWrap: 'wrap',
          }}
        >
          <SText color="text.primary" fontSize={14} fontWeight={600}>
            {selectedIds.length} selecionado(s)
          </SText>
          <SButton
            xsmall
            variant="contained"
            onClick={() => setBulkEditOpen(true)}
            sx={{ width: 'auto' }}
          >
            Editar em lote
          </SButton>
          <SButton
            xsmall
            variant="outlined"
            color="error"
            loading={bulkDeleteMutation.isLoading}
            onClick={onBulkDelete}
            sx={{ width: 'auto' }}
          >
            Remover selecionados
          </SButton>
          <SButton
            xsmall
            variant="text"
            onClick={onClearSelection}
            sx={{ width: 'auto' }}
          >
            Limpar seleção
          </SButton>
        </SFlex>
      )}
    </>
  );

  const tableHeader = (
    <STableHeader
      sx={{
        borderBottom: '2px solid',
        borderColor: 'divider',
        py: 6,
        '& .MuiTypography-root': { color: 'text.primary', fontWeight: 700 },
      }}
    >
      {isBulkMode ? (
        <STableHRow>
          <TableCheckSelectAll
            isSelected={isAllPageSelected}
            onToggleAll={() => onToggleAll(editablePageIds)}
          />
        </STableHRow>
      ) : (
        selectedData && <STableHRow></STableHRow>
      )}
      {visibleDefs.map((def) =>
        def.key === 'LIBRARY_STATUS' ? (
          <STableHRow
            key={def.key}
            sx={{ cursor: 'pointer', userSelect: 'none' }}
            onClick={onToggleSeveritySort}
          >
            {def.label}
            {!severitySort && (
              <UnfoldMoreIcon
                sx={{ fontSize: 14, ml: 0.5, color: 'grey.400' }}
              />
            )}
            {severitySort === 'asc' && (
              <ArrowUpwardIcon
                sx={{ fontSize: 14, ml: 0.5, color: 'primary.main' }}
              />
            )}
            {severitySort === 'desc' && (
              <ArrowDownwardIcon
                sx={{ fontSize: 14, ml: 0.5, color: 'primary.main' }}
              />
            )}
          </STableHRow>
        ) : (
          <TableSortColumnHeader<SortField>
            key={def.key}
            label={def.label}
            sortField={def.sortField}
            activeSort={sort}
            justifyContent={def.justify as any}
            onSort={onSort}
            onHideColumn={() => onHideColumn(def.key)}
            onClearTable={onClearTablePreferences}
          />
        ),
      )}
      <STableHRow justifyContent="center">Ações</STableHRow>
    </STableHeader>
  );

  const renderCell = (
    def: ColumnDef,
    row: IExamToRisk,
  ): ReactElement | null => {
    switch (def.key) {
      case 'RISK': {
        const riskName = row.risk?.name || '-';

        if (!showPcmsoStatus) {
          return (
            <TextIconRow
              clickable
              text={riskName}
              lineNumber={2}
              tooltipTitle={riskName}
              tooltipProps={{ minLength: 0 }}
            />
          );
        }

        const statusItem = getStatusItemForRow(row);

        return (
          <TextIconRow
            clickable
            sx={{ minWidth: 0, width: '100%' }}
            tooltipTitle={riskName}
            tooltipProps={{ minLength: 0 }}
          >
            <SFlex align="center" gap={1} sx={{ minWidth: 0, width: '100%' }}>
              <Box onClick={(event) => event.stopPropagation()}>
                <CharacterizationStatusChip
                  statusItem={statusItem}
                  loading={loadPcmsoStatus}
                />
              </Box>
              <SText
                color="text.primary"
                fontSize={12}
                lineNumber={2}
                className="table-row-text"
                sx={{ minWidth: 0, flex: 1 }}
              >
                {riskName}
              </SText>
            </SFlex>
          </TextIconRow>
        );
      }
      case 'RISK_TYPE':
        return row.risk ? (
          <STagRisk
            appearance={polished ? 'glass' : 'solid'}
            hideRiskName
            riskFactor={row.risk}
          />
        ) : (
          <TextIconRow clickable text="-" />
        );
      case 'EXAM':
        return <TextIconRow clickable text={row.exam?.name || '-'} />;
      case 'LIBRARY_STATUS': {
        const statusItem = getStatusItemForRow(row);
        return (
          <Box onClick={(event) => event.stopPropagation()}>
            <LibraryStatusChip
              statusItem={statusItem}
              loading={loadPcmsoStatus}
              applyRecommendedExamsContext={applyRecommendedExamsContext}
            />
          </Box>
        );
      }
      case 'COVERAGE_STATUS': {
        const coverageItem = coverageByRiskId.get(row.riskId);
        return (
          <Box onClick={(event) => event.stopPropagation()}>
            <CoverageStatusChip
              item={coverageItem}
              loading={isCoverageScopeLoading}
              onClick={() => setCoverageDetailRiskId(row.riskId)}
            />
          </Box>
        );
      }
      case 'PERIODICITY':
        return renderLegendCell(
          getExamPeriodic(row).text || '-',
          PERIODICITY_LEGEND,
        );
      case 'SEX': {
        const sexText =
          (row.isMale ? 'M' : '') + (row.isFemale ? ' F' : '') || '-';
        return renderLegendCell(
          sexText,
          sexText === '-' ? undefined : SEX_LEGEND,
        );
      }
      case 'AGE': {
        const ageText = getExamAge(row) || '-';
        return renderLegendCell(
          ageText,
          ageText === 'todas' ? 'todas as faixas etárias' : undefined,
        );
      }
      case 'VALIDITY':
        return (
          <TextIconRow
            clickable
            justifyContent="center"
            text={
              row?.validityInMonths ? row?.validityInMonths + ' meses' : '-'
            }
          />
        );
      case 'CONSIDER_DAYS':
        return (
          <TextIconRow
            clickable
            justifyContent="center"
            text={
              row?.considerBetweenDays ? String(row.considerBetweenDays) : '-'
            }
          />
        );
      case 'MIN_QUALITATIVE':
        return (
          <TextIconRow
            clickable
            text={formatExamRiskQualitativeDegreeLabel(row?.minRiskDegree)}
          />
        );
      case 'MIN_QUANTITATIVE':
        return (
          <TextIconRow
            clickable
            text={formatExamRiskQuantitativeDegreeLabel(
              row?.minRiskDegreeQuantity,
              row?.risk,
            )}
          />
        );
      default:
        return null;
    }
  };

  const tableBody = (
    <STableBody<(typeof exams)[0]>
      rowsData={displayExams}
      hideLoadMore
      rowsInitialNumber={effectiveLimit}
      contentEmpty={
        isError
          ? 'Erro ao carregar os exames. Tente recarregar.'
          : showPendingOnly
            ? 'Nenhuma pendência PCMSO nesta página.'
            : 'Nenhum exame vinculado a risco encontrado.'
      }
      renderRow={(row) => {
        return (
          <STableRow
            onClick={() => onSelectRow(row)}
            clickable
            key={row.id}
            sx={{
              '&&': {
                bgcolor: 'transparent',
                boxShadow: 'none',
                borderRadius: polished ? '999px' : 0,
                border: polished ? '1px solid' : undefined,
                borderBottom: '1px solid',
                borderColor: 'divider',
                py: 6,
              },
              '&&:hover, && .table-row-checkbox': { bgcolor: 'transparent' },
            }}
          >
            {isBulkMode ? (
              <Box onClick={(e) => e.stopPropagation()}>
                {isRowEditable(row) ? (
                  <TableCheckSelect
                    isSelected={onIsSelected(row.id)}
                    onToggleSelected={() => onToggleSelected(row.id)}
                  />
                ) : (
                  <STooltip
                    title="Vínculo herdado; edição em lote indisponível"
                    placement="right"
                  >
                    {/* span garante tooltip mesmo com o checkbox desabilitado */}
                    <span>
                      <SCheckBox label="" checked={false} disabled />
                    </span>
                  </STooltip>
                )}
              </Box>
            ) : (
              selectedData && (
                <SCheckBox
                  label=""
                  checked={!!selectedData.find((exam) => exam.id === row.id)}
                />
              )
            )}
            {visibleDefs.map((def) => {
              const cell = renderCell(def, row);
              return cell ? cloneElement(cell, { key: def.key }) : null;
            })}
            <SFlex
              center
              gap={0.5}
              sx={{ justifyContent: 'center', width: '100%', minWidth: 72 }}
            >
              {showPcmsoStatus &&
                (() => {
                  const statusItem = getStatusItemForRow(row);
                  const showPlaylistAdd = canShowApplyRecommendedExams(
                    statusItem,
                    applyRecommendedExamsContext,
                  );

                  return (
                    <>
                      {showPlaylistAdd && statusItem ? (
                        <IconButtonRow
                          icon={<PlaylistAddIcon />}
                          tooltipTitle="Adicionar exames recomendados"
                          sx={{ mx: 0 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenApplySuggestions(statusItem);
                          }}
                        />
                      ) : null}
                      {row.riskId ? (
                        <IconButtonRow
                          icon={<AutoAwesomeIcon fontSize="small" />}
                          tooltipTitle="Revisar exames (Biblioteca × empresa)"
                          sx={{ mx: 0 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenAiSuggestions({
                              riskId: row.riskId,
                              riskName: row.risk?.name || 'Risco',
                              riskType: row.risk?.type,
                              riskSubTypes: (row.risk?.subTypes || []).map(
                                (entry) => ({
                                  id: Number(entry.sub_type?.id) || 0,
                                  name: entry.sub_type?.name ?? '',
                                }),
                              ),
                              riskCas: row.risk?.cas ?? null,
                              riskEsocialCode: row.risk?.esocialCode ?? null,
                              mode: 'REVIEW',
                              autoStart: true,
                            });
                          }}
                        />
                      ) : null}
                    </>
                  );
                })()}
              <IconButtonRow
                icon={<EditIcon />}
                sx={{ mx: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onEditExam(row);
                }}
              />
            </SFlex>
          </STableRow>
        );
      }}
    />
  );

  const tablePagination = (
    <STablePagination
      mt={2}
      registersPerPage={effectiveLimit}
      totalCountOfRegisters={loadExams ? undefined : count}
      currentPage={page}
      onPageChange={setPage}
      pageSizeOptions={pageSizeOptions}
      onRegistersPerPageChange={onPageSizeChange}
    />
  );

  const bulkEditModal = isBulkMode ? (
    <BulkEditExamRiskModal
      open={bulkEditOpen}
      count={selectedIds.length}
      canEditQuantitative={
        selectedIds.length > 0 &&
        selectedIds.every(
          (id) =>
            exams?.find((row) => row.id === id)?.risk
              ?.quantitativeLimitApplicable === true,
        )
      }
      isSaving={bulkUpdateMutation.isLoading}
      onClose={() => setBulkEditOpen(false)}
      onConfirm={onConfirmBulkEdit}
    />
  ) : null;

  const pcmsoDefaultsModal = !isSelect ? (
    <PcmsoExamDefaultsModal
      open={pcmsoDefaultsOpen}
      isSaving={pcmsoDefaultsMutation.isLoading}
      initialValue={pcmsoDefaults}
      onClose={() => setPcmsoDefaultsOpen(false)}
      onConfirm={onSavePcmsoDefaults}
    />
  ) : null;

  const applySuggestionsModal =
    showPcmsoStatus && applySuggestionsContext && companyId ? (
      <ApplyExamRiskSuggestionsModal
        open={applySuggestionsOpen}
        companyId={companyId}
        workspaceId={workspaceId}
        riskId={applySuggestionsContext.riskId}
        riskName={applySuggestionsContext.riskName}
        riskType={applySuggestionsContext.riskType}
        riskEsocialCode={applySuggestionsContext.riskEsocialCode}
        missingExams={applySuggestionsContext.missingExams}
        onClose={onCloseApplySuggestions}
        onSuccess={onRefetchThrottle}
      />
    ) : null;

  const aiSuggestionsModal =
    showPcmsoStatus && aiSuggestionsContext && companyId ? (
      <CompanyExamRiskAiSuggestionsModal
        open={aiSuggestionsOpen}
        companyId={companyId}
        workspaceId={workspaceId}
        riskId={aiSuggestionsContext.riskId}
        riskName={aiSuggestionsContext.riskName}
        riskType={aiSuggestionsContext.riskType}
        riskSubTypes={aiSuggestionsContext.riskSubTypes}
        riskCas={aiSuggestionsContext.riskCas}
        riskEsocialCode={aiSuggestionsContext.riskEsocialCode}
        mode={aiSuggestionsContext.mode ?? 'SUGGEST'}
        autoStart={aiSuggestionsContext.autoStart === true}
        onClose={onCloseAiSuggestions}
        onApplied={onRefetchThrottle}
      />
    ) : null;

  const coverageDecisionSection =
    showPcmsoStatus && !isSelect ? (
      <ExamRiskCoverageDecisionBlocks
        key={`${companyId}:${workspaceId ?? 'all'}:${coverageFilter}`}
        companyId={companyId || ''}
        workspaceId={workspaceId}
        activeFilter={coverageFilter}
        isError={coverageError}
        items={selectedCoverageItems}
        isLoading={isCoverageScopeLoading}
        onAddLink={(item) =>
          onConfigureManuallyFromCoverage(item, onRefetchExams)
        }
        onAdoptExam={(item, exam) => {
          onStackOpenModal(ModalEnum.EXAM_RISK, {
            ...initialExamRiskState,
            ...buildCoverageExamAdoptionSeed(item, exam, onRefetchExams),
          } as unknown as typeof initialExamRiskState);
        }}
        onEditLink={(link) => onEditExam(link, onRefetchExams)}
        onViewCoverage={(riskId) => setCoverageDetailRiskId(riskId)}
        onCompleteCoverage={onOpenAdoptFromCoverage}
        onReviewWithAi={onReviewCoverageWithAi}
      />
    ) : null;

  const coverageDetailDrawer =
    showPcmsoStatus && companyId ? (
      <ExamRiskCoverageDetailDrawer
        key={`${companyId}:${workspaceId ?? 'all'}`}
        open={Boolean(coverageDetailRiskId)}
        onClose={() => setCoverageDetailRiskId(null)}
        companyId={companyId}
        riskId={coverageDetailRiskId}
        workspaceId={workspaceId}
      />
    ) : null;

  const linkTable = companyFlowSticky ? (
    <CompanyFlowTableSection
      chrome={tableChrome}
      columns={tableColumns}
      loading={loadExams || copyExamMutation.isLoading}
      rowsNumber={effectiveLimit}
      header={tableHeader}
      footer={tablePagination}
      belowModuleTabs={companyFlowBelowTabs}
    >
      {tableBody}
    </CompanyFlowTableSection>
  ) : (
    <>
      {tableChrome}
      <STable
        columns={tableColumns}
        loading={loadExams || copyExamMutation.isLoading}
        rowsNumber={effectiveLimit}
      >
        {tableHeader}
        {tableBody}
      </STable>
      {tablePagination}
    </>
  );

  return (
    <Box
      sx={[
        ...(Array.isArray(examRiskPresentationSx)
          ? examRiskPresentationSx
          : [examRiskPresentationSx]),
        polished
          ? {
              '& .MuiOutlinedInput-root': {
                borderRadius: '999px',
                color: 'text.primary',
              },
              '& .MuiOutlinedInput-root.MuiInputBase-multiline': {
                borderRadius: '20px',
              },
            }
          : {},
      ]}
    >
      {showPcmsoStatus && !isSelect ? (
        <>
          {pageIntro}
          {coverageDecisionSection}
          <Box mt={8}>
            <RiskEditorSection
              title="Detalhamento dos vínculos de exames"
              description={
                loadExams
                  ? 'Carregando vínculos de exames…'
                  : `${count ?? exams.length} vínculo(s) de exames · Pesquisa, filtros e operações dos vínculos`
              }
            >
              {linkTable}
            </RiskEditorSection>
          </Box>
        </>
      ) : (
        linkTable
      )}
      {bulkEditModal}
      {pcmsoDefaultsModal}
      {applySuggestionsModal}
      {aiSuggestionsModal}
      {coverageDetailDrawer}
    </Box>
  );
};
