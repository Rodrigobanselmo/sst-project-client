import { editorCommandSearchSx } from 'components/organisms/main/CompanyFlow/RiskCommandBar';
import { FC, MouseEvent, useCallback, useState } from 'react';

import ReportOutlined from '@mui/icons-material/ReportOutlined';
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined';
import { Box, BoxProps, IconButton, Tooltip, useTheme } from '@mui/material';
import { Theme } from '@mui/material/styles';
import { useQueryClient } from 'react-query';
import SCheckBox from 'components/atoms/SCheckBox';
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
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import AddIcon from '@mui/icons-material/Add';
import { STableButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/STableButton';
import { STableSearchContent } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableSearchContent/STableSearchContent';
import { STableSearch as STableSearchV2 } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch';
import { brandIdentityGlyphDarkSx } from 'configs/theme/brand-identity-fill';
import { CompanyFlowTableSection } from 'components/organisms/main/CompanyFlow/CompanyFlowTableSection';
import {
  GhoAddLayout,
  initialAddGhoState,
} from 'components/organisms/modals/ModalAddGHO/hooks/useAddGho';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import { StatusEnum } from 'project/enum/status.enum';
import { CharacterizationQuickCountCell } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/CharacterizationQuickCountCell';
import { CharacterizationRisksQuickCell } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/CharacterizationRisksQuickCell';
import {
  developmentOpenPendencyTooltip,
  developmentWaiverCaveatTooltip,
  gseStagePresentation,
} from '@v2/pages/companies/characterizations/components/CharacterizationTable/characterization-stage-presentation.util';
import {
  CharacterizationDevelopmentPendenciesDialog,
  CharacterizationReanalyzeDialog,
} from '@v2/pages/companies/characterizations/components/CharacterizationTable/pendencies/CharacterizationDevelopmentPendenciesDialog';
import { SStatusButtonRow } from '@v2/components/organisms/STable/addons/addons-rows/SStatusButtonRow/SStatusButtonRow';
import { useApiStatus } from '@v2/hooks/useApiStatus';
import { StatusTypeEnum } from '@v2/models/security/enums/status-type.enum';
import {
  fetchGseDevelopmentPendencies,
  grantGseDevelopmentWaiver,
  reanalyzeGseDevelopmentWaivers,
  revokeGseDevelopmentWaiver,
  setGseDevelopmentStage,
} from './gse-development-pendencies.api';

import EditIcon from 'assets/icons/SEditIcon';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useTableSearchAsync } from 'core/hooks/useTableSearchAsync';
import { IGho } from 'core/interfaces/api/IGho';
import {
  IQueryGhos,
  useQueryGhos,
} from 'core/services/hooks/queries/useQueryGhos/useQueryGhos';
import {
  GSE_WIZARD_STEP,
  resolveGseTableOpenStep,
} from 'components/organisms/modals/ModalAddGHO/gse-wizard-steps';
import { invalidateGhoFamily } from 'core/services/hooks/mutations/checklist/gho/invalidate-gho-queries.util';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useGseImportFlow } from './useGseImportFlow';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { formatGseOfficeCountLines } from 'core/utils/gse-effective-office-membership.util';

const GHO_TABLE_PAGE_SIZES = [15, 25, 50, 100] as const;
const DEFAULT_GHO_TABLE_PAGE_SIZE = 15;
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

