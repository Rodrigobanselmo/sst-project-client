import RadioButtonUnchecked from '@mui/icons-material/RadioButtonUnchecked';
import ReportOutlined from '@mui/icons-material/ReportOutlined';
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined';
import CheckCircle from '@mui/icons-material/CheckCircle';
import RemoveCircle from '@mui/icons-material/RemoveCircle';
import { useTableSelect } from '../../hooks/useTableSelect';
import { FC, MouseEvent } from 'react';

import EditIcon from 'assets/icons/SEditIcon';
import { Box, IconButton, Tooltip, useTheme } from '@mui/material';
import { Theme } from '@mui/material/styles';
import {
  CharacterizationOfficeCoverageSummary,
  formatCharacterizationCargoTooltipLines,
} from '@v2/pages/companies/characterizations/components/CharacterizationTable/characterization-office-coverage.util';
import { brandIdentityGlyphDarkSx } from 'configs/theme/brand-identity-fill';
import { CharacterizationBrowseResultModel } from '@v2/models/security/models/characterization/characterization-browse-result.model';
import { CharacterizationQuickCountCell } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/CharacterizationQuickCountCell';
import { CharacterizationRisksQuickCell } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/CharacterizationRisksQuickCell';
import { CharacterizationTechnicalContentCell } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/CharacterizationTechnicalContentCell';
import { CharacterizationEnvironmentalParamsCell } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/CharacterizationEnvironmentalParamsCell';
import { INACTIVE_ACTION_TOOLTIP } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/invalidate-characterization-inventory';
import { shouldShowQuickUnlink } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/characterization-link-cleanup.util';
import { CharacterizationOrderByEnum } from '@v2/services/security/characterization/characterization/browse-characterization/service/browse-characterization.types';
import { SIconButtonRow } from '../../addons/addons-rows/SIconButtonRow/SIconButtonRow';
import { SInputNumberButtonRow } from '../../addons/addons-rows/SInputNumberButtonRow/SInputNumberButtonRow';
import { SSelectHRow } from '../../addons/addons-rows/SCheckSelectFullRow/SCheckSelectHRow';
import { SSelectRow } from '../../addons/addons-rows/SCheckSelectFullRow/SCheckSelectRow';
import { SStatusButtonRow } from '../../addons/addons-rows/SStatusButtonRow/SStatusButtonRow';
import { STextRow } from '../../addons/addons-rows/STextRow/STextRow';
import { STablePagination } from '../../addons/addons-table/STablePagination/STablePagination';
import { STable } from '../../common/STable/STable';
import { ITableData } from '../../common/STable/STable.types';
import { STableBody } from '../../common/STableBody/STableBody';
import { STableHeader } from '../../common/STableHeader/STableHeader';
import { STableHRow } from '../../common/STableHRow/STableHRow';
import { STableRow } from '../../common/STableRow/STableRow';
import { mapOrderByTable } from '../../helpers/map-order-by-table.helper';
import { CharacterizationHeaderRow } from './components/CharacterizationHeaderRow/CharacterizationHeaderRow';
import { CharacterizationColumnsEnum as columnsEnum } from './enums/characterization-columns.enum';
import { getHiddenColumn } from './helpers/get-hidden-column';
import { CharacterizationColumnMap as columnMap } from './maps/characterization-column-map';
import { CharacterizationTypeMap } from './maps/characterization-type-map';
import { HirarchyTypeMap } from './maps/hierarchy-type-map';
import { ICharacterizationTableTableProps } from './SCharacterizationTable.types';
import {
  characterizationStagePresentation,
  developmentOpenPendencyTooltip,
  developmentWaiverCaveatTooltip,
  RISKS_WITHOUT_OFFICES_MESSAGE,
} from '@v2/pages/companies/characterizations/components/CharacterizationTable/characterization-stage-presentation.util';

/** Poppins 12px of the longest automatic stage, plus balanced arrow padding. */
const STAGE_INDICATOR_WIDTH = 252;
const STAGE_CAVEAT_SLOT = 16;

const caveatTooltipSurface = (theme: Theme) => ({
  bgcolor:
    theme.palette.mode === 'dark'
      ? theme.palette.gray[700]
      : theme.palette.gray[800],
  color: theme.palette.gray[50],
  borderColor:
    theme.palette.mode === 'dark'
      ? theme.palette.gray[500]
      : theme.palette.gray[700],
});

