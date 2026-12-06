import { Box } from '@mui/material';
import {
  ACTION_PLAN_GROUPED_COLUMN_ORDER,
  ACTION_PLAN_LINKS_COLUMN_ORDER,
} from '@v2/components/organisms/STable/implementation/SActionPlanTable/maps/action-plan-column-order';
import { useRouter } from 'next/router';

import { STableFilterChip } from '@v2/components/organisms/STable/addons/addons-table/STableFilterChip/STableFilterChip';
import { STableFilterChipList } from '@v2/components/organisms/STable/addons/addons-table/STableFilterChipList/STableFilterChipList';
import { STableInfoSection } from '@v2/components/organisms/STable/addons/addons-table/STableInfoSection/STableInfoSection';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import { STableExportButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableExportButton/STableExportButton';
import { STableFilterButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableFilterButton/STableFilterButton';
import { STableButtonDivider } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButtonDivider/STableButtonDivider';
import { STableSearchContent } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableSearchContent/STableSearchContent';
import { STableSearch } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch';
import { tableUtilityPillButtonProps } from 'configs/theme/brand-identity-fill';
import { TablesSelectEnum } from '@v2/components/organisms/STable/hooks/useTableSelect';
import { useTableState } from '@v2/components/organisms/STable/hooks/useTableState';
import { ActionPlanColumnsEnum } from '@v2/components/organisms/STable/implementation/SActionPlanTable/enums/action-plan-columns.enum';
import { getActionPlanColumns } from '@v2/components/organisms/STable/implementation/SActionPlanTable/maps/action-plan-column-map';
import { SActionPlanTable } from '@v2/components/organisms/STable/implementation/SActionPlanTable/SActionPlanTable';
import { IActionPlanFilterProps } from '@v2/components/organisms/STable/implementation/SActionPlanTable/SActionPlanTable.types';
import { useOrderBy } from '@v2/hooks/useOrderBy';
import { persistKeys, usePersistedState } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { useQueryParamsState } from '@v2/hooks/useQueryParamsState';
import { orderByTranslation } from '@v2/models/.shared/translations/orden-by.translation';
import { ordenByActionPlanTranslation } from '@v2/models/security/translations/orden-by-action-plan.translation';
import { useFetchBrowseActionPlan } from '@v2/services/security/action-plan/action-plan/browse-action-plan/hooks/useFetchBrowseActionPlan';
import { ActionPlanOrderByEnum } from '@v2/services/security/action-plan/action-plan/browse-action-plan/service/browse-action-plan.types';
import { ActionPlanBrowseViewEnum } from '@v2/models/security/enums/action-plan-browse-view.enum';
import { ActionPlanOperationalGroupingFilterEnum } from '@v2/models/security/enums/action-plan-operational-grouping-filter.enum';
import { ActionPlanTableFilter } from './components/ActionPlanTableFilter/ActionPlanTableFilter';
import { ActionPlanTableSelection } from './components/ActionPlanTableSelection/ActionPlanTableSelection';
import { ActionPlanEquivalentSuggestions } from './components/ActionPlanEquivalentSuggestions/ActionPlanEquivalentSuggestions';
import { ActionPlanViewToggle } from './components/ActionPlanViewToggle/ActionPlanViewToggle';
import { ActionPlanStatusTypeTranslate } from '@v2/models/security/translations/action-plan-status-type.translaton';
import { OccupationalRiskLevelTranslation } from '@v2/models/security/translations/ocupational-risk-level.translation';
import { useMutateExportActionPlan } from '@v2/services/export/action-plan/hooks/useMutateExportActionPlan';
import { useMutateDownloadActionPlanDocument } from '@v2/services/export/action-plan/hooks/useMutateDownloadActionPlanDocument';
import { ActionPlanDocumentFormat } from '@v2/services/export/action-plan/service/download-action-plan-document.types';
import { buildActionPlanWordDownloadPayload } from './utils/build-action-plan-screen-export-filters';
import { useActionPlanTableActions } from './hooks/useActionPlanActions';
import { useCallback } from 'react';

const table = TablesSelectEnum.ACTION_PLAN;

export const ActionPlanTable = ({
  workspaceId,
  companyId,
  userId,
  disabledResponsible,
  showViewToggle = true,
}: {
  workspaceId: string;
  companyId: string;
  userId?: number;
  disabledResponsible?: boolean;
  showViewToggle?: boolean;
}) => {
  const router = useRouter();

  const [hiddenColumns, setHiddenColumns] = usePersistedState<
    Record<ActionPlanColumnsEnum, boolean>
  >(persistKeys.COLUMNS_ACTION_PLAN, {} as any);

  const { queryParams, setQueryParams } =
    useQueryParamsState<IActionPlanFilterProps>();

  const {
    pageLimit,
    pageSizeOptions,
    resetPersistedLimit,
    createPageSizeChangeHandler,
    defaultLimit,
  } = useTablePageLimit(queryParams.limit, persistKeys.LIMIT_ACTION_PLAN);

  const view =
    queryParams.view === ActionPlanBrowseViewEnum.GROUPED
      ? ActionPlanBrowseViewEnum.GROUPED
      : ActionPlanBrowseViewEnum.LINKS;

  const { data, isLoading } = useFetchBrowseActionPlan({
    companyId,
    workspaceId,
    view: view === ActionPlanBrowseViewEnum.GROUPED ? view : undefined,
    filters: {
      search: queryParams.search,
      occupationalRisks: queryParams.occupationalRisks,
      status: queryParams.status,
      isExpired: queryParams.isExpired || undefined,
      riskTypes: queryParams.riskTypes,
      riskSubTypes: queryParams.riskSubTypes?.map((subType) => subType.id),
      responsibleIds: userId
        ? [userId]
        : queryParams.responsibles?.map((resp) => Number(resp.id)),
      workspaceIds: undefined,
      hierarchyIds: queryParams.hierarchies?.map((hierarchy) => hierarchy.id),
      generateSourceIds: queryParams.generateSources?.map(
        (source) => source.id,
      ),
      operationalGrouping:
        view === ActionPlanBrowseViewEnum.LINKS
          ? queryParams.operationalGrouping || undefined
          : undefined,
    },
    orderBy: queryParams.orderBy || [
      {
        field: ActionPlanOrderByEnum.STATUS,
        order: 'asc',
      },
      {
        field: ActionPlanOrderByEnum.LEVEL,
        order: 'desc',
      },
      {
        field: ActionPlanOrderByEnum.EXPOSED_WORKERS,
        order: 'desc',
      },
      {
        field: ActionPlanOrderByEnum.ORIGIN,
        order: 'asc',
      },
    ],
    pagination: {
      page: queryParams.page || 1,
      limit: pageLimit,
    },
  });

  const { onOrderBy, orderChipList } = useOrderBy({
    orderByList: queryParams.orderBy,
    setOrderBy: (orderBy) => setQueryParams({ orderBy }),
    getLabel: ({ order }) => orderByTranslation[order],
    getLeftLabel: ({ field }) => ordenByActionPlanTranslation[field],
  });

  const {
    onCleanData: resetFromTableState,
    onFilterData,
    paramsChipList,
  } = useTableState({
    data: queryParams,
    setData: setQueryParams,
    chipMap: {
      search: null,
      view: null,
      isExpired: (value) => ({
        label: value ? 'Expirado' : 'Não Expirado',
        onDelete: () =>
          setQueryParams({
            page: 1,
            isExpired: null,
          }),
      }),
      responsibles: (value) => ({
        leftLabel: 'Responsável',
        label: value.name,
        onDelete: () =>
          setQueryParams({
            page: 1,
            responsibles: queryParams.responsibles?.filter(
              (responsible) => responsible.id !== value.id,
            ),
          }),
      }),
      hierarchies: (value) => ({
        leftLabel: 'Hierarquia',
        label: value.name,
        onDelete: () =>
          setQueryParams({
            page: 1,
            hierarchies: queryParams.hierarchies?.filter(
              (h) => h.id !== value.id,
            ),
          }),
      }),
      status: (value) => ({
        leftLabel: 'Status',
        label: ActionPlanStatusTypeTranslate[value],
        onDelete: () =>
          setQueryParams({
            page: 1,
            status: queryParams.status?.filter((id) => id !== value),
          }),
      }),
      occupationalRisks: (value) => ({
        leftLabel: 'Risco ocupacional',
        label: OccupationalRiskLevelTranslation[value],
        onDelete: () =>
          setQueryParams({
            page: 1,
            occupationalRisks: queryParams.occupationalRisks?.filter(
              (id) => id !== value,
            ),
          }),
      }),
      riskSubTypes: (value) => ({
        leftLabel: 'Subtipo de Risco',
        label: value.name,
        onDelete: () =>
          setQueryParams({
            page: 1,
            riskSubTypes: queryParams.riskSubTypes?.filter(
              (subType) => subType.id !== value.id,
            ),
          }),
      }),
      riskTypes: (value) => ({
        leftLabel: 'Tipo de Risco',
        label: value,
        onDelete: () =>
          setQueryParams({
            page: 1,
            riskTypes: queryParams.riskTypes?.filter((type) => type !== value),
          }),
      }),
      generateSources: (value) => ({
        leftLabel: 'Fonte Geradora',
        label: value.name,
        onDelete: () =>
          setQueryParams({
            page: 1,
            generateSources: queryParams.generateSources?.filter(
              (source) => source.id !== value.id,
            ),
          }),
      }),
      operationalGrouping: (value) => ({
        leftLabel: 'Agrupamento',
        label:
          value === ActionPlanOperationalGroupingFilterEnum.GROUPED
            ? 'Múltiplas aplicações'
            : 'Aplicação única',
        onDelete: () =>
          setQueryParams({
            page: 1,
            operationalGrouping: null,
          }),
      }),
    },
    cleanData: {
      search: '',
      isExpired: null,
      orderBy: [],
      status: [],
      occupationalRisks: [],
      responsibles: [],
      hierarchies: [],
      riskSubTypes: [],
      riskTypes: [],
      generateSources: [],
      page: 1,
      limit: defaultLimit,
      view,
      operationalGrouping: null,
    },
  });

  const onCleanData = useCallback(() => {
    resetPersistedLimit();
    resetFromTableState();
  }, [resetPersistedLimit, resetFromTableState]);

  const onPageSizeChange = createPageSizeChangeHandler(onFilterData);

  const { onSelectRow } = useActionPlanTableActions({ companyId });
  const exportMutation = useMutateExportActionPlan();
  const wordMutation = useMutateDownloadActionPlanDocument();
  const isExporting = exportMutation.isPending || wordMutation.isPending;

  const handleExport = useCallback(async () => {
    await exportMutation.mutateAsync({
      companyId,
      workspaceId,
      search: queryParams.search,
      occupationalRisks: queryParams.occupationalRisks,
      status: queryParams.status,
      isExpired: queryParams.isExpired || undefined,
      riskTypes: queryParams.riskTypes,
      riskSubTypes: queryParams.riskSubTypes?.map((subType) => subType.id),
      responsibleIds: userId
        ? [userId]
        : queryParams.responsibles?.map((resp) => Number(resp.id)),
      hierarchyIds: queryParams.hierarchies?.map((hierarchy) => hierarchy.id),
      generateSourceIds: queryParams.generateSources?.map(
        (source) => source.id,
      ),
      orderBy: queryParams.orderBy || [
        {
          field: ActionPlanOrderByEnum.STATUS,
          order: 'asc',
        },
        {
          field: ActionPlanOrderByEnum.LEVEL,
          order: 'desc',
        },
        {
          field: ActionPlanOrderByEnum.EXPOSED_WORKERS,
          order: 'desc',
        },
        {
          field: ActionPlanOrderByEnum.ORIGIN,
          order: 'asc',
        },
      ],
    });
  }, [companyId, workspaceId, queryParams, userId, exportMutation]);

  const handleWordExport = useCallback(
    async (format: ActionPlanDocumentFormat) => {
      await wordMutation.mutateAsync(
        buildActionPlanWordDownloadPayload({
          companyId,
          workspaceId,
          format,
          queryParams,
          userId,
        }),
      );
    },
    [companyId, workspaceId, queryParams, userId, wordMutation],
  );

  return (
    <>
      <Box
        sx={{
          '& > div': {
            flexWrap: { xs: 'wrap', sm: 'nowrap' },
            gap: { xs: 6, sm: 0 },
          },
          '& > div > div:last-child': {
            flexBasis: { xs: '100%', sm: 'auto' },
            ml: { xs: 0, sm: 2 },
            flexWrap: { xs: 'wrap', sm: 'nowrap' },
            justifyContent: 'flex-start',
          },
        }}
      >
        <STableSearch
          inputProps={{
            inputProps: {
              'aria-label': 'Pesquisar no plano de ação',
              style: { height: '13px', minWidth: '200px', fontSize: '14px' },
            },
            sx: {
              '& .MuiOutlinedInput-root': {
                borderRadius: '999px',
                minHeight: 36,
                backgroundColor: 'transparent',
                boxShadow: 'none',
                color: 'text.primary',
                '& fieldset': { borderColor: 'divider' },
                '&:hover fieldset, &.Mui-focused fieldset': {
                  borderColor: 'primary.main',
                },
              },
              '& input::placeholder': { color: 'text.secondary', opacity: 1 },
              '& .MuiInputAdornment-root': { color: 'text.secondary' },
            },
          }}
          search={queryParams.search}
          onSearch={(search) => onFilterData({ search })}
        >
          <STableSearchContent>
            {showViewToggle && (
              <ActionPlanViewToggle
                value={view}
                onChange={(nextView) =>
                  onFilterData({
                    view: nextView,
                    page: 1,
                    ...(nextView === ActionPlanBrowseViewEnum.GROUPED
                      ? { operationalGrouping: null }
                      : {}),
                  })
                }
              />
            )}
            <STableColumnsButton
              rounded
              showLabel
              hiddenColumns={hiddenColumns}
              setHiddenColumns={setHiddenColumns}
              columns={getActionPlanColumns(
                view === ActionPlanBrowseViewEnum.GROUPED
                  ? ACTION_PLAN_GROUPED_COLUMN_ORDER
                  : ACTION_PLAN_LINKS_COLUMN_ORDER,
              )}
              tableButtonProps={tableUtilityPillButtonProps}
            />
            <STableFilterButton
              rounded
              tableButtonProps={tableUtilityPillButtonProps}
            >
              <ActionPlanTableFilter
                modelFilters={data?.filters}
                onFilterData={onFilterData}
                filters={{ ...queryParams, view }}
                companyId={companyId}
                workspaceId={workspaceId}
              />
            </STableFilterButton>
            <STableButtonDivider />
            <STableExportButton
              disabled={isExporting}
              tableButtonProps={tableUtilityPillButtonProps}
              menuItems={[
                {
                  id: 'excel',
                  label: 'Excel',
                  onClick: handleExport,
                },
                {
                  id: 'word-detailed',
                  label: 'Word · Plano de Ação Detalhado',
                  onClick: () => handleWordExport('detailed'),
                },
                {
                  id: 'word-grouped',
                  label: 'Word · Plano de Ação Agrupado',
                  onClick: () => handleWordExport('grouped'),
                },
                {
                  id: 'word-managerial',
                  label: 'Word · Plano de Ação Gerencial',
                  onClick: () => handleWordExport('managerial'),
                },
              ]}
            />
          </STableSearchContent>
        </STableSearch>
      </Box>
      <ActionPlanEquivalentSuggestions
        companyId={companyId}
        workspaceId={workspaceId}
        view={view}
      />
      <STableInfoSection>
        <STableFilterChipList rounded onClean={onCleanData}>
          {[...orderChipList, ...paramsChipList]?.map((chip) => (
            <STableFilterChip
              rounded
              key={`${chip.leftLabel}-${chip.label}`}
              leftLabel={chip.leftLabel}
              label={chip.label}
              onDelete={chip.onDelete}
            />
          ))}
        </STableFilterChipList>
        <ActionPlanTableSelection table={table} companyId={companyId} />
      </STableInfoSection>
      <SActionPlanTable
        companyId={companyId}
        table={table}
        filterColumns={
          {
            // [ActionPlanColumnsEnum.STAGE]: (
            //   <Box mx={4} mt={2} mb={2} width={250}>
            //     <ActionPlanTableFilterStage
            //       selectedStages={selectedStages}
            //       stages={stages}
            //       onFilterData={onFilterData}
            //     />
            //   </Box>
            // ),
          }
        }
        filters={queryParams}
        setFilters={onFilterData}
        setHiddenColumns={(hidden) =>
          setHiddenColumns({ ...hiddenColumns, ...hidden })
        }
        disabledResponisble={disabledResponsible}
        hiddenColumns={hiddenColumns}
        onSelectRow={(row) => onSelectRow(row)}
        data={data?.results}
        groups={data?.groups}
        view={view}
        totals={data?.totals}
        isLoading={isLoading}
        pagination={data?.pagination}
        setPage={(page) => onFilterData({ page })}
        setOrderBy={onOrderBy}
        pageSizeOptions={pageSizeOptions}
        onPageSizeChange={onPageSizeChange}
      />
    </>
  );
};
