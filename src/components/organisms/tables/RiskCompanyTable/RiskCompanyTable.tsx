import { RemoveRiskOriginButton } from './RemoveRiskOriginButton';
import AddIcon from '@mui/icons-material/Add';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { AddRiskFlowModal } from './AddRiskFlowModal';
import { useRouter } from 'next/router';
import { matrixRiskMap } from 'core/constants/maps/matriz-risk.constant';
import {
  editorCommandSearchSx,
  editorCommandSearchBoxSx,
} from 'components/organisms/main/CompanyFlow/RiskCommandBar';
import { FC, useCallback, useMemo, useState } from 'react';

import {
  Box,
  BoxProps,
  Tooltip,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import SCheckBox from 'components/atoms/SCheckBox';
import SFlex from 'components/atoms/SFlex';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import {
  STable,
  STableBody,
  STableHeader,
  STableHRow,
  STableRow,
} from 'components/atoms/STable';
import IconButtonRow from 'components/atoms/STable/components/Rows/IconButtonRow';
import TextIconRow from 'components/atoms/STable/components/Rows/TextIconRow';
import { STablePagination } from '@v2/components/organisms/STable/addons/addons-table/STablePagination/STablePagination';
import STableSearch from 'components/atoms/STable/components/STableSearch';
import STableTitle from 'components/atoms/STable/components/STableTitle';
import { STag } from 'components/atoms/STag';
import { ITagActionColors } from 'components/atoms/STag/types';
import { STagRisk } from 'components/atoms/STagRisk';
import SText from 'components/atoms/SText';
import { SCheckRiskDocInfo } from 'components/molecules/SCheckRiskDocInfo';
import { useOpenRiskTool } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/hooks/useOpenRiskTool';
import { CompanyFlowStickySubheader } from 'components/organisms/main/CompanyFlow/CompanyFlowStickySubheader';
import { CompanyFlowTableSection } from 'components/organisms/main/CompanyFlow/CompanyFlowTableSection';
import { RiskTechnicalDataView } from '@v2/pages/companies/risk-technical-data/RiskTechnicalDataView';
import { SectorRiskPresenceView } from '@v2/pages/companies/sector-risk-presence/SectorRiskPresenceView';
import { TableSortColumnHeader } from 'components/organisms/tables/common/TableSortColumnHeader';

import EditIcon from 'assets/icons/SEditIcon';
import { SRiskFactorIcon } from 'assets/icons/SRiskFactorIcon';

import { ModalEnum } from 'core/enums/modal.enums';
import { QueryEnum } from 'core/enums/query.enums';
import { useModal } from 'core/hooks/useModal';
import { usePushRoute } from 'core/hooks/actions-push/usePushRoute';
import { useTableSearchAsync } from 'core/hooks/useTableSearchAsync';
import { useThrottle } from 'core/hooks/useThrottle';
import { IRiskDocInfo, IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { useMutUpsertRiskDocInfo } from 'core/services/hooks/mutations/checklist/risk/useMutUpsertRiskDocInfo';
import { IQueryExam } from 'core/services/hooks/queries/useQueryExams/useQueryExams';
import { useQueryRiskGroupData } from 'core/services/hooks/queries/useQueryRiskGroupData';
import { useQueryRisksCompany } from 'core/services/hooks/queries/useQueryRisksCompany/useQueryRisksCompany';
import { queryClient } from 'core/services/queryClient';

import {
  DEFAULT_RISKS_IDENTIFIED_PAGE_SIZE,
  isAllowedRisksIdentifiedPageSize,
  loadRisksIdentifiedHiddenColumns,
  loadRisksIdentifiedPageSize,
  loadRisksIdentifiedSort,
  RISKS_IDENTIFIED_TABLE_PAGE_SIZES,
  saveRisksIdentifiedHiddenColumns,
  saveRisksIdentifiedPageSize,
  saveRisksIdentifiedSort,
  StoredRiskIdentifiedSort,
} from './identifiedRisksTable.storage';
import {
  RiskIdentifiedColumnId,
  RiskIdentifiedListSortBy,
} from './identifiedRisksTable.types';
import { sortRisksIdentifiedForVisualDisplay } from './riskCompanyIdentifiedVisualSort';
import { RiskOriginsBulkRemoveMenu } from './RiskOriginsBulkRemoveMenu';

export const getRiskDoc = (
  risk: IRiskFactors,
  {
    companyId,
    hierarchyId,
    firstHierarchy,
  }: { companyId?: string; hierarchyId?: string; firstHierarchy?: boolean },
) => {
  if (firstHierarchy || hierarchyId) {
    const data = risk?.docInfo?.find(
      (i) =>
        i.hierarchyId && (hierarchyId ? i.hierarchyId == hierarchyId : true),
    );
    if (data) return data;
  }

  if (companyId) {
    const first = risk?.docInfo?.find(
      (i) => !i.hierarchyId && i.companyId === companyId,
    );
    if (first) return first;
  }

  const second = risk?.docInfo?.find((i) => !i.hierarchyId);
  if (second) return second;

  return risk;
};

type ColumnDef = {
  id: RiskIdentifiedColumnId;
  column: string;
  label: string;
  sortField?: RiskIdentifiedListSortBy;
  justifyContent?: BoxProps['justifyContent'];
};

export const RiskCompanyTable: FC<
  { children?: any } & BoxProps & {
      rowsPerPage?: number;
      workspaceId?: string;
      /** Quando false, não dispara GET /risk/company (aguarda bootstrap do workspace). */
      queryEnabled?: boolean;
      onSelectData?: (risk: IRiskFactors) => void;
      selectedData?: IRiskFactors[];
      query?: IQueryExam;
      /** Chrome sticky no fluxo empresarial (home da empresa / Caracterização). */
      companyFlowSticky?: boolean;
      /** Chrome sticky abaixo das abas do módulo (ex.: Riscos / GSE). */
      companyFlowBelowTabs?: boolean;
      /** Liga Lista | Mapa de Presença | Dados Técnicos. Só a aba Caracterização > Riscos usa isso. */
      enableSectorRiskPresenceMap?: boolean;
      isAllEstablishments?: boolean;
      /** "Origem" abre a visualização "Por risco" V2. Só Caracterização > Riscos usa isso. */
      openRiskToolByRiskV2?: boolean;
      riskTypeAppearance?: 'solid' | 'glass';
      cataloguePresentation?: boolean;
    }
> = ({
  rowsPerPage: rowsPerPageProp,
  workspaceId,
  queryEnabled = true,
  onSelectData,
  selectedData,
  companyFlowSticky = false,
  companyFlowBelowTabs = false,
  enableSectorRiskPresenceMap = false,
  isAllEstablishments = false,
  openRiskToolByRiskV2 = false,
  riskTypeAppearance = 'solid',
  cataloguePresentation = false,
}) => {
  const [addRiskFlowOpen, setAddRiskFlowOpen] = useState(false);
  const [addRiskFlowRisk, setAddRiskFlowRisk] = useState<
    IRiskFactors | undefined
  >();
  const [showOrigins, setShowRiskExam] = useState(false);
  const { query } = useRouter();
  const presenceView =
    query.riskView === 'presence' || query.riskView === 'technical'
      ? query.riskView
      : 'list';
  const [expandedRisks, setExpandedRisks] = useState<Record<string, boolean>>(
    {},
  );
  const { data: riskGroupData } = useQueryRiskGroupData();

  const riskGroupId = riskGroupData?.[riskGroupData.length - 1]?.id;
  const { handleOpenAddRiskModal } = usePushRoute();
  const { handleSearchChange, search, page, setPage } = useTableSearchAsync();
  const { onOpenRiskToolSelected } = useOpenRiskTool();
  const { onStackOpenModal } = useModal();

  const isSelect = !!onSelectData;
  const upsertRiskDocInfo = useMutUpsertRiskDocInfo();

  const [sort, setSort] = useState<StoredRiskIdentifiedSort | null>(() =>
    loadRisksIdentifiedSort(),
  );
  const [hiddenColumns, setHiddenColumns] = useState<
    Partial<Record<RiskIdentifiedColumnId, boolean>>
  >(() => loadRisksIdentifiedHiddenColumns());

  const [pageSize, setPageSize] = useState(() =>
    typeof rowsPerPageProp === 'number'
      ? rowsPerPageProp
      : loadRisksIdentifiedPageSize(),
  );

  const queryWithSort = useMemo(
    () => ({
      search,
      ...(workspaceId ? { workspaceId } : {}),
      ...(sort && {
        listSortBy: sort.field,
        listSortOrder: sort.order,
      }),
    }),
    [search, sort, workspaceId],
  );

  const {
    data: risks,
    isLoading: loadRisksQuery,
    count,
    companyId,
    isFetching,
    isRefetching,
    refetch,
  } = useQueryRisksCompany(page, queryWithSort, pageSize, {
    enabled: queryEnabled,
  });

  const loadRisks = loadRisksQuery || !queryEnabled;

  const displayRisks = useMemo(
    () => sortRisksIdentifiedForVisualDisplay(risks),
    [risks],
  );

  const onChangeRiskDocInfo = (docInfo: Partial<IRiskDocInfo>) => {
    if (!docInfo.riskId) return;

    upsertRiskDocInfo.mutateAsync({
      ...docInfo,
      riskId: docInfo.riskId,
    });
  };

  const onAddRisk = () => {
    if (openRiskToolByRiskV2 || cataloguePresentation) {
      setAddRiskFlowRisk(undefined);
      setAddRiskFlowOpen(true);
    } else handleOpenAddRiskModal();
  };

  const onSelectRow = (risk: IRiskFactors) => {
    if (isSelect) {
      onSelectData(risk);
    }

    return setExpandedRisks((current) => ({
      ...current,
      [risk.id]: !(current[risk.id] ?? showOrigins),
    }));
  };

  const allColumnDefs: ColumnDef[] = useMemo(
    () => [
      {
        id: 'type',
        column: 'minmax(92px, max-content)',
        label: 'Tipo',
        sortField: 'TYPE',
      },
      {
        id: 'name',
        column: 'minmax(0, 1fr)',
        label: 'Nome',
        sortField: 'NAME',
      },
    ],
    [],
  );

  const visibleColumns = useMemo(
    () => allColumnDefs.filter((c) => !hiddenColumns[c.id]),
    [allColumnDefs, hiddenColumns],
  );

  const gridTemplate = useMemo(
    () => visibleColumns.map((c) => c.column).join(' '),
    [visibleColumns],
  );

  const columnPickerItems = useMemo(
    () => allColumnDefs.map((c) => ({ label: c.label, value: c.id })),
    [allColumnDefs],
  );

  const onSort = useCallback(
    (field: RiskIdentifiedListSortBy, order: 'asc' | 'desc') => {
      const next = { field, order };
      setSort(next);
      saveRisksIdentifiedSort(next);
      setPage(1);
    },
    [setPage],
  );

  const onClearTablePreferences = useCallback(() => {
    setSort(null);
    saveRisksIdentifiedSort(null);
    setHiddenColumns({});
    saveRisksIdentifiedHiddenColumns({});
    setPage(1);
    setShowRiskExam(false);
    setExpandedRisks({});
    if (typeof rowsPerPageProp !== 'number') {
      setPageSize(DEFAULT_RISKS_IDENTIFIED_PAGE_SIZE);
      saveRisksIdentifiedPageSize(DEFAULT_RISKS_IDENTIFIED_PAGE_SIZE);
    }
  }, [setPage, rowsPerPageProp]);

  const onHideColumn = useCallback((id: RiskIdentifiedColumnId) => {
    setHiddenColumns((prev) => {
      const next = { ...prev, [id]: true };
      saveRisksIdentifiedHiddenColumns(next);
      return next;
    });
  }, []);

  const setHiddenColumnsFromPicker = useCallback(
    (next: Record<RiskIdentifiedColumnId, boolean>) => {
      setHiddenColumns(next);
      saveRisksIdentifiedHiddenColumns(next);
    },
    [],
  );

  const onRegistersPerPageChange = useCallback(
    (size: number) => {
      if (!isAllowedRisksIdentifiedPageSize(size)) return;
      setPageSize(size);
      saveRisksIdentifiedPageSize(size);
      setPage(1);
    },
    [setPage],
  );

  const onRefetchThrottle = useThrottle(() => {
    refetch();
    queryClient.invalidateQueries([QueryEnum.RISK, 'pagination']);
  }, 1000);

  const hasExpandedRisk =
    !isSelect &&
    displayRisks.some((risk) => expandedRisks[risk.id] ?? showOrigins);

  const renderMainCells = (row: IRiskFactors) =>
    visibleColumns.map((col) => {
      if (col.id === 'type') {
        return (
          <STagRisk
            key="type"
            hideRiskName
            riskFactor={row}
            appearance={riskTypeAppearance}
            neutral={riskTypeAppearance === 'solid' && hasExpandedRisk}
          />
        );
      }
      return (
        <Box
          key="name"
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 4,
            minWidth: 0,
          }}
        >
          <TextIconRow
            clickable
            color="text.secondary"
            text={row.name || '-'}
          />
          <RiskClassificationTags risk={row} />
          {openRiskToolByRiskV2 && !isSelect && (
            <SActionButton
              appearance="command"
              startIcon={<AddIcon />}
              aria-label={`Adicionar risco em uma origem: ${row.name}`}
              onMouseDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                setAddRiskFlowRisk(row);
                setAddRiskFlowOpen(true);
              }}
            >
              Adicionar risco em uma origem
            </SActionButton>
          )}
        </Box>
      );
    });

  const tableColumns = [
    ...(selectedData ? ['15px'] : []),
    ...visibleColumns.map((c) => c.column),
    ...(!isSelect ? ['44px'] : []),
  ].join(' ');

  const presenceHeader = (
    <>
      <STableTitle
        subtitle="Mapa de Presença dos Fatores de Risco por Setor"
        icon={SRiskFactorIcon}
      >
        Perigo ou Fator de Risco Ocupacional (P/FRO)
      </STableTitle>
    </>
  );

  if (
    enableSectorRiskPresenceMap &&
    presenceView === 'technical' &&
    !isSelect
  ) {
    const technical = (
      <RiskTechnicalDataView
        companyId={companyId}
        workspaceId={workspaceId}
        isAllEstablishments={isAllEstablishments}
        queryEnabled={queryEnabled}
      />
    );
    const technicalOtherFamily = query.riskFamily === 'other';
    const technicalHeader = (
      <>
        <STableTitle
          icon={SRiskFactorIcon}
          subtitle={
            <SText mt={2} fontSize={13} color="text.secondary">
              {technicalOtherFamily
                ? 'Fatores ergonômicos, de acidentes, biológicos e outros, sem campos específicos para limites de exposição ocupacional.'
                : 'Com campos para limites de exposição ocupacional e parâmetros físico-químicos.'}
            </SText>
          }
        >
          {technicalOtherFamily
            ? 'Dados técnicos dos perigos ou fatores de risco ocupacional (P/FRO) — Demais fatores de risco'
            : 'Dados técnicos dos perigos ou fatores de risco ocupacional (P/FRO) — Agentes físicos e químicos'}
        </STableTitle>
      </>
    );

    if (companyFlowSticky) {
      return (
        <>
          <CompanyFlowStickySubheader belowModuleTabs={companyFlowBelowTabs}>
            {technicalHeader}
          </CompanyFlowStickySubheader>
          {technical}
        </>
      );
    }

    return (
      <>
        {technicalHeader}
        {technical}
      </>
    );
  }

  if (enableSectorRiskPresenceMap && presenceView === 'presence' && !isSelect) {
    const map = (
      <SectorRiskPresenceView
        companyId={companyId}
        workspaceId={workspaceId}
        isAllEstablishments={isAllEstablishments}
        queryEnabled={queryEnabled}
      />
    );

    if (companyFlowSticky) {
      return (
        <>
          <CompanyFlowStickySubheader belowModuleTabs={companyFlowBelowTabs}>
            {presenceHeader}
          </CompanyFlowStickySubheader>
          {map}
        </>
      );
    }

    return (
      <>
        {presenceHeader}
        {map}
      </>
    );
  }

  const tableControls = (
    <>
      {addRiskFlowOpen && (
        <AddRiskFlowModal
          initialRisk={addRiskFlowRisk}
          initialGroupId={addRiskFlowRisk ? riskGroupId : undefined}
          onClose={() => setAddRiskFlowOpen(false)}
        />
      )}
      <Box>
        <STableSearch
          glass
          autoFocus={false}
          commandActions
          toolbarSx={{ flexWrap: 'wrap', gap: 3 }}
          boxProps={{ sx: editorCommandSearchBoxSx }}
          sx={editorCommandSearchSx}
          onAddClick={onAddRisk}
          onChange={(e) => handleSearchChange(e.target.value)}
          loadingReload={loadRisks || isFetching || isRefetching}
          onReloadClick={onRefetchThrottle}
          pinToolbarWithFilter
          mb={2}
          toolbarBeforeFilter={
            <SFlex align="center" gap={4} flexWrap="wrap">
              {!isSelect && (
                <STableColumnsButton<RiskIdentifiedColumnId>
                  showLabel
                  rounded={cataloguePresentation}
                  columns={columnPickerItems}
                  hiddenColumns={
                    hiddenColumns as Record<RiskIdentifiedColumnId, boolean>
                  }
                  setHiddenColumns={setHiddenColumnsFromPicker}
                  tableButtonProps={{ command: true }}
                />
              )}
            </SFlex>
          }
        >
          <SFlex
            justify="flex-end"
            align="center"
            sx={{ flexShrink: 0, ml: 'auto' }}
          >
            <SActionButton
              appearance="command"
              disableRipple
              aria-pressed={showOrigins}
              title={showOrigins ? 'Recolher todos' : 'Expandir todos'}
              startIcon={
                showOrigins ? (
                  <CheckCircleOutlineIcon />
                ) : (
                  <RadioButtonUncheckedIcon />
                )
              }
              onClick={() => {
                setShowRiskExam(!showOrigins);
                setExpandedRisks({});
              }}
              sx={{
                border: 0,
                bgcolor: 'transparent',
                backgroundImage: 'none',
                boxShadow: 'none',
                color: 'text.primary',
                '&&, &&:hover, &&:active, &&:focus, &&.Mui-focusVisible': {
                  bgcolor: 'transparent',
                  backgroundImage: 'none',
                  border: 0,
                  boxShadow: 'none',
                },
                '&&.Mui-focusVisible': {
                  outline: '2px solid',
                  outlineColor: 'text.primary',
                  outlineOffset: 2,
                },
              }}
            >
              Expandir todos
            </SActionButton>
          </SFlex>
        </STableSearch>
      </Box>
    </>
  );

  const tableChrome = isSelect ? (
    tableControls
  ) : (
    <Box sx={{ pt: 8 }}>{tableControls}</Box>
  );

  const tableHeader = (
    <STableHeader
      sx={{
        mt: companyFlowSticky ? 0 : 8,
        mb: companyFlowSticky ? 0 : 4,
        pb: 2,
        borderBottom: companyFlowSticky ? 0 : '2px solid',
        borderColor: 'text.primary',
        '&& > div, && .MuiTypography-root, && .table-row-text': {
          color: 'text.primary',
          fontWeight: 700,
        },
      }}
    >
      {selectedData && <STableHRow key="check-col" />}
      {visibleColumns.map((col) => (
        <TableSortColumnHeader<RiskIdentifiedListSortBy>
          key={col.id}
          label={col.label}
          sortField={col.sortField}
          activeSort={sort}
          justifyContent={col.justifyContent}
          onSort={onSort}
          onHideColumn={() => onHideColumn(col.id)}
          onClearTable={onClearTablePreferences}
        />
      ))}
      {!isSelect && <STableHRow key="edit-col" />}
    </STableHeader>
  );

  const tablePagination = (
    <Box
      sx={{
        '&&&& .MuiPagination-root .MuiPaginationItem-root.MuiButtonBase-root': {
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
        mt={2}
        limit={pageSize}
        total={count}
        isLoading={loadRisks}
        page={page}
        setPage={setPage}
        {...(typeof rowsPerPageProp !== 'number' && {
          pageSizeOptions: [...RISKS_IDENTIFIED_TABLE_PAGE_SIZES],
          onPageSizeChange: onRegistersPerPageChange,
        })}
      />
    </Box>
  );

  const emptyMessage = workspaceId
    ? 'Nenhum fator de risco vinculado a este estabelecimento.'
    : 'Nenhum fator de risco identificado na empresa.';

  const tableBody = (
    <STableBody<IRiskFactors>
      key={pageSize}
      rowsData={displayRisks}
      hideLoadMore
      rowsInitialNumber={pageSize}
      contentEmpty={emptyMessage}
      renderRow={(row) => {
        const isOpen = expandedRisks[row.id] ?? showOrigins;
        return (
          <>
            <STableRow
              onClick={() => onSelectRow(row)}
              clickable
              key={row.id}
              minHeight={48}
              sx={{
                borderRadius: cataloguePresentation ? '999px' : 0,
                border: cataloguePresentation ? '1px solid' : 'none',
                borderBottom: '1px solid',
                borderColor: 'divider',
                boxShadow: 'none',
                px: 5,
                backgroundColor: 'transparent',
                '& .table-row-checkbox': { backgroundColor: 'transparent' },
                transition: 'background-color 150ms ease',
                '&:hover': {
                  backgroundColor: 'action.hover',
                  '& .table-row-checkbox': { backgroundColor: 'transparent' },
                },
              }}
            >
              {selectedData && (
                <SCheckBox
                  label=""
                  checked={!!selectedData.find((exam) => exam.id === row.id)}
                />
              )}
              {renderMainCells(row)}
              {!isSelect && (
                <Box
                  justifySelf="end"
                  onClick={(event) => {
                    event.stopPropagation();
                    onStackOpenModal(ModalEnum.RISK_ADD, row);
                  }}
                  onMouseDown={(event) => event.stopPropagation()}
                >
                  <IconButtonRow
                    icon={<EditIcon />}
                    tooltipTitle="Editar fator de risco"
                    aria-label="Editar fator de risco"
                  />
                </Box>
              )}
              {isOpen && !!row.riskFactorData?.length && (
                <Box gridColumn="1 / -1" mb={6} mt={-1}>
                  <RiskOriginsBulkRemoveMenu
                    risk={row}
                    riskFactorData={row.riskFactorData ?? []}
                    riskGroupId={riskGroupId}
                  />
                </Box>
              )}
              {isOpen && (
                <Box
                  gridColumn="1 / -1"
                  mb={6}
                  mt={-1}
                  sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                >
                  {row?.riskFactorData?.map((riskData) => {
                    const levelLabel =
                      matrixRiskMap[
                        riskData.level as keyof typeof matrixRiskMap
                      ]?.label ?? 'Não informado';
                    return (
                      <SFlex
                        direction="row"
                        align="center"
                        key={riskData.id}
                        gap="8px"
                      >
                        <Tooltip title={`Nível de risco: ${levelLabel}`} arrow>
                          <Box
                            component="span"
                            tabIndex={0}
                            aria-label={`Nível de risco: ${levelLabel}`}
                            sx={{
                              display: 'inline-flex',
                              flexShrink: 0,
                              borderRadius: '50%',
                            }}
                          >
                            <STag
                              action={
                                String(
                                  riskData.level,
                                ) as unknown as ITagActionColors
                              }
                              minHeight="18px"
                              display="inline-block"
                              text={''}
                              minWidth="18px"
                              sx={{
                                p: 0,
                                m: 0,
                                width: '18px',
                                height: '18px',
                                borderRadius: '50%',
                                flexShrink: 0,
                              }}
                            />
                          </Box>
                        </Tooltip>
                        <RemoveRiskOriginButton
                          riskData={riskData}
                          riskName={row.name}
                          riskGroupId={riskGroupId}
                        />
                        <SText lineHeight="1.4rem" fontSize={11} mt={0}>
                          <b>Origem:</b>{' '}
                          <SText
                            component="span"
                            sx={{
                              borderRadius: '999px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              minHeight: '22px',
                              cursor: 'pointer',
                              mr: 1,
                              backgroundColor: 'background.box',
                              px: 2,
                              py: 0,
                              lineHeight: '18px',
                              boxSizing: 'border-box',
                              border: '1px solid',
                              borderColor: 'divider',
                              '&:hover': {
                                textDecoration: 'underline',
                              },
                            }}
                            fontSize={11}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenRiskToolSelected({
                                homogeneousGroup: riskData.homogeneousGroup,
                                riskFactor: row,
                                riskGroupId,
                                byRiskV2: openRiskToolByRiskV2,
                              });
                            }}
                          >
                            {riskData.origin || ''}
                          </SText>
                        </SText>
                      </SFlex>
                    );
                  })}
                </Box>
              )}
              {isOpen && (
                <Box gridColumn="1 / -1" mb={6} mt={-1}>
                  <SFlex gap={'10px'} flexWrap="wrap">
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 4,
                      }}
                    >
                      <SText
                        fontSize={13}
                        fontWeight={700}
                        color="text.primary"
                      >
                        Incluir o fator de risco em:
                      </SText>
                      <SCheckRiskDocInfo
                        esocialCode={row.esocialCode || row.esocial?.id}
                        rounded
                        onUnmount={upsertRiskDocInfo.isError}
                        onSelectCheck={(docInfo) =>
                          onChangeRiskDocInfo({
                            ...docInfo,
                            riskId: row.id,
                          })
                        }
                        riskDocInfo={getRiskDoc(row, {
                          companyId,
                        })}
                      />
                    </Box>

                    {row?.docInfo?.map((docInfo) => {
                      if (!docInfo.hierarchyId) return null;
                      return (
                        <Box
                          key={docInfo.id}
                          sx={{
                            backgroundColor: (theme) =>
                              theme.palette.mode === 'dark'
                                ? '#252e3c'
                                : theme.palette.grey[100],
                            border: '1px solid',
                            borderColor: 'divider',
                            '& .MuiTypography-root': {
                              color: (theme) =>
                                theme.palette.mode === 'dark'
                                  ? '#e2e8f0'
                                  : '#334155',
                            },
                            padding: '5px 10px 0px',
                            borderRadius: '20px',
                          }}
                        >
                          <SText fontSize={13} mb={-2}>
                            (Cargo) {docInfo?.hierarchy?.name}
                          </SText>
                          <SCheckRiskDocInfo
                            esocialCode={row.esocialCode || row.esocial?.id}
                            rounded
                            onUnmount={upsertRiskDocInfo.isError}
                            onSelectCheck={(docInfo) =>
                              onChangeRiskDocInfo({
                                ...docInfo,
                                riskId: row.id,
                                hierarchyId: docInfo.hierarchyId,
                              })
                            }
                            riskDocInfo={docInfo}
                          />
                        </Box>
                      );
                    })}
                  </SFlex>
                </Box>
              )}
            </STableRow>
          </>
        );
      }}
    />
  );

  if (companyFlowSticky) {
    return (
      <>
        {tableChrome}
        <CompanyFlowTableSection
          shieldRows
          dividerWidth={2}
          dividerColor="text.primary"
          columns={tableColumns}
          loading={loadRisks}
          rowsNumber={pageSize}
          header={tableHeader}
          footer={tablePagination}
          belowModuleTabs={companyFlowBelowTabs}
        >
          {tableBody}
        </CompanyFlowTableSection>
      </>
    );
  }

  return (
    <>
      {tableChrome}
      <STable columns={tableColumns} loading={loadRisks} rowsNumber={pageSize}>
        {tableHeader}
        {tableBody}
      </STable>
      {tablePagination}
    </>
  );
};
import { RiskClassificationTags } from 'components/atoms/RiskClassificationTags';