function StageOpenPendencyButton({
  count,
  onOpen,
}: {
  count: number;
  onOpen: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const notice = developmentOpenPendencyTooltip(count);
  const summary = `${notice.intro} ${notice.action}`;
  return (
    <Tooltip
      arrow
      placement="top"
      title={
        <Box
          sx={{
            color: 'inherit',
            fontSize: 12,
            fontWeight: 400,
            lineHeight: 1.45,
          }}
        >
          <Box component="p" sx={{ m: 0 }}>
            {notice.intro}
          </Box>
          <Box component="p" sx={{ m: '8px 0 0' }}>
            {notice.action}
          </Box>
        </Box>
      }
      slotProps={{
        tooltip: {
          sx: (theme) => {
            const surface = caveatTooltipSurface(theme);
            return {
              bgcolor: surface.bgcolor,
              color: surface.color,
              border: '1px solid',
              borderColor: surface.borderColor,
              maxWidth: 320,
              px: '12px',
              py: '8px',
            };
          },
        },
        arrow: {
          sx: (theme) => ({ color: caveatTooltipSurface(theme).bgcolor }),
        },
      }}
    >
      <IconButton
        size="small"
        aria-label={summary}
        onMouseDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          onOpen(event);
        }}
        sx={{
          p: 0,
          width: STAGE_CAVEAT_SLOT,
          height: STAGE_CAVEAT_SLOT,
          minWidth: STAGE_CAVEAT_SLOT,
          minHeight: STAGE_CAVEAT_SLOT,
          color: (theme) =>
            theme.palette.mode === 'dark'
              ? theme.palette.error.light
              : theme.palette.error.main,
        }}
      >
        <ReportOutlined sx={{ fontSize: 16 }} />
      </IconButton>
    </Tooltip>
  );
}

function StageWaiverCaveatButton({
  labels,
  onOpen,
}: {
  labels: string[];
  onOpen: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const caveat = developmentWaiverCaveatTooltip(labels);
  const summary = [
    caveat.intro,
    ...caveat.items.map((item) => `${item}.`),
    caveat.action,
  ].join(' ');

  return (
    <Tooltip
      arrow
      placement="top"
      title={
        <Box
          sx={{
            color: 'inherit',
            fontSize: 12,
            fontWeight: 400,
            lineHeight: 1.45,
          }}
        >
          <Box component="p" sx={{ m: 0 }}>
            {caveat.intro}
          </Box>
          {caveat.items.length ? (
            <Box component="ul" sx={{ m: '8px 0', pl: '18px' }}>
              {caveat.items.map((item, index) => (
                <Box component="li" key={`${item}-${index}`} sx={{ m: 0 }}>
                  {item}.
                </Box>
              ))}
            </Box>
          ) : null}
          <Box component="p" sx={{ m: 0 }}>
            {caveat.action}
          </Box>
        </Box>
      }
      slotProps={{
        tooltip: {
          sx: (theme) => {
            const surface = caveatTooltipSurface(theme);
            return {
              bgcolor: surface.bgcolor,
              color: surface.color,
              border: '1px solid',
              borderColor: surface.borderColor,
              maxWidth: 320,
              px: '12px',
              py: '8px',
            };
          },
        },
        arrow: {
          sx: (theme) => ({ color: caveatTooltipSurface(theme).bgcolor }),
        },
      }}
    >
      <IconButton
        size="small"
        aria-label={summary}
        onMouseDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          onOpen(event);
        }}
        sx={{
          p: 0,
          width: STAGE_CAVEAT_SLOT,
          height: STAGE_CAVEAT_SLOT,
          minWidth: STAGE_CAVEAT_SLOT,
          minHeight: STAGE_CAVEAT_SLOT,
          color: (theme) =>
            theme.palette.mode === 'dark'
              ? theme.palette.warning.light
              : theme.palette.warning.dark,
        }}
      >
        <WarningAmberOutlined sx={{ fontSize: 16 }} />
      </IconButton>
    </Tooltip>
  );
}

const hierarchyTypeLabels = Object.fromEntries(
  Object.entries(HirarchyTypeMap).map(([type, value]) => [type, value.label]),
);

