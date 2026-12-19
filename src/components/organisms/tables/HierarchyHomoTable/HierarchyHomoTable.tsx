import {
  RiskCommandBar,
  RiskCommandButton,
  editorCommandSearchBoxSx,
} from 'components/organisms/main/CompanyFlow/RiskCommandBar';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { RiskEditorActionsOutlet } from 'components/organisms/main/CompanyFlow/RiskEditorActionsContext';
import { SInput } from 'components/atoms/SInput';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { SvgIcon } from '@mui/material';
import { FC, useCallback, useMemo, useState } from 'react';

import { Box, BoxProps, Chip, IconButton } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import {
  riskEditorSearchSx,
  riskEditorActionSx,
} from 'configs/theme/risk-editor-action';
import SCheckBox from 'components/atoms/SCheckBox';
import { STable, STableBody, STableRow } from 'components/atoms/STable';
import IconButtonRow from 'components/atoms/STable/components/Rows/IconButtonRow';
import TextIconRow from 'components/atoms/STable/components/Rows/TextIconRow';
import STableEmpty from 'components/atoms/STable/components/STableEmpty';
import STablePagination from 'components/atoms/STable/components/STablePagination';
import STableSearch from 'components/atoms/STable/components/STableSearch';
import SText from 'components/atoms/SText';
import { useStartEndDate } from 'components/organisms/modals/ModalAddCharacterization/hooks/useStartEndDate';
import dayjs from 'dayjs';

import { SDeleteIcon } from 'assets/icons/SDeleteIcon';

import { resolveOriginRiskName } from 'core/constants/maps/origin-risk';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useTableSearch } from 'core/hooks/useTableSearch';
import { IHierarchyOnHomogeneous } from 'core/interfaces/api/IGho';
import { IHierarchy } from 'core/interfaces/api/IHierarchy';
import { useMutDeleteHierarchyGho } from 'core/services/hooks/mutations/checklist/gho/useMutDeleteHierarchyGho/useMutDeleteHierarchyGho';
import { useMutUpdateHierarchyGho } from 'core/services/hooks/mutations/checklist/gho/useMutUpdateHierarchyGho/useMutUpdateHierarchyGho';
import { dateToString } from 'core/utils/date/date-format';
import { sortDate } from 'core/utils/sorts/data.sort';
import { sortString } from 'core/utils/sorts/string.sort';
import { CHARACTERIZATION_LINK_CLEANUP_TEXTS } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/characterization-link-cleanup.util';

import {
  formatCharacterizationSectorGroupedRow,
  formatHierarchyFullContextLabel,
  formatHierarchySectorCargoLabel,
} from './format-hierarchy-cargo-path.util';
import {
  insertWorkspaceGroupHeaders,
  sortHierarchyHomoRowsByWorkspaceGroup,
} from './group-hierarchy-homo-rows.util';
import {
  GseCargoTabRow,
  layoutGseCargoTabRows,
} from 'core/utils/gse-effective-office-membership.util';
import { paginateHierarchyHomoRows } from './paginate-hierarchy-homo-rows.util';
import {
  canUnlinkGseHierarchyRow,
  formatGseUnlinkOtherWorkspaceTooltip,
} from './can-unlink-gse-hierarchy-row.util';
import {
  resolveHierarchyWorkspaceGroupId,
  UNGROUPED_WORKSPACE_ID,
  UNGROUPED_WORKSPACE_NAME,
} from './resolve-hierarchy-workspace-group.util';

const HIERARCHY_HOMO_PAGE_SIZES = [15, 25, 50, 100] as const;
const DEFAULT_HIERARCHY_HOMO_PAGE_SIZE = 15;

