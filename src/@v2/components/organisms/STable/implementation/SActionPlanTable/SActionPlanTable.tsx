import dynamic from 'next/dynamic';
import { groupActionPlanApplicationsByRisk } from './helpers/group-action-plan-applications-by-risk';
import { actionPlanRowSx } from './helpers/action-plan-row-sx';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { FC, useMemo, useState } from 'react';

import { SIconComments } from '@v2/assets/icons';
import { ActionPlanRiskTypeLabel } from './components/ActionPlanRiskTypeLabel/ActionPlanRiskTypeLabel';
import { OccupationalRiskTag } from '@v2/components/organisms/STable/implementation/SActionPlanTable/components/OccupationalRiskTag/OccupationalRiskTag';
import { ActionPlanBrowseGroupModel } from '@v2/models/security/models/action-plan/action-plan-browse-group.model';
import { ActionPlanBrowseResultModel } from '@v2/models/security/models/action-plan/action-plan-browse-result.model';
import { ActionPlanBrowseViewEnum } from '@v2/models/security/enums/action-plan-browse-view.enum';
import { ActionPlanOrderByEnum } from '@v2/services/security/action-plan/action-plan/browse-action-plan/service/browse-action-plan.types';
import { SSelectHRow } from '../../addons/addons-rows/SCheckSelectFullRow/SCheckSelectHRow';
import { SSelectRow } from '../../addons/addons-rows/SCheckSelectFullRow/SCheckSelectRow';
import { SIconButtonBadgeRow } from '../../addons/addons-rows/SIconButtonRow/addons/SIconButtonBadgeRow/SIconButtonBadgeRow';
import { SIconButtonRow } from '../../addons/addons-rows/SIconButtonRow/SIconButtonRow';
import { ActionPlanIdSummary } from './components/ActionPlanIdSummary';
import { STextRow } from '../../addons/addons-rows/STextRow/STextRow';
import { STablePagination } from '../../addons/addons-table/STablePagination/STablePagination';
import { STable } from '../../common/STable/STable';
import { ITableData } from '../../common/STable/STable.types';
import { STableBody } from '../../common/STableBody/STableBody';
import { STableHeader } from '../../common/STableHeader/STableHeader';
import { STableRow } from '../../common/STableRow/STableRow';
import { mapOrderByTable } from '../../helpers/map-order-by-table.helper';
import { ActionPlanHeaderRow } from './components/ActionPlanHeaderRow/ActionPlanHeaderRow';
import { ActionPlanResponsibleSelect } from './components/ActionPlanResponsibleSelect/ActionPlanResponsibleSelect';
import { ActionPlanStatusSelect } from './components/ActionPlanStatusSelect/ActionPlanStatusSelect';
import { ActionPlanValidDateSelect } from './components/ActionPlanValidDateSelect/ActionPlanValidDateSelect';
import { ActionPlanEffectivenessBadge } from './components/ActionPlanEffectivenessBadge/ActionPlanEffectivenessBadge';
import { ActionPlanExposedWorkersBadge } from './components/ActionPlanExposedWorkersBadge/ActionPlanExposedWorkersBadge';
import { ActionPlanOperationalGroupBadge } from './components/ActionPlanOperationalGroupBadge/ActionPlanOperationalGroupBadge';
import { ActionPlanRecommendationNameCell } from './components/ActionPlanRecommendationNameCell/ActionPlanRecommendationNameCell';
import { ActionPlanGroupTableRow } from './components/ActionPlanGroupTableRow/ActionPlanGroupTableRow';
import { ActionPlanRecommendationRenameDialog } from '@v2/pages/companies/action-plan/components/ActionPlanTable/components/ActionPlanRecommendationRenameDialog/ActionPlanRecommendationRenameDialog';
import { usePermissionsAccess } from '@v2/hooks/usePermissionsAccess';
import {
  computePopulationPriorityMap,
  PopulationPriorityEnum,
} from './helpers/compute-population-priority.helper';
import { ActionPlanColumnsEnum as columnsEnum } from './enums/action-plan-columns.enum';
import { getHiddenColumn } from './helpers/get-hidden-column';
import { useActionPlanActions } from './hooks/useActionPlanActions';
import { ActionPlanColumnMap as columnMap } from './maps/action-plan-column-map';
import {
  ACTION_PLAN_GROUPED_COLUMN_ORDER,
  ACTION_PLAN_LINKS_COLUMN_ORDER,
} from './maps/action-plan-column-order';
import { IActionPlanTableTableProps } from './SActionPlanTable.types';
import { Box, Typography, ButtonBase, Collapse, Tooltip } from '@mui/material';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import { useId } from 'react';
import { useSystemRiskMatrixPresentation } from '@v2/services/security/risk-matrix/hooks/useSystemRiskMatrixPresentation';
import { resolveActionPlanRiskAppearance } from './helpers/resolve-action-plan-risk-appearance';
import {
  populationPriorityColors,
  populationPriorityLabels,
} from './helpers/population-priority-presentation';
import { TasksSubActionPlanTable } from '../STaskTable/implementation/TaskTable/TasksSubActionPlanTable';