function characterizationCargoPresentation(
  row: CharacterizationBrowseResultModel,
  officeCoverageById?: Record<string, CharacterizationOfficeCoverageSummary>,
) {
  const explicit = row.hierarchies ?? [];
  const coverage = officeCoverageById?.[row.id];
  const explicitLines = explicit.map(
    (hierarchy) =>
      `(${HirarchyTypeMap[hierarchy.type]?.label || hierarchy.type}) ${hierarchy.name}`,
  );

  if (!coverage) {
    return {
      count: explicit.length,
      showZeroCount: false,
      lines: explicitLines.length
        ? explicitLines
        : ['Gerenciar cargos vinculados'],
    };
  }

  return {
    count: coverage.effectiveOfficeCount,
    showZeroCount: coverage.effectiveOfficeCount === 0 && explicit.length > 0,
    lines: formatCharacterizationCargoTooltipLines({
      summary: coverage,
      explicitHierarchies: explicit,
      typeLabels: hierarchyTypeLabels,
    }),
  };
}

export const SCharacterizationTable: FC<ICharacterizationTableTableProps> = ({
  data = [],
  table,
  filters,
  setFilters,
  isLoading,
  hideEmpty,
  contentEmpty,
  pagination,
  setPage,
  setOrderBy,
  statusButtonProps,
  onEditStage,
  onResolvePendencies,
  onReanalyze,
  onEditPosition,
  onSelectRow,
  onEditRow,
  onQuickRisks,
  onQuickCargos,
  onQuickUnlinkCargo,
  canQuickUnlinkCargo = false,
  quickUnlinkCargoLoadingId = null,
  onQuickPhotos,
  onQuickRename,
  onQuickType,
  onQuickTechnicalContent,
  onQuickAiAssist,
  onQuickAiSummary,
  onQuickEnvironmentalParams,
  hiddenColumns,
  filterColumns,
  setHiddenColumns,
  pageSizeOptions,
  onPageSizeChange,
  part = 'full',
  officeCoverageById,
}) => {
  useTableSelect((state) => state.versions[table]);
  const selectedIds = useTableSelect((state) => state.getIds)(table)();
  const selectionAppearance = {
    icon: <RadioButtonUnchecked />,
    checkedIcon: <CheckCircle />,
    indeterminateIcon: <RemoveCircle />,
  };
  const isDark = useTheme().palette.mode === 'dark';
  const orderByMap = mapOrderByTable(filters.orderBy);

  const tableRows: ITableData<CharacterizationBrowseResultModel>[] = [
    {
      column: '20px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.CHECK_BOX),
      header: (
        <SSelectHRow
          table={table}
          ids={data.map((row) => row.id)}
          {...selectionAppearance}
          checked={
            data.length > 0 && data.every((row) => selectedIds.includes(row.id))
          }
          indeterminate={
            data.some((row) => selectedIds.includes(row.id)) &&
            !data.every((row) => selectedIds.includes(row.id))
          }
          inputProps={{
            'aria-label': 'Selecionar todos os elementos desta página',
          }}
        />
      ),
      row: (row) => (
        <SSelectRow
          table={table}
          id={row.id}
          {...selectionAppearance}
          inputProps={{ 'aria-label': `Selecionar elemento ${row.name}` }}
        />
      ),
    },
    {
      column: 'minmax(200px, 1fr)',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.NAME),
      header: (
        <CharacterizationHeaderRow
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          field={CharacterizationOrderByEnum.NAME}
          text={columnMap[columnsEnum.NAME].label}
        />
      ),
      row: (row) => (
        <Box display="flex" alignItems="center" gap={0.5}>
          <Box flex={1} minWidth={0}>
            <STextRow text={row.name} />
          </Box>
          {onQuickRename ? (
            <Tooltip
              title={
                row.isInactive ? INACTIVE_ACTION_TOOLTIP : 'Renomear elemento'
              }
            >
              <span onClick={(e) => e.stopPropagation()}>
                <IconButton
                  size="small"
                  disabled={row.isInactive}
                  aria-label="Renomear elemento"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!row.isInactive) onQuickRename(row);
                  }}
                  sx={{ p: 0.25 }}
                >
                  <EditIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </span>
            </Tooltip>
          ) : null}
        </Box>
      ),
    },
    {
      column: '150px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.TYPE),
      header: (
        <CharacterizationHeaderRow
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ ...hiddenColumns, [columnsEnum.TYPE]: true })
          }
          field={CharacterizationOrderByEnum.TYPE}
          text={columnMap[columnsEnum.TYPE].label}
        />
      ),
      row: (row) =>
        onQuickType ? (
          <Box onClick={(e: MouseEvent) => e.stopPropagation()}>
            <Tooltip
              title={
                row.isInactive
                  ? INACTIVE_ACTION_TOOLTIP
                  : 'Alterar tipo do elemento'
              }
            >
              <span>
                <Box
                  component="button"
                  type="button"
                  disabled={row.isInactive}
                  onClick={() => {
                    if (!row.isInactive) onQuickType(row);
                  }}
                  sx={{
                    border: 0,
                    background: 'none',
                    cursor: row.isInactive ? 'not-allowed' : 'pointer',
                    color: (theme) =>
                      row.isInactive
                        ? theme.palette.text.disabled
                        : theme.palette.mode === 'light'
                          ? theme.palette.text.primary
                          : theme.palette.primary.main,
                    textDecoration: row.isInactive ? 'none' : 'underline',
                    fontSize: 13,
                    p: 0,
                    textAlign: 'left',
                  }}
                >
                  {CharacterizationTypeMap[row.type].rowLabel}
                </Box>
              </span>
            </Tooltip>
          </Box>
        ) : (
          <STextRow text={CharacterizationTypeMap[row.type].rowLabel} />
        ),
    },
    {
      column: '90px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.PHOTOS),
      header: (
        <CharacterizationHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ ...hiddenColumns, [columnsEnum.PHOTOS]: true })
          }
          field={CharacterizationOrderByEnum.PHOTOS}
          text={columnMap[columnsEnum.PHOTOS].label}
        />
      ),
      row: (row) =>
        onQuickPhotos ? (
          <CharacterizationQuickCountCell
            count={(row.photos ?? []).length}
            disabled={row.isInactive}
            disabledReason={INACTIVE_ACTION_TOOLTIP}
            emptyTooltip="Adicionar fotografia"
            countTooltip="Gerenciar fotografias"
            addTooltip="Adicionar fotografia"
            onOpen={() => onQuickPhotos(row, false)}
            onAdd={() => onQuickPhotos(row, true)}
          />
        ) : (
          <STextRow justify="center" text={String(row.photos?.length ?? 0)} />
        ),
    },
    {
      column: '100px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.CREATED_AT),
      header: (
        <CharacterizationHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({
              ...hiddenColumns,
              [columnsEnum.CREATED_AT]: true,
            })
          }
          field={CharacterizationOrderByEnum.CREATED_AT}
          text={columnMap[columnsEnum.CREATED_AT].label}
        />
      ),
      row: (row) => (
        <STextRow
          justify="center"
          text={row.formatedCreatedAt.date}
          tooltipTitle={row.formatedCreatedAt.fullTime}
        />
      ),
    },
    {
      column: '100px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.UPDATED_AT),
      header: (
        <CharacterizationHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({
              ...hiddenColumns,
              [columnsEnum.UPDATED_AT]: true,
            })
          }
          field={CharacterizationOrderByEnum.UPDATED_AT}
          text={columnMap[columnsEnum.UPDATED_AT].label}
        />
      ),
      row: (row) => (
        <STextRow
          justify="center"
          text={row.formatedUpdatedAt.date}
          tooltipTitle={row.formatedUpdatedAt.fullTime}
        />
      ),
    },
    {
      column: '70px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.ORDER),
      header: (
        <CharacterizationHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ ...hiddenColumns, [columnsEnum.ORDER]: true })
          }
          field={CharacterizationOrderByEnum.ORDER}
          text={columnMap[columnsEnum.ORDER].label}
        />
      ),
      row: (row) => (
        <Box sx={{ '& [data-row-control]': { borderRadius: '999px' } }}>
          <SInputNumberButtonRow
            label={row.order}
            onSelect={(order) => onEditPosition(order, row)}
          />
        </Box>
      ),
    },
    {
      column: '70px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.RISKS),
      header: (
        <CharacterizationHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ ...hiddenColumns, [columnsEnum.RISKS]: true })
          }
          field={CharacterizationOrderByEnum.RISKS}
          text={columnMap[columnsEnum.RISKS].label}
        />
      ),
      row: (row) =>
        onQuickRisks ? (
          <CharacterizationRisksQuickCell
            count={(row.risks ?? []).length}
            countTooltip={
              (row.risks ?? []).map((risk) => risk.name).join('\n') ||
              'Abrir Fatores de Risco'
            }
            onOpenFactors={() => onQuickRisks(row, 'factors')}
            onOpenAiAnalysis={() => onQuickRisks(row, 'ai')}
            aiDisabled={row.isInactive}
            aiDisabledReason={INACTIVE_ACTION_TOOLTIP}
            aiTooltip="Analisar riscos com IA"
          />
        ) : (
          <STextRow
            justify="center"
            text={(row.risks ?? []).length || '-'}
            tooltipTitle={
              <div>
                {(row.risks ?? []).map((risk) => (
                  <p key={risk.id}>{risk.name}</p>
                ))}
              </div>
            }
          />
        ),
    },
    {
      column: '70px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.PROFILES),
      header: (
        <CharacterizationHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ ...hiddenColumns, [columnsEnum.PROFILES]: true })
          }
          field={CharacterizationOrderByEnum.PROFILES}
          text={columnMap[columnsEnum.PROFILES].label}
        />
      ),
      row: (row) => (
        <STextRow
          justify="center"
          text={(row.profiles ?? []).length || '-'}
          tooltipTitle={
            <div>
              {(row.profiles ?? []).map((profile) => (
                <p key={profile.id}>{profile.name}</p>
              ))}
            </div>
          }
        />
      ),
    },
    {
      column: '128px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.TECHNICAL_CONTENT),
      header: (
        <STableHRow boxProps={{ justifyContent: 'center' }}>
          {columnMap[columnsEnum.TECHNICAL_CONTENT].label}
        </STableHRow>
      ),
      row: (row) =>
        onQuickTechnicalContent || onQuickAiAssist || onQuickAiSummary ? (
          <CharacterizationTechnicalContentCell
            row={row}
            onOpen={() => onQuickTechnicalContent?.(row)}
            onOpenAssist={() => onQuickAiAssist?.(row)}
            onOpenSummary={() => onQuickAiSummary?.(row)}
          />
        ) : (
          <STextRow justify="center" text="-" />
        ),
    },
    {
      column: '130px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.ENVIRONMENTAL_PARAMS),
      header: (
        <STableHRow boxProps={{ justifyContent: 'center' }}>
          {columnMap[columnsEnum.ENVIRONMENTAL_PARAMS].label}
        </STableHRow>
      ),
      row: (row) =>
        onQuickEnvironmentalParams ? (
          <CharacterizationEnvironmentalParamsCell
            row={row}
            onOpen={() => onQuickEnvironmentalParams(row)}
          />
        ) : (
          <STextRow justify="center" text="-" />
        ),
    },
    {
      column: '90px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.HIERARCHY),
      header: (
        <CharacterizationHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({
              ...hiddenColumns,
              [columnsEnum.HIERARCHY]: true,
            })
          }
          field={CharacterizationOrderByEnum.HIERARCHY}
          text={columnMap[columnsEnum.HIERARCHY].label}
          orderDisabled
        />
      ),
      row: (row) => {
        const cargoBase = characterizationCargoPresentation(
          row,
          officeCoverageById,
        );
        const cargo = row.risksWithoutEffectiveOffices
          ? { ...cargoBase, showZeroCount: true }
          : cargoBase;
        const tooltip = (
          <div>
            {cargo.lines.map((line, index) => (
              <div key={`${row.id}-${index}`}>{line}</div>
            ))}
            {row.risksWithoutEffectiveOffices ? (
              <div>{RISKS_WITHOUT_OFFICES_MESSAGE}</div>
            ) : null}
          </div>
        );

        return onQuickCargos ? (
          <CharacterizationQuickCountCell
            count={cargo.count}
            showZeroCount={cargo.showZeroCount}
            disabled={row.isInactive}
            disabledReason={INACTIVE_ACTION_TOOLTIP}
            emptyTooltip="Adicionar cargo ao elemento"
            countTooltip={tooltip}
            addTooltip="Adicionar cargo ao elemento"
            onOpen={() => onQuickCargos(row, false)}
            onAdd={() => onQuickCargos(row, true)}
            showQuickUnlink={
              canQuickUnlinkCargo &&
              shouldShowQuickUnlink((row.hierarchies ?? []).length)
            }
            onQuickUnlink={
              onQuickUnlinkCargo ? () => onQuickUnlinkCargo(row) : undefined
            }
            quickUnlinkLoading={quickUnlinkCargoLoadingId === row.id}
            quickUnlinkTooltip="Remover vínculo do cargo"
          />
        ) : (
          <STextRow
            justify="center"
            text={cargo.showZeroCount ? '0' : cargo.count || '-'}
            tooltipTitle={tooltip}
          />
        );
      },
    },
    {
      column: '320px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.STAGE),
      header: (
        <CharacterizationHeaderRow
          justify="center"
          isFiltered={!!filters.stageIds?.length}
          onClean={() => setFilters({ ...filters, stageIds: [] })}
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ ...hiddenColumns, [columnsEnum.STAGE]: true })
          }
          filters={filterColumns[columnsEnum.STAGE]}
          field={CharacterizationOrderByEnum.STAGE}
          text={columnMap[columnsEnum.STAGE].label}
          orderDisabled
        />
      ),
      row: (row) => {
        const stage = characterizationStagePresentation(row);
        return (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              width: '100%',
              minHeight: 28,
            }}
          >
            <Box sx={{ width: STAGE_INDICATOR_WIDTH, flex: '0 0 auto' }}>
              <SStatusButtonRow
                label={stage.label}
                color={stage.color}
                tooltip={stage.tooltip}
                labelSx={{
                  flex: 1,
                  minWidth: 0,
                  width: '100%',
                  textAlign: 'center',
                  px: '20px',
                }}
                buttonProps={{
                  px: 0,
                  pr: 0,
                  py: 0,
                  sx: {
                    height: 28,
                    minHeight: 28,
                    boxSizing: 'border-box',
                    position: 'relative',
                    borderRadius: '999px',
                    '& .MuiSvgIcon-root': {
                      position: 'absolute',
                      right: 4,
                      top: '50%',
                      transform: 'translateY(-50%)',
                    },
                  },
                }}
                popperStatusProps={{
                  ...statusButtonProps,
                  onSelect: (id) => onEditStage(id, row),
                  auxiliaryActions:
                    onResolvePendencies && onReanalyze
                      ? [
                          {
                            key: 'resolve',
                            label: 'Resolver pendências',
                            onClick: () => onResolvePendencies(row),
                          },
                          {
                            key: 'reanalyze',
                            label: 'Reanalisar',
                            onClick: () => onReanalyze(row),
                          },
                        ]
                      : undefined,
                }}
              />
            </Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                flex: '0 0 auto',
              }}
            >
              <Box
                sx={{
                  width: STAGE_CAVEAT_SLOT,
                  height: STAGE_CAVEAT_SLOT,
                  flex: '0 0 auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {stage.showOpenPendencies ? (
                  <StageOpenPendencyButton
                    count={stage.openPendencyCount}
                    onOpen={(event) => {
                      event.stopPropagation();
                      onResolvePendencies?.(row);
                    }}
                  />
                ) : null}
              </Box>
              <Box
                sx={{
                  width: STAGE_CAVEAT_SLOT,
                  height: STAGE_CAVEAT_SLOT,
                  flex: '0 0 auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {stage.showCaveat ? (
                  <StageWaiverCaveatButton
                    labels={stage.caveatLabels}
                    onOpen={(event) => {
                      event.stopPropagation();
                      onResolvePendencies?.(row);
                    }}
                  />
                ) : null}
              </Box>
            </Box>
          </Box>
        );
      },
    },
    {
      column: '80px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.EDIT),
      header: (
        <STableHRow justify="center">
          {columnMap[columnsEnum.EDIT].label}
        </STableHRow>
      ),
      row: (row) => (
        <SIconButtonRow
          onClick={() => (onEditRow ?? onSelectRow)(row)}
          iconButtonProps={{
            sx: isDark ? brandIdentityGlyphDarkSx : undefined,
          }}
        >
          <EditIcon />
        </SIconButtonRow>
      ),
    },
  ];

  if (part === 'header') {
    return (
      <STable
        table={tableRows}
        data={[]}
        renderHeader={(headers) => (
          <STableHeader
            sx={{
              mt: 8,
              mb: 0,
              pb: 2,
              borderBottom: part === 'header' ? 0 : '2px solid',
              borderColor: 'text.primary',
              '&& > div, && .MuiTypography-root, && .table-row-text': {
                color: 'text.primary',
                fontWeight: 700,
              },
            }}
          >
            {headers}
          </STableHeader>
        )}
        renderBody={() => null}
      />
    );
  }

  if (part === 'body') {
    return (
      <>
        <STable
          isLoadingMore={isLoading}
          table={tableRows}
          data={data}
          renderHeader={() => null}
          renderBody={({ data: rowsData, rows }) => (
            <STableBody
              rows={rowsData}
              hideEmpty={hideEmpty}
              contentEmpty={contentEmpty}
              renderRow={(row) => (
                <STableRow
                  status={row.isInactive ? 'inactive' : 'none'}
                  clickable
                  onClick={() => onSelectRow(row)}
                  tabIndex={0}
                  role="group"
                  aria-label={`Editar caracterização: ${row.name}`}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) return;
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelectRow(row);
                    }
                  }}
                  key={row.id}
                  minHeight={35}
                  sx={{
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                      outlineOffset: 2,
                    },
                    '&:first-child': { mt: 4 },
                    borderRadius: '999px',
                    border: '1px solid',
                    borderColor: row.isInactive ? 'error.dark' : 'divider',
                    boxShadow: 'none',
                    WebkitBoxShadow: 'none',
                    px: 10,
                    backgroundColor: 'transparent',
                    '& .table-row-checkbox': { backgroundColor: 'transparent' },
                    transition: 'border-color 150ms ease',
                    '&:hover': {
                      backgroundColor: 'transparent',
                      '& .table-row-checkbox': {
                        backgroundColor: 'transparent',
                      },
                      borderColor: row.isInactive
                        ? 'error.dark'
                        : 'primary.border',
                    },
                  }}
                >
                  {rows.map((render) => render(row))}
                </STableRow>
              )}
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
          />
        </Box>
      </>
    );
  }

  return (
    <>
      <STable
        isLoadingMore={isLoading}
        table={tableRows}
        data={data}
        renderHeader={(headers) => (
          <STableHeader
            sx={{
              mt: 8,
              mb: 0,
              pb: 2,
              borderBottom: '2px solid',
              borderColor: 'text.primary',
              '&& > div, && .MuiTypography-root, && .table-row-text': {
                color: 'text.primary',
                fontWeight: 700,
              },
            }}
          >
            {headers}
          </STableHeader>
        )}
        renderBody={({ data: rowsData, rows }) => (
          <STableBody
            rows={rowsData}
            hideEmpty={hideEmpty}
            contentEmpty={contentEmpty}
            renderRow={(row) => {
              return (
                <STableRow
                  status={row.isInactive ? 'inactive' : 'none'}
                  clickable
                  onClick={() => onSelectRow(row)}
                  tabIndex={0}
                  role="group"
                  aria-label={`Editar caracterização: ${row.name}`}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) return;
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelectRow(row);
                    }
                  }}
                  key={row.id}
                  minHeight={35}
                  sx={{
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                      outlineOffset: 2,
                    },
                    '&:first-child': { mt: 4 },
                    borderRadius: '999px',
                    border: '1px solid',
                    borderColor: row.isInactive ? 'error.dark' : 'divider',
                    boxShadow: 'none',
                    WebkitBoxShadow: 'none',
                    px: 10,
                    backgroundColor: 'transparent',
                    '& .table-row-checkbox': { backgroundColor: 'transparent' },
                    transition: 'border-color 150ms ease',
                    '&:hover': {
                      backgroundColor: 'transparent',
                      '& .table-row-checkbox': {
                        backgroundColor: 'transparent',
                      },
                      borderColor: row.isInactive
                        ? 'error.dark'
                        : 'primary.border',
                    },
                  }}
                >
                  {rows.map((render) => render(row))}
                </STableRow>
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
        />
      </Box>
    </>
  );
};
