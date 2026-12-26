import { SToolbarSeparator } from '@v2/components/atoms/SToolbarBar/SToolbarSeparator';
import { editorCommandSearchSx } from 'components/organisms/main/CompanyFlow/RiskCommandBar';
import { useRouter } from 'next/router';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';

import { Alert, Box, Button } from '@mui/material';
import { STableFilterChip } from '@v2/components/organisms/STable/addons/addons-table/STableFilterChip/STableFilterChip';
import { STableFilterChipList } from '@v2/components/organisms/STable/addons/addons-table/STableFilterChipList/STableFilterChipList';
import { STableInfoSection } from '@v2/components/organisms/STable/addons/addons-table/STableInfoSection/STableInfoSection';
import AddIcon from '@mui/icons-material/Add';
import { STableButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/STableButton';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import { STableExportButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableExportButton/STableExportButton';
import { STableFilterButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableFilterButton/STableFilterButton';
import { STableSearch } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch';
import { TablesSelectEnum } from '@v2/components/organisms/STable/hooks/useTableSelect';
import { useTableState } from '@v2/components/organisms/STable/hooks/useTableState';
import { CharacterizationColumnsEnum } from '@v2/components/organisms/STable/implementation/SCharacterizationTable/enums/characterization-columns.enum';
import { characterizationColumns } from '@v2/components/organisms/STable/implementation/SCharacterizationTable/maps/characterization-column-map';
import { SCharacterizationTable } from '@v2/components/organisms/STable/implementation/SCharacterizationTable/SCharacterizationTable';
import {
  ICharacterizationFilterProps,
  ICharacterizationTableTableProps,
} from '@v2/components/organisms/STable/implementation/SCharacterizationTable/SCharacterizationTable.types';
import { useApiStatus } from '@v2/hooks/useApiStatus';
import { useOrderBy } from '@v2/hooks/useOrderBy';
import { persistKeys, usePersistedState } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { useQueryParamsState } from '@v2/hooks/useQueryParamsState';
import { useQueryHierarchies } from 'core/services/hooks/queries/useQueryHierarchies';
import {
  hierarchyMapToCoverageNodes,
  summarizeEffectiveOfficeCoverage,
} from './characterization-office-coverage.util';
import { orderByTranslation } from '@v2/models/.shared/translations/orden-by.translation';
import { StatusTypeEnum } from '@v2/models/security/enums/status-type.enum';
import { ordenByCharacterizationTranslation } from '@v2/models/security/translations/orden-by-characterization.translation';
import { CharacterizationBrowseResultModel } from '@v2/models/security/models/characterization/characterization-browse-result.model';
import { useFetchBrowseCharaterizations } from '@v2/services/security/characterization/characterization/browse-characterization/hooks/useFetchBrowseCharacterization';
import {
  characterizationSearchEmptyMessage,
  characterizationSearchErrorMessage,
  resolveCharacterizationSearchUiState,
} from '@v2/pages/companies/characterizations/utils/characterization-search.util';
import { CharacterizationOrderByEnum } from '@v2/services/security/characterization/characterization/browse-characterization/service/browse-characterization.types';
import { useCharacterizationActions } from '../../hooks/useCharacterizationActions';
import { CharacterizationTableFilter } from './components/CharacterizationTableFilter/CharacterizationTableFilter';
import { CharacterizationTableFilterStage } from './components/CharacterizationTableFilter/components/CharacterizationTableFilterStage';
import { CharacterizationTableSelection } from './components/CharacterizationTableSelection/CharacterizationTableSelection';
import { CompanyFlowV2StickySection } from 'components/organisms/main/CompanyFlow/CompanyFlowV2StickySection';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useEnsureCharacterizationTabWorkspace } from 'core/hooks/useEnsureCharacterizationTabWorkspace';
import { SSwitch } from '@v2/components/forms/fields/SSwitch/SSwitch';
import { CharacterizationCargoManagerDialog } from './quick-actions/CharacterizationCargoManagerDialog';
import { CharacterizationPhotoManagerDialog } from './quick-actions/CharacterizationPhotoManagerDialog';
import {
  CharacterizationRenameDialog,
  CharacterizationTypeDialog,
} from './quick-actions/CharacterizationRenameTypeDialogs';
import { CHARACTERIZATION_WIZARD_STEP } from './quick-actions/characterization-wizard-steps';
import { CharacterizationTechnicalContentManagerDialog } from './quick-actions/CharacterizationTechnicalContentManagerDialog';
import { CharacterizationEnvironmentalParamsDialog } from './quick-actions/CharacterizationEnvironmentalParamsDialog';
import {
  CharacterizationDevelopmentPendenciesDialog,
  CharacterizationReanalyzeDialog,
} from './pendencies/CharacterizationDevelopmentPendenciesDialog';
import {
  CHARACTERIZATION_LINK_CLEANUP_TEXTS,
  shouldShowQuickUnlink,
} from './quick-actions/characterization-link-cleanup.util';
import { fetchActiveHierarchyLinks } from './quick-actions/characterization-link-cleanup.api';
import { invalidateCharacterizationInventory } from './quick-actions/invalidate-characterization-inventory';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { PermissionEnum } from 'project/enum/permission.enum';
import { deleteGho } from 'core/services/hooks/mutations/checklist/gho/useMutDeleteHierarchyGho/useMutDeleteHierarchyGho';
import { useApiResponseHandler } from '@v2/hooks/api/useApiResponseHandler';
import type {
  CharacterizationInitialAiAction,
  CharacterizationTechnicalContentPrefer,
} from './quick-actions/technical-content.util';

const table = TablesSelectEnum.CHARACTERIZATION;

type CharacterizationTableProps = {
  companyFlowSticky?: boolean;
  companyFlowBelowTabs?: boolean;
  onInlineEdit?: (
    row: CharacterizationBrowseResultModel,
    options?: {
      wizardStep?: number;
      initialAiAction?: CharacterizationInitialAiAction;
    },
  ) => void;
  onInlineAdd?: () => void;
};

type QuickManagerState = {
  row: CharacterizationBrowseResultModel;
  preferAdd?: boolean;
} | null;

type TechnicalContentManagerState = {
  row: CharacterizationBrowseResultModel;
  prefer?: CharacterizationTechnicalContentPrefer;
} | null;

import { COMPANY_SST_PATHNAME } from 'core/constants/characterization-navigation.constants';

const CARACTERIZACAO_ROOT_PATHNAME =
  '/dashboard/empresas/[companyId]/caracterizacao';

export const CharacterizationTable = ({
  companyFlowSticky = false,
  companyFlowBelowTabs = false,
  onInlineEdit,
  onInlineAdd,
}: CharacterizationTableProps = {}) => {
  const router = useRouter();
  const [cargoManager, setCargoManager] = useState<QuickManagerState>(null);
  const [photoManager, setPhotoManager] = useState<QuickManagerState>(null);
  const [technicalContentManager, setTechnicalContentManager] =
    useState<TechnicalContentManagerState>(null);
  const [environmentalParamsRow, setEnvironmentalParamsRow] =
    useState<CharacterizationBrowseResultModel | null>(null);
  const [renameRow, setRenameRow] =
    useState<CharacterizationBrowseResultModel | null>(null);
  const [typeRow, setTypeRow] =
    useState<CharacterizationBrowseResultModel | null>(null);
  const [pendenciesRow, setPendenciesRow] =
    useState<CharacterizationBrowseResultModel | null>(null);
  const [reanalyzeRow, setReanalyzeRow] =
    useState<CharacterizationBrowseResultModel | null>(null);

  const companyId = router.query.companyId as string;
  const isCharacterizationListRoute =
    router.pathname === CARACTERIZACAO_ROOT_PATHNAME ||
    (router.pathname === COMPANY_SST_PATHNAME && router.query.stage === 'sst');

  const { workspaceId, isWorkspaceFilterReady } =
    useEnsureCharacterizationTabWorkspace({
      companyId,
      enabled: isCharacterizationListRoute,
    });
  const hasWorkspaceSelected = !!workspaceId;

  const [hiddenColumns, setHiddenColumns] = usePersistedState<
    Record<CharacterizationColumnsEnum, boolean>
  >(persistKeys.COLUMNS_CHARACTERIZATION, {} as any);

  const { queryParams, setQueryParams } =
    useQueryParamsState<ICharacterizationFilterProps>();

  const hasCustomOrder = !!queryParams.orderBy?.length;
  const effectiveOrderBy = hasCustomOrder
    ? queryParams.orderBy!
    : [{ field: CharacterizationOrderByEnum.NAME, order: 'asc' as const }];

  const {
    pageLimit,
    pageSizeOptions,
    resetPersistedLimit,
    createPageSizeChangeHandler,
    defaultLimit,
  } = useTablePageLimit(queryParams.limit, persistKeys.LIMIT_CHARACTERIZATION);

  const { characterizations, isLoading, isFetching, isError, refetch } =
    useFetchBrowseCharaterizations(
      {
        companyId,
        workspaceId: workspaceId || '',
        filters: {
          search: queryParams.search,
          stageIds: queryParams.stageIds,
          includeInactive: queryParams.includeInactive === true,
        },
        orderBy: effectiveOrderBy,
        pagination: {
          page: queryParams.page || 1,
          limit: pageLimit,
        },
      },
      {
        enabled: hasWorkspaceSelected && isWorkspaceFilterReady,
      },
    );

  const searchTerm = String(queryParams.search || '').trim();
  const characterizationResults = hasWorkspaceSelected
    ? characterizations?.results || []
    : [];
  const hierarchyQuery = useQueryHierarchies(companyId);
  const officeCoverageById = useMemo(() => {
    if (!hasWorkspaceSelected || !workspaceId || !hierarchyQuery.isSuccess) {
      return undefined;
    }

    const nodes = hierarchyMapToCoverageNodes(hierarchyQuery.data);
    const coverage: Record<
      string,
      ReturnType<typeof summarizeEffectiveOfficeCoverage>
    > = {};

    (characterizations?.results || []).forEach((row) => {
      coverage[row.id] = summarizeEffectiveOfficeCoverage({
        nodes,
        workspaceId,
        links: (row.hierarchies ?? []).map((hierarchy) => ({
          hierarchyId: hierarchy.id,
        })),
      });
    });

    return coverage;
  }, [
    characterizations?.results,
    hasWorkspaceSelected,
    hierarchyQuery.data,
    hierarchyQuery.isSuccess,
    workspaceId,
  ]);

  useEffect(() => {
    const current = queryParams.orderBy || [];
    if (
      !current.some(
        (item) =>
          item.field === CharacterizationOrderByEnum.HIERARCHY ||
          item.field === CharacterizationOrderByEnum.STAGE,
      )
    ) {
      return;
    }

    setQueryParams({
      orderBy: current.filter(
        (item) =>
          item.field !== CharacterizationOrderByEnum.HIERARCHY &&
          item.field !== CharacterizationOrderByEnum.STAGE,
      ),
    });
  }, [queryParams.orderBy, setQueryParams]);
  const searchUiState = resolveCharacterizationSearchUiState({
    hasWorkspaceSelected,
    searchTerm,
    resultCount: characterizationResults.length,
    isLoading,
    isFetching,
    isError,
    hasData: Boolean(characterizations),
  });
  const showSearchEmpty = searchUiState === 'empty';
  const showSearchError = searchUiState === 'error';
  const showSearchUpdating = searchUiState === 'updating';
  const showInitialLoading = searchUiState === 'loading';

  const {
    handleCharacterizationAdd,
    handleCharacterizationEdit,
    handleCharacterizationEditStage,
    handleCharacterizationEditPosition,
    handleCharacterizationExport,
    handleCharacterizationEditMany,
    handleCharacterizationCopy,
    handleCharacterizationDeleteMany,
    handleCharacterizationBulkUnlink,
    previewCharacterizationBulkStatus,
    handleCharacterizationBulkStatus,
  } = useCharacterizationActions({
    companyId,
    workspaceId,
    onInlineEdit,
    onInlineAdd,
  });

  const { preventDelete } = usePreventAction();
  const { isAuthSuccess } = useAuthShow();
  const { onSuccessMessage, onErrorMessage } = useApiResponseHandler();
  const canUnlinkCargo = isAuthSuccess({
    permissions: [PermissionEnum.HOMO_GROUP],
    cruds: 'd',
  });
  const canBulkStatus = isAuthSuccess({
    permissions: [PermissionEnum.CHARACTERIZATION],
    cruds: 'cu',
  });
  const [quickUnlinkLoadingId, setQuickUnlinkLoadingId] = useState<
    string | null
  >(null);
  const quickUnlinkBusyRef = useRef(false);

  const handleQuickUnlinkCargo = useCallback(
    (row: CharacterizationBrowseResultModel) => {
      if (
        !hasWorkspaceSelected ||
        row.isInactive ||
        !canUnlinkCargo ||
        !shouldShowQuickUnlink((row.hierarchies ?? []).length) ||
        quickUnlinkBusyRef.current
      ) {
        return;
      }

      quickUnlinkBusyRef.current = true;
      setQuickUnlinkLoadingId(row.id);

      void (async () => {
        try {
          const active = await fetchActiveHierarchyLinks({
            homogeneousGroupId: row.id,
            companyId,
          });

          if (active.activeCount !== 1 || !active.links[0]?.id) {
            onErrorMessage(
              active.activeCount === 0
                ? 'Não há vínculo ativo para remover.'
                : 'Há mais de um vínculo ativo. Abra o modal de cargos para escolher.',
            );
            return;
          }

          const link = active.links[0];
          if (!link.removable) {
            onErrorMessage(
              link.blockReason ||
                CHARACTERIZATION_LINK_CLEANUP_TEXTS.esocialBlockedTooltip,
            );
            return;
          }

          const hierarchyName =
            link.hierarchyName || row.hierarchies?.[0]?.name || 'cargo';
          const texts = CHARACTERIZATION_LINK_CLEANUP_TEXTS.quickUnlink;

          preventDelete(
            () => {
              if (quickUnlinkBusyRef.current) return;
              quickUnlinkBusyRef.current = true;
              setQuickUnlinkLoadingId(row.id);

              void (async () => {
                try {
                  await deleteGho({ ids: [link.id], companyId }, companyId);
                  await invalidateCharacterizationInventory({
                    companyId,
                    workspaceId: workspaceId || '',
                    characterizationId: row.id,
                  });
                  onSuccessMessage('Vínculo removido com sucesso');
                } catch (error) {
                  onErrorMessage(error as any);
                } finally {
                  quickUnlinkBusyRef.current = false;
                  setQuickUnlinkLoadingId(null);
                }
              })();
            },
            `${texts.body}\n\nElemento: ${row.name}\nCargo: ${hierarchyName}`,
            {
              title: texts.title,
              confirmText: texts.confirm,
              confirmCancel: texts.cancel,
            },
          );
        } catch (error) {
          onErrorMessage(error as any);
        } finally {
          quickUnlinkBusyRef.current = false;
          setQuickUnlinkLoadingId(null);
        }
      })();
    },
    [
      hasWorkspaceSelected,
      canUnlinkCargo,
      preventDelete,
      companyId,
      workspaceId,
      onErrorMessage,
      onSuccessMessage,
    ],
  );

  const {
    onAddStatus,
    onEditStatus,
    onDeleteStatus,
    statusOptions,
    isLoadingStatusOptions,
  } = useApiStatus({
    companyId,
    type: StatusTypeEnum.CHARACTERIZATION,
  });

  const { onOrderBy, orderChipList } = useOrderBy({
    orderByList: queryParams.orderBy,
    setOrderBy: (orderBy) => setQueryParams({ orderBy, page: 1 }),
    getLabel: ({ order }) => orderByTranslation[order],
    getLeftLabel: ({ field }) => ordenByCharacterizationTranslation[field],
  });

  const stages = hasWorkspaceSelected
    ? characterizations?.filters?.stages || []
    : [];
  const selectedStages =
    stages.filter((stage) => queryParams.stageIds?.includes(stage.id)) || [];

  const {
    onCleanData: resetFromTableState,
    onFilterData,
    paramsChipList,
  } = useTableState({
    data: queryParams,
    setData: setQueryParams,
    chipMap: {
      search: null,
      includeInactive: null,
      stageIds: (value) => ({
        leftLabel: 'Etapa',
        label: selectedStages.find((stage) => stage.id === value)?.name || '',
        onDelete: () =>
          setQueryParams({
            page: 1,
            stageIds: queryParams.stageIds?.filter((id) => id !== value),
          }),
      }),
    },
    cleanData: {
      search: '',
      orderBy: [],
      stageIds: [],
      includeInactive: false,
      page: 1,
      limit: defaultLimit,
    },
  });

  const onCleanData = useCallback(() => {
    resetPersistedLimit();
    resetFromTableState();
  }, [resetPersistedLimit, resetFromTableState]);

  const onPageSizeChange = createPageSizeChangeHandler(onFilterData);

  const tableChrome = (
    <>
      <Box
        sx={{
          mt: 8,
          pt: 8,
          '& > div:first-of-type': { flexWrap: 'wrap', gap: 4 },
        }}
      >
        <STableSearch
          glass
          autoFocus={false}
          mb={0}
          inputProps={{
            subVariant: 'standard',
            placeholder: 'Pesquisar elementos caracterizados...',
            inputProps: { 'aria-label': 'Pesquisar elementos caracterizados' },
            sx: {
              ...editorCommandSearchSx,
              width: { xs: '100%', sm: 280 },
              maxWidth: '100%',
              flexShrink: 1,
            },
          }}
          search={queryParams.search}
          onSearch={(search) => onFilterData({ search, page: 1 })}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              flex: 1,
              flexWrap: 'wrap',
              gap: 4,
            }}
          >
            {hasWorkspaceSelected && (
              <>
                <STableButton
                  command
                  text="Adicionar"
                  icon={<AddIcon sx={{ fontSize: 18 }} />}
                  onClick={handleCharacterizationAdd}
                />
                <STableButton
                  onClick={handleCharacterizationCopy}
                  text="Importar caracterização"
                  tooltip="Importe uma caracterização existente, trazendo seus dados, fotos e riscos para este estabelecimento."
                  icon={<ContentCopyOutlinedIcon sx={{ fontSize: 16 }} />}
                  command
                />
              </>
            )}
            {hasWorkspaceSelected && <SToolbarSeparator />}
            <STableColumnsButton
              showLabel
              hiddenColumns={hiddenColumns}
              setHiddenColumns={setHiddenColumns}
              columns={characterizationColumns}
              tableButtonProps={{ command: true }}
            />
            <STableFilterButton tableButtonProps={{ command: true }}>
              <CharacterizationTableFilter
                onFilterData={onFilterData}
                selectedStages={selectedStages}
                stages={stages}
              />
            </STableFilterButton>

            {hasWorkspaceSelected && (
              <>
                <SToolbarSeparator />
                <STableExportButton
                  onClick={handleCharacterizationExport}
                  tableButtonProps={{ command: true }}
                />
                <SToolbarSeparator />
              </>
            )}
            {hasWorkspaceSelected && (
              <SSwitch
                label="Exibir inativos"
                color="text.primary"
                switchProps={{
                  sx: {
                    mr: 2,
                    '&& .MuiSwitch-switchBase': { color: 'text.primary' },
                    '&& .MuiSwitch-track': {
                      border: '1px solid',
                      borderColor: 'text.primary',
                      backgroundColor: 'transparent',
                    },
                    '&& .MuiSwitch-switchBase.Mui-checked': {
                      color: 'background.paper',
                    },
                    '&& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      borderColor: 'text.primary',
                      backgroundColor: 'text.primary',
                    },
                  },
                }}
                value={queryParams.includeInactive === true}
                fontSize="13px"
                formControlProps={{
                  sx: { mx: 1, ml: 2, whiteSpace: 'nowrap' },
                }}
                onChange={(e) =>
                  onFilterData({
                    includeInactive: e.target.checked,
                    page: 1,
                  })
                }
              />
            )}
          </Box>
        </STableSearch>
      </Box>
      {!hasWorkspaceSelected && (
        <Box mb={2} mt={1} color="text.secondary" fontSize={13}>
          Selecione um estabelecimento no header para carregar os elementos
          caracterizados.
        </Box>
      )}
      <STableInfoSection>
        {!hasCustomOrder && (
          <Box color="text.secondary" fontSize={13} mb={2}>
            Ordenação padrão: Nome (A–Z)
          </Box>
        )}
        <STableFilterChipList onClean={onCleanData}>
          {[...orderChipList, ...paramsChipList]?.map((chip) => (
            <STableFilterChip
              key={`${chip.leftLabel}-${chip.label}`}
              rounded
              leftLabel={chip.leftLabel}
              label={chip.label}
              onDelete={chip.onDelete}
            />
          ))}
        </STableFilterChipList>
      </STableInfoSection>
      <STableInfoSection>
        <CharacterizationTableSelection
          onEditMany={handleCharacterizationEditMany}
          onDeleteMany={handleCharacterizationDeleteMany}
          onBulkUnlink={handleCharacterizationBulkUnlink}
          canBulkUnlink={canUnlinkCargo}
          onBulkStatus={handleCharacterizationBulkStatus}
          previewBulkStatus={previewCharacterizationBulkStatus}
          canBulkStatus={canBulkStatus}
          rows={characterizationResults}
          table={table}
          stages={hasWorkspaceSelected ? statusOptions : []}
        />
      </STableInfoSection>
    </>
  );

  const characterizationTableProps: ICharacterizationTableTableProps = {
    table,
    filterColumns: {
      [CharacterizationColumnsEnum.STAGE]: (
        <Box mx={4} mt={2} mb={2} width={250}>
          <CharacterizationTableFilterStage
            selectedStages={selectedStages}
            stages={stages}
            onFilterData={onFilterData}
          />
        </Box>
      ),
    },
    filters: { ...queryParams, orderBy: effectiveOrderBy },
    setFilters: onFilterData,
    setHiddenColumns,
    hiddenColumns,
    onSelectRow: (row) => {
      if (hasWorkspaceSelected) handleCharacterizationEdit(row);
    },
    onEditRow: (row) => {
      if (hasWorkspaceSelected) handleCharacterizationEdit(row);
    },
    onEditStage: (stageId, row) =>
      handleCharacterizationEditStage({ ...row, stageId }),
    onResolvePendencies: (row) => {
      if (!hasWorkspaceSelected || row.isInactive) return;
      setPendenciesRow(row);
    },
    onReanalyze: (row) => {
      if (!hasWorkspaceSelected || row.isInactive) return;
      if (
        (row.activeDevelopmentWaiverCount ?? 0) > 0 ||
        row.stageSource === 'MANUAL'
      ) {
        setReanalyzeRow(row);
        return;
      }
      setReanalyzeRow(row);
    },
    onEditPosition: (order, row) =>
      handleCharacterizationEditPosition({ ...row, order }),
    onQuickRisks: (row, target) => {
      if (!hasWorkspaceSelected) return;
      if (target === 'ai' && row.isInactive) return;
      // Ação legada "ai" e "risks" abrem Fatores (aba IA oculta; Análise geral no dialog).
      const wizardStep = CHARACTERIZATION_WIZARD_STEP.RISKS;
      handleCharacterizationEdit(row, { wizardStep });
    },
    onQuickCargos: (row, preferAdd) => {
      if (!hasWorkspaceSelected || row.isInactive) return;
      setCargoManager({ row, preferAdd });
    },
    onQuickUnlinkCargo: handleQuickUnlinkCargo,
    canQuickUnlinkCargo: canUnlinkCargo,
    quickUnlinkCargoLoadingId: quickUnlinkLoadingId,
    onQuickPhotos: (row, preferAdd) => {
      if (!hasWorkspaceSelected || row.isInactive) return;
      setPhotoManager({ row, preferAdd });
    },
    onQuickRename: (row) => {
      if (!hasWorkspaceSelected || row.isInactive) return;
      setRenameRow(row);
    },
    onQuickType: (row) => {
      if (!hasWorkspaceSelected || row.isInactive) return;
      setTypeRow(row);
    },
    onQuickTechnicalContent: (row) => {
      if (!hasWorkspaceSelected || row.isInactive) return;
      setTechnicalContentManager({ row });
    },
    onQuickAiAssist: (row) => {
      if (!hasWorkspaceSelected || row.isInactive) return;
      setTechnicalContentManager({ row, prefer: 'assist' });
    },
    onQuickAiSummary: (row) => {
      if (!hasWorkspaceSelected || row.isInactive) return;
      if (!row.canGenerateInventorySummary) return;
      setTechnicalContentManager({ row, prefer: 'summary' });
    },
    onQuickEnvironmentalParams: (row) => {
      if (!hasWorkspaceSelected || row.isInactive) return;
      setEnvironmentalParamsRow(row);
    },
    data: showSearchError ? [] : characterizationResults,
    officeCoverageById,
    isLoading: showInitialLoading,
    hideEmpty:
      showSearchError ||
      showSearchUpdating ||
      showInitialLoading ||
      showSearchEmpty,
    contentEmpty: undefined,
    pagination:
      hasWorkspaceSelected && !showSearchError
        ? characterizations?.pagination
        : undefined,
    setPage: (page) => onFilterData({ page }),
    setOrderBy: onOrderBy,
    statusButtonProps: {
      onAdd: ({ value }) =>
        hasWorkspaceSelected ? onAddStatus(value) : Promise.resolve(),
      onDelete: (id) =>
        hasWorkspaceSelected ? onDeleteStatus(id) : Promise.resolve(),
      onEdit: ({ color, value, id }) =>
        hasWorkspaceSelected
          ? onEditStatus({ id, color, name: value })
          : Promise.resolve(),
      options: hasWorkspaceSelected ? statusOptions : [],
      isLoading: hasWorkspaceSelected ? isLoadingStatusOptions : false,
      emptyOptionLabel: 'Etapa automática',
    },
    pageSizeOptions,
    onPageSizeChange,
  };

  const quickActionDialogs = hasWorkspaceSelected ? (
    <>
      <CharacterizationCargoManagerDialog
        open={!!cargoManager}
        row={cargoManager?.row || null}
        preferAdd={!!cargoManager?.preferAdd}
        companyId={companyId}
        workspaceId={workspaceId || ''}
        onClose={() => setCargoManager(null)}
      />
      <CharacterizationPhotoManagerDialog
        open={!!photoManager}
        row={photoManager?.row || null}
        preferAdd={!!photoManager?.preferAdd}
        companyId={companyId}
        workspaceId={workspaceId || ''}
        onClose={() => setPhotoManager(null)}
      />
      <CharacterizationTechnicalContentManagerDialog
        open={!!technicalContentManager}
        row={technicalContentManager?.row || null}
        prefer={technicalContentManager?.prefer}
        companyId={companyId}
        workspaceId={workspaceId || ''}
        onClose={() => setTechnicalContentManager(null)}
      />
      <CharacterizationEnvironmentalParamsDialog
        open={!!environmentalParamsRow}
        row={environmentalParamsRow}
        companyId={companyId}
        workspaceId={workspaceId || ''}
        onClose={() => setEnvironmentalParamsRow(null)}
      />
      <CharacterizationRenameDialog
        open={!!renameRow}
        row={renameRow}
        companyId={companyId}
        workspaceId={workspaceId || ''}
        onClose={() => setRenameRow(null)}
      />
      <CharacterizationDevelopmentPendenciesDialog
        open={!!pendenciesRow}
        row={pendenciesRow}
        companyId={companyId}
        workspaceId={workspaceId || ''}
        onClose={() => setPendenciesRow(null)}
        onResolve={(pendency) => {
          if (!pendenciesRow) return;
          const wizardStep =
            pendency.resolver === 'offices'
              ? CHARACTERIZATION_WIZARD_STEP.CARGOS
              : pendency.resolver === 'risk'
                ? CHARACTERIZATION_WIZARD_STEP.RISKS
                : CHARACTERIZATION_WIZARD_STEP.DATA;
          handleCharacterizationEdit(pendenciesRow, {
            wizardStep,
            focusField:
              pendency.resolver === 'description' ||
              pendency.resolver === 'processes' ||
              pendency.resolver === 'considerations' ||
              pendency.resolver === 'offices'
                ? pendency.resolver
                : undefined,
            focusRiskDataId: pendency.riskFactorDataId || undefined,
          });
          setPendenciesRow(null);
        }}
      />
      <CharacterizationReanalyzeDialog
        open={!!reanalyzeRow}
        row={reanalyzeRow}
        companyId={companyId}
        workspaceId={workspaceId || ''}
        onClose={() => setReanalyzeRow(null)}
      />
      <CharacterizationTypeDialog
        open={!!typeRow}
        row={typeRow}
        companyId={companyId}
        workspaceId={workspaceId || ''}
        onClose={() => setTypeRow(null)}
      />
    </>
  ) : null;

  const searchStatusAlerts = (
    <>
      {showSearchError ? (
        <Alert
          severity="error"
          sx={{ mb: 1.5 }}
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Tentar novamente
            </Button>
          }
        >
          {characterizationSearchErrorMessage()}
        </Alert>
      ) : null}
      {showSearchEmpty ? (
        <Alert
          severity="info"
          sx={{ mb: 1.5 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => onFilterData({ search: '', page: 1 })}
            >
              Limpar pesquisa
            </Button>
          }
        >
          {characterizationSearchEmptyMessage(searchTerm)}
        </Alert>
      ) : null}
      {showSearchUpdating ? (
        <Alert severity="info" sx={{ mb: 1.5 }}>
          Atualizando resultados da pesquisa…
        </Alert>
      ) : null}
    </>
  );

  if (companyFlowSticky) {
    return (
      <>
        <CompanyFlowV2StickySection
          belowModuleTabs={companyFlowBelowTabs}
          shieldRows
          dividerWidth={2}
          dividerColor="text.primary"
          chrome={tableChrome}
          tableHeader={
            hasWorkspaceSelected ? (
              <SCharacterizationTable
                {...characterizationTableProps}
                part="header"
              />
            ) : null
          }
        >
          {searchStatusAlerts}
          <SCharacterizationTable {...characterizationTableProps} part="body" />
        </CompanyFlowV2StickySection>
        {quickActionDialogs}
      </>
    );
  }

  return (
    <>
      {tableChrome}
      {searchStatusAlerts}
      <SCharacterizationTable {...characterizationTableProps} />
      {quickActionDialogs}
    </>
  );
};