const ActionPlanRiskLinkModal = dynamic(
  () =>
    import(
      '@v2/pages/companies/action-plan/components/ActionPlanRiskLinkModal'
    ).then((mod) => mod.ActionPlanRiskLinkModal),
  { ssr: false },
);

export const SActionPlanTable: FC<IActionPlanTableTableProps> = ({
  companyId,
  data = [],
  groups = [],
  view = ActionPlanBrowseViewEnum.LINKS,
  totals,
  table,
  filters,
  setFilters,
  isLoading,
  pagination,
  setPage,
  setOrderBy,
  onSelectRow,
  hiddenColumns,
  filterColumns,
  setHiddenColumns,
  disabledResponisble,
  pageSizeOptions,
  onPageSizeChange,
}) => {
  const [riskLinkRow, setRiskLinkRow] =
    useState<ActionPlanBrowseResultModel | null>(null);
  const [priorityExpanded, setPriorityExpanded] = useState(false);
  const priorityDetailsId = useId();
  const riskPresentation = useSystemRiskMatrixPresentation();
  const isGrouped = view === ActionPlanBrowseViewEnum.GROUPED;
  const { isMasterAdmin } = usePermissionsAccess();
  const [renameRow, setRenameRow] =
    useState<ActionPlanBrowseResultModel | null>(null);
  const [expandedGroupIds, setExpandedGroupIds] = useState<
    Record<string, boolean>
  >({});
  const [expandedRiskIds, setExpandedRiskIds] = useState<
    Record<string, boolean>
  >({});
  const riskGroupsByAction = useMemo(
    () =>
      Object.fromEntries(
        groups.map((group) => [
          group.id,
          groupActionPlanApplicationsByRisk(group),
        ]),
      ),
    [groups],
  );
  const canRenameRecommendation = isMasterAdmin && !isGrouped;
  const orderByMap = mapOrderByTable(filters.orderBy);
  const { onViewComment } = useActionPlanActions();
  const applicationRows = useMemo(
    () => (isGrouped ? groups.flatMap((group) => group.applications) : data),
    [data, groups, isGrouped],
  );
  const populationPriorityMap = useMemo(
    () =>
      isGrouped
        ? computePopulationPriorityMap(applicationRows)
        : Object.fromEntries(
            applicationRows.map((row) => [
              row.id,
              row.populationPriority
                ? PopulationPriorityEnum[row.populationPriority]
                : null,
            ]),
          ),
    [applicationRows, isGrouped],
  );
  const selectIds = applicationRows.map((row) => row.id);
  const selectionAppearance = {
    icon: <RadioButtonUncheckedIcon sx={{ color: 'grey.400' }} />,
    checkedIcon: <CheckCircleIcon />,
  };
  const groupedTotalLabel =
    isGrouped && totals
      ? `${totals.acoes} ações · ${totals.vinculos} aplicações`
      : undefined;

  const columnDefs: Record<
    columnsEnum,
    ITableData<ActionPlanBrowseResultModel>
  > = {
    [columnsEnum.CHECK_BOX]: {
      column: '20px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.CHECK_BOX),
      header: (
        <SSelectHRow table={table} ids={selectIds} {...selectionAppearance} />
      ),
      row: (row) => (
        <SSelectRow table={table} id={row.id} {...selectionAppearance} />
      ),
    },
    [columnsEnum.ID]: {
      column: '35px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.ID),
      header: (
        <ActionPlanHeaderRow
          orderByMap={orderByMap}
          text={columnMap[columnsEnum.ID].label}
        />
      ),
      row: (row) => <ActionPlanIdSummary row={row} />,
    },
    [columnsEnum.ORIGIN]: {
      column: 'minmax(200px, 1fr)',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.ORIGIN),
      header: (
        <ActionPlanHeaderRow
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          field={ActionPlanOrderByEnum.ORIGIN}
          text={columnMap[columnsEnum.ORIGIN].label}
        />
      ),
      row: (row) => (
        <STextRow
          fontSize={12}
          tooltipMinLength={20}
          lineNumber={1}
          text={row.origin.name}
          bottomText={row.originType}
        />
      ),
    },
    [columnsEnum.RISK]: {
      column: 'minmax(200px, 1fr)',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.RISK),
      header: (
        <ActionPlanHeaderRow
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.RISK]: true })}
          field={ActionPlanOrderByEnum.RISK}
          text={columnMap[columnsEnum.RISK].label}
        />
      ),
      row: (row) => (
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}
        >
          <ActionPlanRiskTypeLabel
            type={row.risk.type}
            subTypes={row.risk.subTypes}
          />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <STextRow
              fontSize={12}
              text={row.risk.name}
              tooltipMinLength={20}
            />
          </Box>
        </Box>
      ),
    },
    [columnsEnum.GENERATE_SOURCE]: {
      column: '200px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.GENERATE_SOURCE),
      header: (
        <ActionPlanHeaderRow
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ [columnsEnum.GENERATE_SOURCE]: true })
          }
          text={columnMap[columnsEnum.GENERATE_SOURCE].label}
        />
      ),
      row: (row) => <STextRow text={row.generateSourceNames} />,
    },
    [columnsEnum.LEVEL]: {
      column: '100px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.LEVEL),
      header: (
        <ActionPlanHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.LEVEL]: true })}
          field={ActionPlanOrderByEnum.LEVEL}
          text={columnMap[columnsEnum.LEVEL].label}
        />
      ),
      row: (row) => (
        <ButtonBase
          aria-label={`Abrir risco ${row.risk.name} no vínculo ${row.origin.name}`}
          disabled={!row.riskGroupId}
          sx={{
            width: '100%',
            borderRadius: '999px',
            '&:focus-visible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
            },
          }}
          onClick={(event) => {
            event.stopPropagation();
            setRiskLinkRow(row);
          }}
        >
          <OccupationalRiskTag
            level={row.ocupationalRisk}
            matrixSource={row.matrixSource}
            matrixVersionId={row.matrixVersionId}
            matrixEvaluatedAt={row.matrixEvaluatedAt}
            resolvedLabel={row.resolvedLabel}
            resolvedColor={row.resolvedColor}
            classificationPresentationColor={
              row.classificationPresentationColor
            }
          />
        </ButtonBase>
      ),
    },
    [columnsEnum.EXPOSED_WORKERS]: {
      column: '90px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.EXPOSED_WORKERS),
      header: (
        <ActionPlanHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ [columnsEnum.EXPOSED_WORKERS]: true })
          }
          field={ActionPlanOrderByEnum.EXPOSED_WORKERS}
          text={columnMap[columnsEnum.EXPOSED_WORKERS].label}
        />
      ),
      row: (row) => (
        <ActionPlanExposedWorkersBadge
          count={row.exposedWorkersCount}
          priority={populationPriorityMap[row.id]}
        />
      ),
    },
    [columnsEnum.RECOMMENDATION]: {
      column: 'minmax(230px, 1fr)',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.RECOMMENDATION),
      header: (
        <ActionPlanHeaderRow
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ [columnsEnum.RECOMMENDATION]: true })
          }
          field={ActionPlanOrderByEnum.RECOMMENDATION}
          text={columnMap[columnsEnum.RECOMMENDATION].label}
        />
      ),
      row: (row) => (
        <ActionPlanRecommendationNameCell
          row={row}
          canRename={canRenameRecommendation}
          onRename={setRenameRow}
        />
      ),
    },
    [columnsEnum.OPERATIONAL_GROUP]: {
      column: '64px',
      hidden:
        isGrouped ||
        getHiddenColumn(hiddenColumns, columnsEnum.OPERATIONAL_GROUP),
      header: (
        <ActionPlanHeaderRow
          justify="center"
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ [columnsEnum.OPERATIONAL_GROUP]: true })
          }
          text={columnMap[columnsEnum.OPERATIONAL_GROUP].label}
        />
      ),
      row: (row) => (
        <Box display="flex" justifyContent="center" width="100%">
          <ActionPlanOperationalGroupBadge
            applicationsCount={row.actionApplicationsCount}
            scope={row.operationalScope}
          />
        </Box>
      ),
    },
    [columnsEnum.STATUS]: {
      column: '100px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.STATUS),
      header: (
        <ActionPlanHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.STATUS]: true })}
          field={ActionPlanOrderByEnum.STATUS}
          text={columnMap[columnsEnum.STATUS].label}
        />
      ),
      row: (row) => (
        <ActionPlanStatusSelect
          companyId={companyId}
          row={row}
          applications={
            isGrouped
              ? groups.find((group) =>
                  group.applications.some(
                    (application) => application.id === row.id,
                  ),
                )?.applications
              : undefined
          }
        />
      ),
    },
    [columnsEnum.EFFECTIVENESS]: {
      column: '130px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.EFFECTIVENESS),
      header: (
        <ActionPlanHeaderRow
          justify="center"
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ [columnsEnum.EFFECTIVENESS]: true })
          }
          text={columnMap[columnsEnum.EFFECTIVENESS].label}
        />
      ),
      row: (row) => <ActionPlanEffectivenessBadge row={row} />,
    },
    [columnsEnum.RESPONSIBLE]: {
      column: '150px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.RESPONSIBLE),
      header: (
        <ActionPlanHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.RESPONSIBLE]: true })}
          field={ActionPlanOrderByEnum.RESPONSIBLE}
          text={columnMap[columnsEnum.RESPONSIBLE].label}
        />
      ),
      row: (row) => (
        <ActionPlanResponsibleSelect
          disabled={disabledResponisble}
          companyId={companyId}
          row={row}
        />
      ),
    },
    [columnsEnum.CREATED_AT]: {
      column: '100px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.CREATED_AT),
      header: (
        <ActionPlanHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.CREATED_AT]: true })}
          field={ActionPlanOrderByEnum.CREATED_AT}
          text={columnMap[columnsEnum.CREATED_AT].label}
        />
      ),
      row: (row) => <STextRow justify="center" text={row.formatedCreatedAt} />,
    },
    [columnsEnum.UPDATED_AT]: {
      column: '100px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.UPDATED_AT),
      header: (
        <ActionPlanHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.UPDATED_AT]: true })}
          field={ActionPlanOrderByEnum.UPDATED_AT}
          text={columnMap[columnsEnum.UPDATED_AT].label}
        />
      ),
      row: (row) => <STextRow justify="center" text={row.formatedUpdatedAt} />,
    },
    [columnsEnum.VALID_DATE]: {
      column: '170px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.VALID_DATE),
      header: (
        <ActionPlanHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.VALID_DATE]: true })}
          field={ActionPlanOrderByEnum.VALID_DATE}
          text={columnMap[columnsEnum.VALID_DATE].label}
        />
      ),
      row: (row) => (
        <ActionPlanValidDateSelect row={row} companyId={companyId} />
      ),
    },
    [columnsEnum.COMMENT]: {
      column: '72px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.COMMENT),
      header: (
        <Tooltip
          title="Comentários e histórico da medida. Clique no ícone para consultar; o número indica a quantidade de comentários registrados."
          arrow
          describeChild
        >
          <Box
            tabIndex={0}
            aria-label="Notas: comentários e histórico da medida"
          >
            <ActionPlanHeaderRow
              justify="center"
              orderByMap={orderByMap}
              onHidden={() => setHiddenColumns({ [columnsEnum.COMMENT]: true })}
              text={columnMap[columnsEnum.COMMENT].label}
            />
          </Box>
        </Tooltip>
      ),
      row: (row) => (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <SIconButtonRow
            disabled={!row.comments.length}
            tooltip={
              row.comments.length ? 'Ver comentários' : 'Nenhum comentário'
            }
            iconButtonProps={{
              sx: {
                color: 'text.primary',
                '&.Mui-disabled': { color: 'text.secondary', opacity: 1 },
              },
            }}
            onClick={() => onViewComment(row)}
          >
            <SIconButtonBadgeRow content={row.comments.length}>
              <SIconComments />
            </SIconButtonBadgeRow>
          </SIconButtonRow>
        </Box>
      ),
    },
  };

  const tableRows = (
    isGrouped
      ? ACTION_PLAN_GROUPED_COLUMN_ORDER
      : ACTION_PLAN_LINKS_COLUMN_ORDER
  ).map((column) => columnDefs[column]);

  const visibleTableColumns = tableRows.filter(({ hidden }) => !hidden);
  const headerMinWidth = visibleTableColumns.reduce(
    (width, { column }) => width + Number(column.match(/(\d+)px/)?.[1] ?? 0),
    Math.max(0, visibleTableColumns.length - 1) * 10 + 24,
  );

  return (
    <>
      {riskLinkRow && (
        <ActionPlanRiskLinkModal
          companyId={companyId}
          row={riskLinkRow}
          onClose={() => setRiskLinkRow(null)}
        />
      )}
      {!isGrouped && (
        <Box
          component="aside"
          aria-label="Legenda de priorização"
          sx={{
            mb: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            maxWidth: '100%',
          }}
        >
          <ButtonBase
            onClick={() => setPriorityExpanded((value) => !value)}
            aria-expanded={priorityExpanded}
            aria-controls={priorityDetailsId}
            sx={{
              alignSelf: 'flex-start',
              borderRadius: '999px',
              px: 4,
              py: 3,
              gap: 3,
              color: 'text.secondary',
              fontSize: 13,
              '&:hover': { color: 'text.primary' },
              '&.Mui-focusVisible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
              },
            }}
          >
            <ArrowRightIcon
              sx={{
                fontSize: 20,
                transform: priorityExpanded ? 'rotate(90deg)' : 'none',
              }}
            />
            Como funciona a prioridade
          </ButtonBase>
          <Collapse in={priorityExpanded} id={priorityDetailsId}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                px: 4,
                py: 3,
              }}
            >
              <Typography variant="body2" color="text.primary">
                <strong>1º Risco ocupacional:</strong> arco esquerdo acompanha a
                cor do risco. <strong>2º Quantidade de expostos:</strong> arco
                direito indica a prioridade dentro do mesmo nível de risco.
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px',
                  alignItems: 'center',
                }}
              >
                {Object.values(PopulationPriorityEnum).map((priority) => (
                  <Box
                    key={priority}
                    sx={{
                      display: 'flex',
                      gap: '5px',
                      alignItems: 'center',
                      color: (theme) =>
                        populationPriorityColors(theme, priority).color,
                    }}
                  >
                    <Box
                      aria-hidden
                      sx={{
                        width: 12,
                        height: 12,
                        border: '2px solid',
                        borderRadius: '50%',
                        borderColor: (theme) =>
                          populationPriorityColors(theme, priority).borderColor,
                      }}
                    />
                    <Typography variant="body2" color="inherit">
                      {populationPriorityLabels[priority]}
                    </Typography>
                  </Box>
                ))}
              </Box>
              <Typography variant="caption" color="text.secondary">
                Expostos: alta = maior quantidade; média = faixa intermediária;
                baixa = menores quantidades. Comparação sobre todo o resultado
                filtrado, independente da página. Sem expostos: sem prioridade.
              </Typography>
            </Box>
          </Collapse>
        </Box>
      )}
      <STable
        isLoadingMore={isLoading}
        table={tableRows}
        sx={{ overflow: 'visible' }}
        data={data}
        renderHeader={(headers) => (
          <STableHeader
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 2,
              backgroundColor: 'background.default',
              minWidth: headerMinWidth,
              borderBottom: '2px solid',
              borderBottomColor: (theme) =>
                theme.palette.mode === 'dark'
                  ? theme.palette.common.white
                  : theme.palette.text.primary,
              '& > div': { fontWeight: 700 },
            }}
          >
            {headers}
          </STableHeader>
        )}
        renderBody={({ data: bodyData, rows }) => (
          <STableBody
            rows={
              isGrouped
                ? (groups as unknown as ActionPlanBrowseResultModel[])
                : bodyData
            }
            renderRow={(row) => {
              if (isGrouped) {
                const group = row as unknown as ActionPlanBrowseGroupModel;
                const expanded = !!expandedGroupIds[group.id];

                return (
                  <Box
                    key={group.id}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <ActionPlanGroupTableRow
                      companyId={companyId}
                      disabledResponsible={disabledResponisble}
                      group={group}
                      expanded={expanded}
                      hiddenColumns={hiddenColumns}
                      onToggle={() =>
                        setExpandedGroupIds((current) => ({
                          ...current,
                          [group.id]: !current[group.id],
                        }))
                      }
                    />
                    {expanded &&
                      (riskGroupsByAction[group.id] ?? []).map((riskGroup) => {
                        const nested =
                          (riskGroupsByAction[group.id]?.length ?? 0) > 1;
                        const riskExpanded =
                          !nested || !!expandedRiskIds[riskGroup.id];
                        return (
                          <Box
                            key={riskGroup.id}
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                              pl: nested ? '8px' : 0,
                            }}
                          >
                            {nested && (
                              <ActionPlanGroupTableRow
                                companyId={companyId}
                                disabledResponsible={disabledResponisble}
                                group={riskGroup}
                                riskSubgroup
                                expanded={riskExpanded}
                                hiddenColumns={hiddenColumns}
                                onToggle={() =>
                                  setExpandedRiskIds((current) => ({
                                    ...current,
                                    [riskGroup.id]: !current[riskGroup.id],
                                  }))
                                }
                              />
                            )}
                            {riskExpanded &&
                              riskGroup.applications.map((application) => (
                                <Box key={application.id} pl="8px">
                                  <STableRow
                                    clickable
                                    onClick={() => onSelectRow(application)}
                                    minHeight={35}
                                    sx={actionPlanRowSx(
                                      resolveActionPlanRiskAppearance(
                                        {
                                          ...application,
                                          level: application.ocupationalRisk,
                                        },
                                        riskPresentation,
                                      ).borderColor,
                                      populationPriorityMap[application.id],
                                    )}
                                  >
                                    {rows.map((render) => render(application))}
                                  </STableRow>
                                  {application.uuid.id && (
                                    <Box mx={-1}>
                                      <TasksSubActionPlanTable
                                        companyId={companyId}
                                        actionPlanId={application.uuid.id}
                                      />
                                    </Box>
                                  )}
                                </Box>
                              ))}
                          </Box>
                        );
                      })}
                  </Box>
                );
              }

              const linkRow = row as ActionPlanBrowseResultModel;
              const riskAppearance = resolveActionPlanRiskAppearance(
                {
                  ...linkRow,
                  level: linkRow.ocupationalRisk,
                },
                riskPresentation,
              );
              const populationPriority = populationPriorityMap[linkRow.id];

              return (
                <Box key={linkRow.id}>
                  <STableRow
                    clickable
                    onClick={() => onSelectRow(linkRow)}
                    minHeight={35}
                    sx={actionPlanRowSx(
                      riskAppearance.borderColor,
                      populationPriority,
                    )}
                  >
                    {rows.map((render) => render(linkRow))}
                  </STableRow>
                  {linkRow.uuid.id && (
                    <Box mx={-1}>
                      <TasksSubActionPlanTable
                        companyId={companyId}
                        actionPlanId={linkRow.uuid.id}
                      />
                    </Box>
                  )}
                </Box>
              );
            }}
          />
        )}
      />
      <Box
        sx={{
          '&&&& .MuiPagination-root .MuiPaginationItem-root.MuiButtonBase-root':
            {
              borderRadius: '50%',
              width: 32,
              minWidth: '32px',
              maxWidth: '32px',
              height: 32,
              minHeight: '32px',
              p: 0,
            },
        }}
      >
        <STablePagination
          isLoading={isLoading}
          total={pagination?.total}
          limit={pagination?.limit}
          page={pagination?.page}
          setPage={setPage}
          pageSizeOptions={pageSizeOptions}
          onPageSizeChange={onPageSizeChange}
          totalLabel={groupedTotalLabel}
        />
      </Box>
      <ActionPlanRecommendationRenameDialog
        companyId={companyId}
        row={renameRow}
        onClose={() => setRenameRow(null)}
      />
    </>
  );
};