function GseOpenPendencyButton({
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

function GseWaiverCaveatButton({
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

export const GhosTable: FC<
  { children?: any } & BoxProps & {
      rowsPerPage?: number;
      workspaceId?: string;
      onSelectData?: (company: IGho) => void;
      selectedData?: IGho[];
      query?: IQueryGhos;
      companyFlowSticky?: boolean;
      companyFlowBelowTabs?: boolean;
      /** Layout amplo (sem backdrop de modal) na edição/criação de GSE. */
      pageGhoLayout?: boolean;
    }
> = ({
  rowsPerPage: rowsPerPageProp,
  workspaceId,
  onSelectData,
  selectedData,
  query,
  companyFlowSticky = false,
  companyFlowBelowTabs = false,
  pageGhoLayout = false,
}) => {
  const { handleSearchChange, search, page, setPage } = useTableSearchAsync();
  const [pageSize, setPageSize] = useState(() =>
    typeof rowsPerPageProp === 'number'
      ? rowsPerPageProp
      : DEFAULT_GHO_TABLE_PAGE_SIZE,
  );

  const isSelect = !!onSelectData;
  const isDark = useTheme().palette.mode === 'dark';
  const hierarchyTypeLabels = useHierarchyTypeLabels();

  const {
    data: risks,
    isLoading: loadRisks,
    count,
  } = useQueryGhos(page, { search, workspaceId, ...query }, pageSize);

  const onRegistersPerPageChange = useCallback(
    (size: number) => {
      if (!(GHO_TABLE_PAGE_SIZES as readonly number[]).includes(size)) return;
      setPageSize(size);
      setPage(1);
    },
    [setPage],
  );

  const { companyId: destCompanyId } = useGetCompanyId();
  const queryClient = useQueryClient();
  const [pendencyRow, setPendencyRow] = useState<IGho | null>(null);
  const [reanalyzeRow, setReanalyzeRow] = useState<IGho | null>(null);
  const {
    onAddStatus,
    onDeleteStatus,
    onEditStatus,
    statusOptions,
    isLoadingStatusOptions,
  } = useApiStatus({
    companyId: destCompanyId || '',
    type: StatusTypeEnum.CHARACTERIZATION,
  });
  const refreshGseStages = () => {
    void invalidateGhoFamily(queryClient as never);
  };
  const { handleImportGse } = useGseImportFlow({
    destCompanyId,
    destWorkspaceId: workspaceId,
  });

  const { onStackOpenModal } = useModal();

  const handleEditStatus = (status: StatusEnum) => {
    // TODO edit checklist status
  };

  const ghoModalPayload = (
    data: Partial<typeof initialAddGhoState> = {},
  ): typeof initialAddGhoState =>
    ({
      ...initialAddGhoState,
      ...data,
      ...(pageGhoLayout && { layout: 'page' as GhoAddLayout }),
    }) as typeof initialAddGhoState;

  const onAddGHO = () => {
    onStackOpenModal(ModalEnum.GHO_ADD, ghoModalPayload());
  };

  const gseWorkspaceId = (gho?: IGho | null) =>
    workspaceId || gho?.workspaceIds?.[0] || gho?.workspaces?.[0]?.id || '';

  const openGseCorrection = (gho: IGho, step: number) => {
    onStackOpenModal(
      ModalEnum.GHO_ADD,
      ghoModalPayload({
        ...(gho as any),
        initialWizardStep: step,
      }),
    );
  };

  const onEditGHO = (
    gho: IGho,
    action: 'row' | 'edit' | 'cargos' | 'risks' | 'ai' = 'edit',
  ) => {
    onStackOpenModal(
      ModalEnum.GHO_ADD,
      ghoModalPayload({
        ...(gho as any),
        initialWizardStep: resolveGseTableOpenStep(action),
      }),
    );
  };

  const onSelectRow = (risk: IGho) => {
    if (isSelect) {
      onSelectData(risk);
    } else onEditGHO(risk, 'row');
  };

  const header: (BoxProps & { text: string; column: string })[] = [
    { text: 'Nome', column: 'minmax(160px, 1fr)' },
    ...(pageGhoLayout
      ? [
          { text: 'Cargos', column: '90px', justifyContent: 'center' },
          { text: 'Riscos', column: '90px', justifyContent: 'center' },
          { text: 'Etapa', column: '320px', justifyContent: 'center' },
        ]
      : []),
    { text: 'Status', column: '90px', justifyContent: 'center' },
    { text: 'Editar', column: '80px', justifyContent: 'center' },
  ];

  if (selectedData) header.unshift({ text: '', column: '15px' });

  const tableColumns = header.map(({ column }) => column).join(' ');
  const tableControls = (
    <>
      <STableSearchV2
        onSearch={handleSearchChange}
        search={search}
        autoFocus={false}
        inputProps={{
          subVariant: 'standard',
          placeholder: 'Pesquisar GSEs...',
          inputProps: { 'aria-label': 'Pesquisar GSEs' },
          sx: {
            ...editorCommandSearchSx,
            width: { xs: '100%', sm: 280 },
            maxWidth: '100%',
            flexShrink: 1,
          },
        }}
      >
        {!isSelect && (
          <STableSearchContent>
            <>
              <STableButton
                command
                text="Adicionar"
                icon={<AddIcon sx={{ fontSize: 18 }} />}
                onClick={onAddGHO}
              />
              <STableButton
                onClick={handleImportGse}
                text="Importar GSE"
                tooltip="Importe um GSE existente, copiando nome, descrição e riscos diretos para este estabelecimento."
                icon={<ContentCopyOutlinedIcon sx={{ fontSize: 16 }} />}
                disabled={!workspaceId}
                command
              />
            </>
          </STableSearchContent>
        )}
      </STableSearchV2>
    </>
  );
  const tableChrome = isSelect ? (
    tableControls
  ) : (
    <Box
      sx={{
        mt: 8,
        pt: 8,
        '& > div:first-of-type': { flexWrap: 'wrap', gap: 4 },
        '& > div:first-of-type > div:last-child': {
          flexWrap: 'wrap',
          gap: 4,
          ml: 0,
        },
      }}
    >
      {tableControls}
    </Box>
  );
  const tableHeader = (
    <STableHeader
      sx={{
        mt: 8,
        mb: companyFlowSticky ? 0 : 4,
        pb: 2,
        borderBottom: companyFlowSticky ? 0 : '2px solid',
        borderColor: 'text.primary',
        '&& > div, && .MuiTypography-root': {
          color: 'text.primary',
          fontWeight: 700,
        },
      }}
    >
      {header.map(({ text, ...props }) => (
        <STableHRow key={text} {...props}>
          {text}
        </STableHRow>
      ))}
    </STableHeader>
  );
  const tableBody = (
    <STableBody<(typeof risks)[0]>
      rowsData={risks}
      hideLoadMore
      rowsInitialNumber={pageSize}
      renderRow={(row) => {
        const stage = pageGhoLayout ? gseStagePresentation(row) : null;
        return (
          <STableRow
            onClick={() => onSelectRow(row)}
            tabIndex={0}
            role="group"
            aria-label={`Editar GSE: ${row.name}`}
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget) return;
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelectRow(row);
              }
            }}
            clickable
            key={row.id}
            sx={{
              '&:focus-visible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
                outlineOffset: 2,
              },
              borderRadius: '999px',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
              WebkitBoxShadow: 'none',
              px: 10,
              backgroundColor: 'transparent',
              '& .table-row-checkbox': { backgroundColor: 'transparent' },
              transition: 'border-color 150ms ease',
              '&:hover': {
                backgroundColor: 'transparent',
                borderColor: 'primary.border',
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
            <TextIconRow clickable text={row.name || '-'} />
            {pageGhoLayout && (
              <CharacterizationQuickCountCell
                count={row.effectiveOfficeCount ?? 0}
                showZeroCount
                emptyTooltip="Abrir cargos do GSE"
                countTooltip={
                  <Box>
                    {(row.directOfficeCount != null &&
                    row.inheritedOfficeCount != null
                      ? formatGseOfficeCountLines({
                          effectiveOfficeCount: row.effectiveOfficeCount ?? 0,
                          directOfficeCount: row.directOfficeCount,
                          inheritedOfficeCount: row.inheritedOfficeCount,
                          inheritedOfficeOrigins: row.inheritedOfficeOrigins,
                          typeLabels: hierarchyTypeLabels,
                        })
                      : [
                          (row.effectiveOfficeCount ?? 0) === 1
                            ? '1 cargo abrangido'
                            : `${row.effectiveOfficeCount ?? 0} cargos abrangidos`,
                        ]
                    ).map((line, index) => (
                      <Box key={`${index}-${line}`}>{line}</Box>
                    ))}
                    <Box>Abrir cargos do GSE</Box>
                  </Box>
                }
                addTooltip="Adicionar cargo ao GSE"
                onOpen={() => onEditGHO(row, 'cargos')}
                onAdd={() => onEditGHO(row, 'cargos')}
              />
            )}
            {pageGhoLayout && (
              <CharacterizationRisksQuickCell
                count={row.riskCount ?? 0}
                countTooltip="Abrir Fatores de Riscos"
                onOpenFactors={() => onEditGHO(row, 'risks')}
                onOpenAiAnalysis={() => onEditGHO(row, 'ai')}
                aiTooltip="Analisar riscos com IA"
              />
            )}
            {pageGhoLayout && (
              <Box
                onClick={(event) => event.stopPropagation()}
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
                    label={stage?.label || '-'}
                    color={stage?.color}
                    tooltip={stage?.tooltip}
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
                      onAdd: ({ value }) => onAddStatus(value),
                      onDelete: (id) => onDeleteStatus(id),
                      onEdit: ({ color, value, id }) =>
                        onEditStatus({ id, color, name: value }),
                      options: statusOptions,
                      isLoading: isLoadingStatusOptions,
                      emptyOptionLabel: 'Etapa automática',
                      onSelect: (id) => {
                        if (!destCompanyId) return;
                        setGseDevelopmentStage(
                          destCompanyId,
                          row.id,
                          id ?? null,
                        ).then(refreshGseStages);
                      },
                      auxiliaryActions: [
                        {
                          key: 'resolve',
                          label: 'Resolver pendências',
                          onClick: () => setPendencyRow(row),
                        },
                        {
                          key: 'reanalyze',
                          label: 'Reanalisar',
                          onClick: () => setReanalyzeRow(row),
                        },
                      ],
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
                    {stage?.showOpenPendencies ? (
                      <GseOpenPendencyButton
                        count={stage.openPendencyCount}
                        onOpen={() => setPendencyRow(row)}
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
                    {stage?.showCaveat ? (
                      <GseWaiverCaveatButton
                        labels={stage.caveatLabels}
                        onOpen={() => setPendencyRow(row)}
                      />
                    ) : null}
                  </Box>
                </Box>
              </Box>
            )}
            <StatusSelect
              large={false}
              sx={{
                maxWidth: '90px',
                borderRadius: '999px',
                boxShadow: 'none',
              }}
              selected={'status' in row ? row.status : StatusEnum.ACTIVE}
              statusOptions={[StatusEnum.ACTIVE, StatusEnum.INACTIVE]}
              handleSelectMenu={(option) => handleEditStatus(option.value)}
              disabled
            />
            <IconButtonRow
              icon={<EditIcon />}
              sx={isDark ? brandIdentityGlyphDarkSx : undefined}
              onClick={(e) => {
                e.stopPropagation();
                onEditGHO(row, 'edit');
              }}
            />
          </STableRow>
        );
      }}
    />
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
          pageSizeOptions: [...GHO_TABLE_PAGE_SIZES],
          onPageSizeChange: onRegistersPerPageChange,
        })}
      />
    </Box>
  );

  const pendencyWorkspaceId = gseWorkspaceId(pendencyRow);
  const reanalyzeWorkspaceId = gseWorkspaceId(reanalyzeRow);
  const stageDialogs = pageGhoLayout ? (
    <>
      <CharacterizationDevelopmentPendenciesDialog
        open={!!pendencyRow && !!pendencyWorkspaceId}
        row={pendencyRow}
        companyId={destCompanyId || ''}
        workspaceId={pendencyWorkspaceId}
        subject="GSE"
        queryScope="gse-development-pendencies"
        onClose={() => setPendencyRow(null)}
        onResolve={(pendency) => {
          if (!pendencyRow) return;
          const step =
            pendency.resolver === 'offices'
              ? GSE_WIZARD_STEP.CARGOS
              : pendency.resolver === 'risk'
                ? GSE_WIZARD_STEP.RISKS
                : GSE_WIZARD_STEP.DATA;
          setPendencyRow(null);
          openGseCorrection(pendencyRow, step);
        }}
        onChanged={refreshGseStages}
        operations={{
          load: () =>
            fetchGseDevelopmentPendencies(
              destCompanyId || '',
              pendencyWorkspaceId,
              pendencyRow?.id || '',
            ),
          grant: (body) =>
            grantGseDevelopmentWaiver(
              destCompanyId || '',
              pendencyWorkspaceId,
              pendencyRow?.id || '',
              body,
            ),
          revoke: (waiverId) =>
            revokeGseDevelopmentWaiver(
              destCompanyId || '',
              pendencyWorkspaceId,
              pendencyRow?.id || '',
              waiverId,
            ),
          reanalyze: () =>
            reanalyzeGseDevelopmentWaivers(
              destCompanyId || '',
              pendencyWorkspaceId,
              pendencyRow?.id || '',
            ),
        }}
      />
      <CharacterizationReanalyzeDialog
        open={!!reanalyzeRow && !!reanalyzeWorkspaceId}
        row={reanalyzeRow}
        companyId={destCompanyId || ''}
        workspaceId={reanalyzeWorkspaceId}
        subject="GSE"
        onClose={() => setReanalyzeRow(null)}
        onChanged={refreshGseStages}
        reanalyzeRequest={() =>
          reanalyzeGseDevelopmentWaivers(
            destCompanyId || '',
            reanalyzeWorkspaceId,
            reanalyzeRow?.id || '',
          )
        }
      />
    </>
  ) : null;

  if (companyFlowSticky) {
    return (
      <>
        <CompanyFlowTableSection
          shieldRows
          dividerWidth={2}
          dividerColor="text.primary"
          chrome={tableChrome}
          columns={tableColumns}
          loading={loadRisks}
          rowsNumber={pageSize}
          header={tableHeader}
          footer={tablePagination}
          belowModuleTabs={companyFlowBelowTabs}
        >
          {tableBody}
        </CompanyFlowTableSection>
        {stageDialogs}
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
      {stageDialogs}
    </>
  );
};