export const HierarchyHomoTable: FC<
  { children?: any } & BoxProps & {
      rowsPerPage?: number;
      /** Page navigation already identifies Cargos; keep its tools visible above the list. */
      inlineTools?: boolean;
      onSelectData?: (company: IHierarchy) => void;
      selectedData?: IHierarchy[];
      // query?: IQueryExam;
      onAdd?: () => void;
      hierarchies: IHierarchy[];
      loading: boolean;
      isCreate?: boolean;
      /** Quando definido, fixa o tamanho da página e oculta o seletor. */
      fixedRowsPerPage?: number;
      /** Chamado após remoção bem-sucedida de um vínculo (não em isCreate). */
      onUnlinkSuccess?: (payload: {
        removedLinkId: number;
        remainingActiveCount: number;
      }) => void;
      /** Opt-in do editor GSE: agrupa por estabelecimento. */
      groupByWorkspace?: boolean;
      /** Opt-in (Elemento Caracterizável): agrupa por setor. */
      groupBySector?: boolean;
      preferredWorkspaceId?: string;
      gseWorkspaceIds?: string[];
      workspaceNamesById?: Record<string, string>;
      /**
       * Cargos OFFICE abrangidos. Quando informado, substitui a lista de
       * vínculos explícitos na apresentação e não grava descendentes.
       */
      coverageRows?: GseCargoTabRow[];
    }
> = ({
  rowsPerPage: rowsPerPageProp,
  inlineTools = false,
  fixedRowsPerPage,
  onAdd,
  selectedData,
  onSelectData,
  loading,
  hierarchies,
  isCreate,
  onUnlinkSuccess,
  groupByWorkspace = false,
  groupBySector = false,
  preferredWorkspaceId,
  gseWorkspaceIds,
  workspaceNamesById,
  coverageRows,
}) => {
  const [pageSize, setPageSize] = useState(() =>
    typeof fixedRowsPerPage === 'number'
      ? fixedRowsPerPage
      : typeof rowsPerPageProp === 'number'
        ? rowsPerPageProp
        : DEFAULT_HIERARCHY_HOMO_PAGE_SIZE,
  );

  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(
    () => new Set(),
  );
  const toggleNode = (id: string) =>
    setCollapsedNodes((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const hierarchyTag = (label: string) => (
    <Chip
      label={label}
      size="small"
      variant="outlined"
      sx={{
        borderRadius: '999px',
        height: 22,
        fontSize: 11,
        bgcolor: 'transparent',
        borderColor: 'divider',
        color: 'text.secondary',
        mr: 3,
      }}
    />
  );
  const disclosure = (id: string, label: string) => (
    <IconButton
      type="button"
      size="small"
      aria-label={`${collapsedNodes.has(id) ? 'Expandir' : 'Recolher'} ${label}`}
      aria-expanded={!collapsedNodes.has(id)}
      onClick={(event) => {
        event.stopPropagation();
        toggleNode(id);
      }}
    >
      {collapsedNodes.has(id) ? (
        <ChevronRightIcon fontSize="small" />
      ) : (
        <ExpandMoreIcon fontSize="small" />
      )}
    </IconButton>
  );
  const hierarchyRowSx = {
    border: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
    boxShadow: 'none',
    '&:hover': { backgroundColor: 'transparent' },
    '& .table-row-checkbox': { backgroundColor: 'transparent' },
  };
  const workspaceRowSx = {
    ...hierarchyRowSx,
    borderBottom: '3px solid',
    borderBottomColor: 'text.primary',
  };
  const sectorRowSx = {
    ...hierarchyRowSx,
    borderBottom: '2px solid',
    borderBottomColor: 'text.secondary',
  };
  const cargoRowSx = {
    ...hierarchyRowSx,
    borderBottom: '1px solid',
    borderBottomColor: 'divider',
    py: 3,
  };
  const isSelect = !!onSelectData;
  const hierarchyTypeLabels = useHierarchyTypeLabels();
  const { selectStartEndDate } = useStartEndDate();
  const updateMutation = useMutUpdateHierarchyGho();
  const deleteMutation = useMutDeleteHierarchyGho();
  const { preventDelete } = usePreventAction();

  // const {
  //   data: exams,
  //   isLoading: loading,
  //   count,
  // } = useQueryExams(page, { search }, rowsPerPage);
  // const count = hierarchies.length;

  // const { onStackOpenModal } = useModal();

  const onAddExam = () => {
    onAdd?.();
    // onStackOpenModal(ModalEnum.EXAMS_ADD, {} as typeof initialExamState);
  };

  const linkIdOf = (h: { id?: number | string; linkId?: number | null }) =>
    h.linkId ?? h.id;

  const onEdit = (
    h: IHierarchy & IHierarchyOnHomogeneous & { linkId?: number | null },
  ) => {
    const linkId = linkIdOf(h);
    if (linkId == null || linkId === '') return;
    selectStartEndDate(
      (data) => {
        updateMutation.mutate({
          ids: [Number(linkId)],
          endDate: data.endDate,
          startDate: data.startDate,
          companyId: h.companyId,
        });
      },
      {
        endDate: h.endDate ? dayjs(h.endDate).toDate() : undefined,
        startDate: h.startDate ? dayjs(h.startDate).toDate() : undefined,
      },
    );
  };

  const data = useMemo(() => {
    if (coverageRows) return coverageRows;

    const rows = hierarchies.reduce((acc, curr) => {
      const newData = curr.hierarchyOnHomogeneous?.map((h) => ({
        ...curr,
        ...h,
      })) || [curr];

      return [...acc, ...(newData || [])];
    }, [] as any[]);

    if (!groupByWorkspace && !groupBySector) return rows;

    const linkedWorkspaceIds = gseWorkspaceIds || [];

    return rows.map((row) => {
      const fullPath = [row, ...(row.parents || [])].reverse();

      if (groupByWorkspace) {
        const path = formatHierarchySectorCargoLabel(row);
        const workspaceGroupId = resolveHierarchyWorkspaceGroupId({
          hierarchyWorkspaceIds: [
            ...((row.workspaceIds || []) as string[]),
            ...((row.workspaces || []).map(
              (workspace: { id: string }) => workspace.id,
            ) || []),
          ],
          gseWorkspaceIds: linkedWorkspaceIds,
          preferredWorkspaceId,
        });

        const workspaceGroupName =
          workspaceNamesById?.[workspaceGroupId] ||
          (workspaceGroupId === UNGROUPED_WORKSPACE_ID
            ? UNGROUPED_WORKSPACE_NAME
            : workspaceGroupId);

        return {
          ...row,
          ...path,
          fullPath,
          workspaceGroupId,
          workspaceGroupName,
          searchText: `${workspaceGroupName} ${path.displayName} ${row.name || ''}`,
        };
      }

      const grouped = formatCharacterizationSectorGroupedRow(row);

      return {
        ...row,
        sectorName: grouped.sectorName,
        cargoName: grouped.cargoName,
        displayName: grouped.displayName,
        fullPath,
        workspaceGroupId: grouped.sectorGroupId || UNGROUPED_WORKSPACE_ID,
        workspaceGroupName: grouped.sectorGroupName,
        searchText: `${grouped.sectorGroupName} ${grouped.subSectorName} ${grouped.displayName} ${row.name || ''}`,
      };
    });
  }, [
    groupBySector,
    groupByWorkspace,
    gseWorkspaceIds,
    hierarchies,
    coverageRows,
    preferredWorkspaceId,
    workspaceNamesById,
  ]);

  const searchableData = useMemo(() => {
    if (!groupByWorkspace && !groupBySector) return data;

    return sortHierarchyHomoRowsByWorkspaceGroup(
      data,
      groupByWorkspace ? preferredWorkspaceId : undefined,
    );
  }, [data, groupBySector, groupByWorkspace, preferredWorkspaceId]);

  const onDelete = (
    h: IHierarchy & IHierarchyOnHomogeneous & { linkId?: number | null },
  ) => {
    if (isCreate) {
      return;
    }

    const removedId = linkIdOf(h);
    const remainingActiveBefore = data.filter(
      (
        row: IHierarchy & IHierarchyOnHomogeneous & { linkId?: number | null },
      ) => !row.endDate && linkIdOf(row) !== removedId && row.id !== h.id,
    ).length;

    deleteMutation.mutate(
      {
        ids: [Number(removedId)],
        companyId: h.companyId,
      },
      {
        onSuccess: () => {
          onUnlinkSuccess?.({
            removedLinkId: h.id,
            remainingActiveCount: remainingActiveBefore,
          });
        },
      },
    );
  };

  const onSelectRow = (hier: IHierarchy & IHierarchyOnHomogeneous) => {
    if (isSelect) {
      onSelectData(hier);
    } else onEdit(hier);
  };

  const { handleSearchChange, results, page, setPage } = useTableSearch({
    rowsPerPage: groupByWorkspace || groupBySector ? 0 : pageSize,
    data: searchableData,
    keys:
      groupByWorkspace || groupBySector
        ? ['name', 'label', 'displayName', 'workspaceGroupName', 'searchText']
        : ['name', 'label'],
    shouldSort: !(groupByWorkspace || groupBySector),
  });

  const showPageSizeSelector =
    typeof fixedRowsPerPage !== 'number' && typeof rowsPerPageProp !== 'number';

  const onRegistersPerPageChange = useCallback(
    (size: number) => {
      if (!(HIERARCHY_HOMO_PAGE_SIZES as readonly number[]).includes(size)) {
        return;
      }
      setPageSize(size);
      setPage(1);
    },
    [setPage],
  );

  const getName = (row: IHierarchy) => {
    const parents = row?.parents || [];
    const fullPath = [row, ...parents].reverse();

    const sector = row?.parents?.find((p) => p.type == 'SECTOR');
    const sub_sector = row?.parents?.find((p) => p.type == 'SUB_SECTOR');
    const path = [row.name];
    if (sub_sector?.name) path.push(sub_sector?.name);
    if (sector?.name) path.push(sector?.name);

    const name =
      row.type == 'OFFICE'
        ? path.reverse().join(' --> ')
        : `${path.length > 1 ? path.reverse().join(' --> ') : row.name} (${
            resolveOriginRiskName(row.type, hierarchyTypeLabels)
          })`;
    return { fullPath, name };
  };

  const rowsData = useMemo(() => {
    if (!groupByWorkspace && !groupBySector) {
      return results
        .map((r) => ({ ...r, ...getName(r) }))
        .sort((a, b) => sortDate(b?.endDate, a?.endDate))
        .sort((a, b) => sortString(a?.name, b?.name));
    }

    const pageRows = paginateHierarchyHomoRows(results, page, pageSize);
    if (coverageRows) return layoutGseCargoTabRows(pageRows);
    return insertWorkspaceGroupHeaders(pageRows);
  }, [coverageRows, groupBySector, groupByWorkspace, page, pageSize, results]);

  const visibleRows = useMemo(() => {
    let workspaceHidden = false;
    let branchHidden = false;
    return rowsData.filter((row: any) => {
      if (row.kind === 'group' || row.kind === 'workspace') {
        workspaceHidden = collapsedNodes.has(String(row.id));
        branchHidden = false;
        return true;
      }
      if (row.kind === 'sector' || row.kind === 'link') {
        branchHidden = collapsedNodes.has(String(row.id));
        return !workspaceHidden;
      }
      return !workspaceHidden && !branchHidden;
    });
  }, [rowsData, collapsedNodes]);

  const inlineToolbar = (
    <Box sx={{ mt: 8, pt: 8, mb: 6 }}>
      <RiskCommandBar
        search={
          <Box sx={editorCommandSearchBoxSx}>
            <SInput
              autoFocus={false}
              fullWidth
              size="small"
              variant="outlined"
              subVariant="standard"
              placeholder="Pesquisar cargos..."
              inputProps={{ 'aria-label': 'Pesquisar cargos' }}
              startAdornment={
                <SearchRoundedIcon
                  sx={{ fontSize: 19, color: 'text.secondary' }}
                />
              }
              sx={toolbarSearchFieldSx}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </Box>
        }
      >
        {onAdd && (
          <RiskCommandButton
            label="Editar cargos"
            icon={
              <SvgIcon>
                <path d="M11 3h2v6h6v2h-6v6h-2v-6H5V9h6zM5 20h14v2H5z" />
              </SvgIcon>
            }
            onClick={onAddExam}
            disabled={loading}
          />
        )}
        <RiskEditorActionsOutlet />
      </RiskCommandBar>
    </Box>
  );

  return (
    <>
      {inlineTools ? (
        inlineToolbar
      ) : !inlineTools ? (
        <Box sx={{ mb: 8 }}>
          <RiskEditorSection title="Cargos e hierarquia" variant="line">
            <STableSearch
              glass
              autoFocus={false}
              mb={0}
              sx={riskEditorSearchSx}
              toolbarSx={{
                flexWrap: 'wrap',
                gap: 4,
                '& button': riskEditorActionSx,
              }}
              onAddClick={onAddExam}
              onChange={(e) => handleSearchChange(e.target.value)}
              addText="Editar cargos"
            />
          </RiskEditorSection>
        </Box>
      ) : null}
      <STable
        loading={loading}
        rowsNumber={pageSize}
        columns={`${
          selectedData ? '15px ' : ''
        }minmax(250px, 5fr) 120px 120px 50px`}
      >
        <STableBody<any>
          key={
            groupByWorkspace || groupBySector
              ? `gse-cargos-${page}-${pageSize}-${rowsData.length}-${groupBySector ? 'sector' : 'ws'}`
              : undefined
          }
          rowsData={visibleRows}
          rowsInitialNumber={
            groupByWorkspace || groupBySector
              ? rowsData.length || pageSize
              : pageSize
          }
          hideLoadMore
          hideEmpty
          renderRow={(row) => {
            if (row.kind === 'group' || row.kind === 'workspace') {
              return (
                <STableRow
                  sx={
                    row.kind === 'workspace' || !groupBySector
                      ? workspaceRowSx
                      : sectorRowSx
                  }
                  key={row.id}
                  clickable={false}
                >
                  <Box
                    sx={{
                      gridColumn: '1 / -1',
                      py: 1,
                      display: 'flex',
                      alignItems: 'center',
                      minWidth: 0,
                      ...(inlineTools
                        ? { flexWrap: 'wrap', rowGap: 4, pt: 4, pb: 6 }
                        : {}),
                    }}
                  >
                    {disclosure(String(row.id), row.workspaceGroupName)}
                    {hierarchyTag(
                      row.kind === 'workspace' || !groupBySector
                        ? 'Estabelecimento'
                        : 'Setor',
                    )}
                    <SText fontWeight="600" fontSize={13}>
                      {row.workspaceGroupName}
                    </SText>
                  </Box>
                </STableRow>
              );
            }

            if (row.kind === 'link') {
              const canUnlink = canUnlinkGseHierarchyRow({
                groupByWorkspace,
                preferredWorkspaceId,
                rowWorkspaceGroupId: row.workspaceGroupId,
              });
              const isAncestorLink = row.origin === 'inherited';
              return (
                <STableRow
                  sx={isAncestorLink ? sectorRowSx : cargoRowSx}
                  key={row.id}
                  clickable
                  onClick={() => onSelectRow(row)}
                >
                  <Box sx={{ pl: 2 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                      }}
                    >
                      {isAncestorLink &&
                        disclosure(String(row.id), row.displayName || row.name)}
                      {hierarchyTag(
                        row.typeLabel ||
                          resolveOriginRiskName(row.type, hierarchyTypeLabels) ||
                          'Cargo',
                      )}
                      <TextIconRow
                        clickable
                        textProps={{ fontWeight: 600 }}
                        text={row.displayName || row.name}
                      />
                    </Box>
                    <SText fontSize={11} color="text.secondary" sx={{ pl: 1 }}>
                      {isAncestorLink
                        ? `${row.typeLabel || 'Vínculo'} · vínculo explícito`
                        : 'Vínculo direto'}
                    </SText>
                  </Box>
                  <TextIconRow
                    clickable
                    text={`inicio: ${dateToString(row.startDate)}`}
                  />
                  <TextIconRow
                    clickable
                    text={`fim: ${dateToString(row.endDate)}`}
                  />
                  {!isCreate && (
                    <IconButtonRow
                      icon={<SDeleteIcon />}
                      disabled={!canUnlink || row.linkId == null}
                      tooltipTitle={
                        !canUnlink
                          ? formatGseUnlinkOtherWorkspaceTooltip(
                              row.workspaceGroupName,
                            )
                          : isAncestorLink
                            ? `Remover o vínculo com ${row.displayName}`
                            : 'deletar'
                      }
                      sx={{ svg: { fontSize: 18 }, height: 20 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!canUnlink || isCreate || row.linkId == null)
                          return;
                        const texts =
                          CHARACTERIZATION_LINK_CLEANUP_TEXTS.quickUnlink;
                        const body = isAncestorLink
                          ? `A exclusão remove o vínculo com ${row.displayName}. Os cargos abrangidos só por esse vínculo deixam de aparecer. Não será criada uma exceção por cargo.`
                          : `${texts.body}\n\nCargo: ${row.name || '-'}`;
                        preventDelete(() => onDelete(row), body, {
                          title: isAncestorLink
                            ? 'Remover vínculo ancestral'
                            : texts.title,
                          confirmText: texts.confirm,
                          confirmCancel: texts.cancel,
                        });
                      }}
                    />
                  )}
                </STableRow>
              );
            }

            if (row.kind === 'covered') {
              return (
                <STableRow sx={cargoRowSx} key={row.id} clickable={false}>
                  <Box
                    sx={{
                      pl: 8,
                      display: 'flex',
                      alignItems: 'center',
                      minWidth: 0,
                      '& > .MuiChip-root': { flexShrink: 0 },
                    }}
                  >
                    {hierarchyTag('Cargo')}
                    <TextIconRow
                      clickable={false}
                      tooltipTitle={row.originLabel}
                      text={row.displayName || row.name}
                    />
                  </Box>
                  <Box />
                  <Box />
                  <Box />
                </STableRow>
              );
            }

            if (row.kind === 'sector') {
              return (
                <STableRow sx={sectorRowSx} key={row.id} clickable={false}>
                  <Box
                    sx={{
                      gridColumn: '1 / -1',
                      py: 0.5,
                      pl: 2,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {disclosure(String(row.id), row.sectorGroupName)}
                    {hierarchyTag('Setor')}
                    <SText fontWeight="600" fontSize={13}>
                      {row.sectorGroupName}
                    </SText>
                  </Box>
                </STableRow>
              );
            }

            const cargoRow =
              groupByWorkspace || groupBySector
                ? row
                : { ...row, ...getName(row) };
            const displayName =
              groupByWorkspace || groupBySector
                ? cargoRow.displayName || cargoRow.cargoName || cargoRow.name
                : cargoRow.name;
            const fullPath =
              cargoRow.fullPath ||
              [cargoRow, ...(cargoRow.parents || [])].reverse();
            const contextLabel = groupByWorkspace
              ? formatHierarchyFullContextLabel({
                  workspaceName: cargoRow.workspaceGroupName,
                  sectorName: cargoRow.sectorName,
                  cargoName: cargoRow.cargoName,
                })
              : '';
            const canUnlink = canUnlinkGseHierarchyRow({
              groupByWorkspace,
              preferredWorkspaceId,
              rowWorkspaceGroupId: cargoRow.workspaceGroupId,
            });

            const isInherited = cargoRow.origin === 'inherited';
            const isCoverageRow = cargoRow.origin === 'direct' || isInherited;
            const indentSx = coverageRows
              ? { pl: 5 }
              : groupByWorkspace || groupBySector
                ? { pl: 3 }
                : undefined;

            return (
              <STableRow
                sx={cargoRowSx}
                onClick={() => {
                  if (isInherited) return;
                  onSelectRow(cargoRow);
                }}
                clickable={!isInherited}
                key={cargoRow.id}
                status={cargoRow.endDate ? 'inactive' : 'none'}
              >
                {selectedData && (
                  <SCheckBox
                    label=""
                    checked={
                      !!selectedData.find((exam) => exam.id === cargoRow.id)
                    }
                  />
                )}
                <Box sx={{ ...indentSx, minWidth: 0 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      minWidth: 0,
                      '& > .MuiChip-root': { flexShrink: 0 },
                    }}
                  >
                    {hierarchyTag(
                      resolveOriginRiskName(cargoRow.type, hierarchyTypeLabels) || 'Cargo',
                    )}
                    <TextIconRow
                      clickable={!isInherited}
                      tooltipTitle={
                        <Box>
                          {groupByWorkspace && contextLabel && (
                            <SText fontSize={12} color="white" mb={1}>
                              {contextLabel}
                            </SText>
                          )}
                          {cargoRow.originLabel && (
                            <SText fontSize={12} color="white" mb={1}>
                              {cargoRow.originLabel}
                            </SText>
                          )}
                          {fullPath.map((p: IHierarchy) => (
                            <SText fontSize={10} color="white" key={p.name}>
                              {resolveOriginRiskName(p.type, hierarchyTypeLabels) || p.type}:{' '}
                              <SText
                                color="white"
                                component="span"
                                fontSize={12}
                              >
                                {p.name}
                              </SText>
                            </SText>
                          ))}
                        </Box>
                      }
                      text={displayName || '-'}
                      tooltipProps={{
                        minLength: 10,
                      }}
                    />
                  </Box>
                  {cargoRow.originLabel && (
                    <SText fontSize={11} color="text.secondary" sx={{ pl: 1 }}>
                      {cargoRow.originLabel}
                    </SText>
                  )}
                </Box>
                <TextIconRow
                  clickable
                  text={`inicio: ${dateToString(cargoRow.startDate)}`}
                />
                <TextIconRow
                  clickable
                  text={`fim: ${dateToString(cargoRow.endDate)}`}
                />
                {!isCreate && (!isCoverageRow || cargoRow.canUnlinkSource) && (
                  <IconButtonRow
                    icon={<SDeleteIcon />}
                    disabled={
                      !canUnlink || (isCoverageRow && cargoRow.linkId == null)
                    }
                    tooltipTitle={
                      !canUnlink
                        ? formatGseUnlinkOtherWorkspaceTooltip(
                            cargoRow.workspaceGroupName,
                          )
                        : isInherited
                          ? `Remover o vínculo ancestral. ${cargoRow.originLabel}`
                          : 'deletar'
                    }
                    sx={{ svg: { fontSize: 18 }, height: 20 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!canUnlink || isCreate) return;
                      if (isCoverageRow && cargoRow.linkId == null) return;
                      const texts =
                        CHARACTERIZATION_LINK_CLEANUP_TEXTS.quickUnlink;
                      const body = isInherited
                        ? `Este cargo é abrangido por um vínculo ancestral (${cargoRow.originLabel}). A exclusão remove esse vínculo e os cargos que dependem só dele. Não será criada uma exceção para este cargo.`
                        : `${texts.body}\n\nCargo: ${cargoRow.name || '-'}`;
                      preventDelete(() => onDelete(cargoRow), body, {
                        title: isInherited
                          ? 'Remover vínculo ancestral'
                          : texts.title,
                        confirmText: texts.confirm,
                        confirmCancel: texts.cancel,
                      });
                    }}
                  />
                )}
                {!isCreate && isCoverageRow && !cargoRow.canUnlinkSource && (
                  <Box />
                )}
              </STableRow>
            );
          }}
        />
      </STable>
      {!loading && visibleRows.length === 0 && (
        <STableEmpty
          sx={{
            border: 0,
            borderBottom: '1px solid',
            borderBottomColor: 'divider',
            borderRadius: 0,
            backgroundColor: 'transparent',
            boxShadow: 'none',
            py: 4,
            px: 6,
          }}
        />
      )}
      <STablePagination
        mt={2}
        sx={
          inlineTools
            ? {
                '&& [data-pagination-item]': {
                  borderRadius: '50%',
                  width: 36,
                  minWidth: 36,
                  maxWidth: 36,
                  height: 36,
                  minHeight: 36,
                  maxHeight: 36,
                  boxSizing: 'border-box',
                  flexShrink: 0,
                  p: 0,
                },
              }
            : undefined
        }
        registersPerPage={pageSize}
        totalCountOfRegisters={loading ? undefined : data.length}
        currentPage={page}
        onPageChange={setPage}
        {...(showPageSizeSelector && {
          pageSizeOptions: [...HIERARCHY_HOMO_PAGE_SIZES],
          onRegistersPerPageChange,
        })}
      />
    </>
  );
};
