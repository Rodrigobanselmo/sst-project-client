import { participantColumns } from './participant-columns';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import { useMemo, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { queryCompany } from 'core/services/hooks/queries/useQueryCompany';

import { SPdfExportIcon } from '@v2/components/atoms/SPdfExportIcon/SPdfExportIcon';
import ViewListOutlinedIcon from '@mui/icons-material/ViewListOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import {
  Alert,
  Autocomplete,
  Badge,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  InputAdornment,
  Menu,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { formToolbarSelectionColor } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/form-toolbar-colors';
import {
  buildConsolidatedCompanyAggregates,
  buildConsolidatedHierarchyAggregates,
  buildConsolidatedParticipantsFilterSummary,
  buildConsolidatedParticipantsRecorteSnapshot,
  buildConsolidatedSectorAggregates,
  buildConsolidatedWorkspaceAggregates,
  CONSOLIDATED_PARTICIPANTS_PRIVACY_MIN_SIZE,
  ConsolidatedParticipantsFilters,
  ConsolidatedParticipantsViewMode,
  filterConsolidatedParticipants,
  getConsolidatedParticipantWorkspaceLabel,
  maskConsolidatedParticipantForPrivacy,
  shouldProtectConsolidatedParticipantGroup,
} from '@v2/models/enterprise/company-group/consolidated-view-participants.helpers';
import { useFetchConsolidatedViewParticipants } from '@v2/services/enterprise/company-group/consolidated-view/hooks/useFetchConsolidatedViewParticipants';
import { useFetchConsolidatedViewSummary } from '@v2/services/enterprise/company-group/consolidated-view/hooks/useFetchConsolidatedViewSummary';
import { FormParticipantsFilterSummary } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormParticipantsTable/components/FormParticipantsFilterSummary';
import SText from 'components/atoms/SText';
import { useSnackbar } from 'notistack';

import { exportConsolidatedParticipantsPdfInBrowser } from '../../helpers/exportConsolidatedParticipantsPdfInBrowser';
import { ConsolidatedParticipantsGroupedTable } from './ConsolidatedParticipantsGroupedTable';

const CONSOLIDATED_FETCH_LIMIT = 10_000;
const LIST_PAGE_SIZE = 50;

const VIEW_MODE_OPTIONS: Array<{
  value: ConsolidatedParticipantsViewMode;
  label: string;
}> = [
  { value: 'list', label: 'Lista detalhada' },
  { value: 'grouped_company', label: 'Agrupado por empresa' },
  { value: 'grouped_workspace', label: 'Agrupado por estabelecimento' },
  { value: 'grouped_sector', label: 'Agrupado por setor' },
  { value: 'grouped_hierarchy', label: 'Agrupado por hierarquia' },
];

type ResponseFilter = ConsolidatedParticipantsFilters['responseFilter'];

type Props = {
  companyGroupId: number;
  applicationIds: string[];
};

type FilterOption = {
  id: string;
  label: string;
};

export function FormConsolidatedParticipantsSection({
  companyGroupId,
  applicationIds,
}: Props) {
  const { enqueueSnackbar } = useSnackbar();
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [responseFilter, setResponseFilter] = useState<ResponseFilter>('all');
  const [companyIds, setCompanyIds] = useState<string[]>([]);
  const [workspaceLabels, setWorkspaceLabels] = useState<string[]>([]);
  const [sectorLabels, setSectorLabels] = useState<string[]>([]);
  const [viewMode, setViewMode] =
    useState<ConsolidatedParticipantsViewMode>('list');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMenuAnchor, setViewMenuAnchor] = useState<HTMLElement | null>(
    null,
  );

  const [hiddenColumnsByMode, setHiddenColumnsByMode] = useState<
    Partial<Record<ConsolidatedParticipantsViewMode, Record<string, boolean>>>
  >({});
  const columns = participantColumns(viewMode);
  const hiddenColumns = hiddenColumnsByMode[viewMode] ?? {};
  const visibleColumnCount = columns.filter(
    (column) => !hiddenColumns[column.value],
  ).length;

  const { participantsData, isLoading, isError } =
    useFetchConsolidatedViewParticipants(
      {
        companyGroupId,
        applicationIds,
        page: 1,
        limit: CONSOLIDATED_FETCH_LIMIT,
      },
      { enabled: companyGroupId > 0 && applicationIds.length >= 2 },
    );
  const { summary } = useFetchConsolidatedViewSummary(
    { companyGroupId, applicationIds },
    { enabled: companyGroupId > 0 && applicationIds.length >= 2 },
  );

  const includedCompanyIds = Array.from(
    new Set(
      summary?.applications.map((application) => application.companyId) ?? [],
    ),
  );
  const companyQueries = useQueries({
    queries: includedCompanyIds.map((companyId) => ({
      queryKey: [
        'consolidated-participant-company-name',
        companyGroupId,
        companyId,
      ],
      queryFn: () => queryCompany(companyId),
      enabled: viewMode === 'grouped_company',
      staleTime: 60_000,
    })),
  });
  const companyFantasyById = Object.fromEntries(
    companyQueries.map((query, index) => [
      includedCompanyIds[index],
      query.data?.fantasy,
    ]),
  );
  const companyCnpjById = Object.fromEntries(
    companyQueries.map((query, index) => [
      includedCompanyIds[index],
      query.data?.cnpj,
    ]),
  );
  const companiesLoading = companyQueries.some((query) => query.isLoading);
  const companiesError = companyQueries.some((query) => query.isError);

  const allParticipants = useMemo(
    () => participantsData?.participants ?? [],
    [participantsData?.participants],
  );

  const filters = useMemo<ConsolidatedParticipantsFilters>(
    () => ({
      search,
      responseFilter,
      companyIds,
      workspaceLabels,
      sectorLabels,
    }),
    [companyIds, responseFilter, search, sectorLabels, workspaceLabels],
  );

  const filteredParticipants = useMemo(
    () => filterConsolidatedParticipants(allParticipants, filters),
    [allParticipants, filters],
  );

  const filterSummary = useMemo(
    () => buildConsolidatedParticipantsFilterSummary(filteredParticipants),
    [filteredParticipants],
  );

  const shouldMaskListPii = shouldProtectConsolidatedParticipantGroup(
    filterSummary.totalParticipants,
  );

  const companyOptions = useMemo<FilterOption[]>(() => {
    const map = new Map<string, string>();

    for (const participant of allParticipants) {
      map.set(participant.companyId, participant.companyLabel);
    }

    return [...map.entries()]
      .map(([id, label]) => ({ id, label }))
      .sort((left, right) => left.label.localeCompare(right.label, 'pt-BR'));
  }, [allParticipants]);

  const workspaceOptions = useMemo<FilterOption[]>(() => {
    const labels = new Set<string>();

    for (const participant of allParticipants) {
      labels.add(getConsolidatedParticipantWorkspaceLabel(participant));
    }

    return [...labels]
      .sort((left, right) => left.localeCompare(right, 'pt-BR'))
      .map((label) => ({ id: label, label }));
  }, [allParticipants]);

  const sectorOptions = useMemo<FilterOption[]>(() => {
    const labels = new Set<string>();

    for (const participant of allParticipants) {
      labels.add(participant.sectorLabel || '—');
    }

    return [...labels]
      .sort((left, right) => left.localeCompare(right, 'pt-BR'))
      .map((label) => ({ id: label, label }));
  }, [allParticipants]);

  const groupedRows = useMemo(() => {
    switch (viewMode) {
      case 'grouped_company':
        return buildConsolidatedCompanyAggregates(filteredParticipants);
      case 'grouped_workspace':
        return buildConsolidatedWorkspaceAggregates(filteredParticipants);
      case 'grouped_sector':
        return buildConsolidatedSectorAggregates(filteredParticipants);
      case 'grouped_hierarchy':
        return buildConsolidatedHierarchyAggregates(filteredParticipants);
      default:
        return [];
    }
  }, [filteredParticipants, viewMode]);

  const paginatedParticipants = useMemo(() => {
    const offset = (page - 1) * LIST_PAGE_SIZE;
    return filteredParticipants
      .slice(offset, offset + LIST_PAGE_SIZE)
      .map((participant) =>
        maskConsolidatedParticipantForPrivacy(participant, shouldMaskListPii),
      );
  }, [filteredParticipants, page, shouldMaskListPii]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredParticipants.length / LIST_PAGE_SIZE),
  );

  const recorteSnapshot = useMemo(
    () =>
      buildConsolidatedParticipantsRecorteSnapshot({
        filters,
        viewMode,
        filterSummary,
        participants: filteredParticipants,
        groups: groupedRows,
      }),
    [filteredParticipants, filterSummary, filters, groupedRows, viewMode],
  );

  if (isLoading) {
    return (
      <Box py={8} display="flex" justifyContent="center">
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (isError || !participantsData) {
    return (
      <Alert severity="error">
        Não foi possível carregar os participantes consolidados.
      </Alert>
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      {shouldMaskListPii && (
        <Alert severity="info">
          O recorte filtrado possui menos de{' '}
          {CONSOLIDATED_PARTICIPANTS_PRIVACY_MIN_SIZE} participantes. Dados
          individualizados foram ocultados para preservar o sigilo.
        </Alert>
      )}

      <SToolbarBar
        sx={{ width: '100%', mb: 2 }}
        search={
          <TextField
            size="small"
            placeholder="Buscar por nome, CPF, e-mail, empresa..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                setPage(1);
                setSearch(searchInput.trim());
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlinedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={toolbarSearchFieldSx}
          />
        }
      >
        <SActionButton
          appearance="command"
          startIcon={
            viewMode === 'list' ? (
              <ViewListOutlinedIcon />
            ) : (
              <AccountTreeOutlinedIcon />
            )
          }
          endIcon={<KeyboardArrowDownRoundedIcon />}
          aria-label={`Modo de visualização: ${VIEW_MODE_OPTIONS.find((option) => option.value === viewMode)?.label}`}
          aria-haspopup="menu"
          aria-expanded={Boolean(viewMenuAnchor)}
          aria-controls={
            viewMenuAnchor ? 'consolidated-participants-view-menu' : undefined
          }
          onClick={(event) => setViewMenuAnchor(event.currentTarget)}
          sx={{ width: 'auto', whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          {VIEW_MODE_OPTIONS.find((option) => option.value === viewMode)?.label}
        </SActionButton>
        <Box
          role="separator"
          aria-orientation="vertical"
          sx={{
            height: 24,
            borderLeft: '1px solid',
            borderColor: 'text.secondary',
            mx: 1,
            flexShrink: 0,
            alignSelf: 'center',
            display: { xs: 'none', md: 'block' },
          }}
        />
        <SActionButton
          appearance="command"
          startIcon={
            isExportingPdf ? (
              <CircularProgress color="inherit" size={16} />
            ) : (
              <SPdfExportIcon />
            )
          }
          onClick={() => {
            if (!participantsData || !summary) {
              enqueueSnackbar('Dados ainda não carregados.', {
                variant: 'warning',
              });
              return;
            }
            setIsExportingPdf(true);
            try {
              exportConsolidatedParticipantsPdfInBrowser({
                businessGroupName: participantsData.businessGroupName,
                formName: summary.formName,
                filters,
                viewMode,
                filterSummary,
                participants: filteredParticipants,
                groups: groupedRows,
              });
            } catch (error) {
              enqueueSnackbar(
                error instanceof Error
                  ? error.message
                  : 'Não foi possível gerar o PDF dos participantes.',
                { variant: 'error' },
              );
            } finally {
              setIsExportingPdf(false);
            }
          }}
          disabled={isExportingPdf || !participantsData || !summary}
        >
          Recorte (PDF)
        </SActionButton>

        <Box
          role="separator"
          aria-orientation="vertical"
          sx={{
            height: 24,
            borderLeft: '1px solid',
            borderColor: 'text.secondary',
            mx: 1,
            flexShrink: 0,
            alignSelf: 'center',
            display: { xs: 'none', md: 'block' },
          }}
        />
        <Box
          role="group"
          aria-label="Situação das respostas"
          display="flex"
          flexWrap="wrap"
        >
          {(
            [
              { value: 'all', label: 'Todos' },
              { value: 'responded', label: 'Responderam' },
              { value: 'not_responded', label: 'Não responderam' },
            ] as const
          ).map((option) => (
            <SActionButton
              key={option.value}
              appearance="command"
              aria-pressed={responseFilter === option.value}
              onClick={() => {
                setResponseFilter(option.value);
                setPage(1);
              }}
              sx={{
                '&&&&': {
                  color: (theme) =>
                    responseFilter === option.value
                      ? formToolbarSelectionColor(theme)
                      : theme.palette.text.primary,
                  background: 'transparent',
                  border: 0,
                  boxShadow: 'none',
                },
              }}
            >
              {option.label}
            </SActionButton>
          ))}
        </Box>
        <Box
          role="separator"
          aria-orientation="vertical"
          sx={{
            height: 24,
            borderLeft: '1px solid',
            borderColor: 'text.secondary',
            mx: 1,
            flexShrink: 0,
            alignSelf: 'center',
            display: { xs: 'none', md: 'block' },
          }}
        />
        <STableColumnsButton
          rounded
          showLabel
          tableButtonProps={{ command: true }}
          columns={columns}
          hiddenColumns={hiddenColumns}
          setHiddenColumns={(next) => {
            if (columns.every((column) => next[column.value])) return;
            setHiddenColumnsByMode((current) => ({
              ...current,
              [viewMode]: next,
            }));
          }}
        />
        <Badge
          color="primary"
          badgeContent={
            companyIds.length + workspaceLabels.length + sectorLabels.length
          }
          invisible={
            !companyIds.length &&
            !workspaceLabels.length &&
            !sectorLabels.length
          }
        >
          <SActionButton
            appearance="command"
            startIcon={<FilterAltOutlinedIcon />}
            onClick={() => setFiltersOpen(true)}
          >
            Filtros
          </SActionButton>
        </Badge>
      </SToolbarBar>
      <FormParticipantsFilterSummary summary={filterSummary} unframed />
      <Menu
        id="consolidated-participants-view-menu"
        anchorEl={viewMenuAnchor}
        open={Boolean(viewMenuAnchor)}
        onClose={() => setViewMenuAnchor(null)}
        MenuListProps={{ 'aria-label': 'Modo de visualização' }}
      >
        {VIEW_MODE_OPTIONS.map((option) => (
          <MenuItem
            key={option.value}
            selected={option.value === viewMode}
            onClick={() => {
              setViewMode(option.value);
              setPage(1);
              setViewMenuAnchor(null);
            }}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
      <Dialog
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Filtros</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} pt={1}>
            <Autocomplete
              multiple
              size="small"
              options={companyOptions}
              getOptionLabel={(option) => option.label}
              value={companyOptions.filter((option) =>
                companyIds.includes(option.id),
              )}
              onChange={(_, value) => {
                setCompanyIds(value.map((item) => item.id));
                setPage(1);
              }}
              renderInput={(params) => (
                <TextField {...params} label="Empresa de origem" />
              )}
            />
            <Autocomplete
              multiple
              size="small"
              options={workspaceOptions}
              getOptionLabel={(option) => option.label}
              value={workspaceOptions.filter((option) =>
                workspaceLabels.includes(option.id),
              )}
              onChange={(_, value) => {
                setWorkspaceLabels(value.map((item) => item.id));
                setPage(1);
              }}
              renderInput={(params) => (
                <TextField {...params} label="Estabelecimento" />
              )}
            />
            <Autocomplete
              multiple
              size="small"
              options={sectorOptions}
              getOptionLabel={(option) => option.label}
              value={sectorOptions.filter((option) =>
                sectorLabels.includes(option.id),
              )}
              onChange={(_, value) => {
                setSectorLabels(value.map((item) => item.id));
                setPage(1);
              }}
              renderInput={(params) => <TextField {...params} label="Setor" />}
            />
          </Box>
        </DialogContent>
        <SModalButtons
          onClose={() => setFiltersOpen(false)}
          buttons={[
            {
              text: 'Fechar',
              onClick: () => setFiltersOpen(false),
            },
          ]}
        />
      </Dialog>

      <Box sx={{ minWidth: 0 }}>
        {viewMode === 'list' ? (
          <>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {!hiddenColumns.name && <TableCell>Nome</TableCell>}
                    {!hiddenColumns.cpf && <TableCell>CPF</TableCell>}
                    {!hiddenColumns.email && <TableCell>E-mail</TableCell>}
                    {!hiddenColumns.phone && <TableCell>Telefone</TableCell>}
                    {!hiddenColumns.company && <TableCell>Empresa</TableCell>}
                    {!hiddenColumns.workspace && (
                      <TableCell>Estabelecimento</TableCell>
                    )}
                    {!hiddenColumns.sector && <TableCell>Setor</TableCell>}
                    {!hiddenColumns.hierarchy && (
                      <TableCell>Hierarquia</TableCell>
                    )}
                    {!hiddenColumns.office && <TableCell>Cargo</TableCell>}
                    {!hiddenColumns.response && (
                      <TableCell align="left">Resposta</TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedParticipants.map((participant) => (
                    <TableRow
                      key={`${participant.applicationId}:${participant.participantId}`}
                      hover
                    >
                      {!hiddenColumns.name && (
                        <TableCell>
                          <SText fontSize={13} fontWeight={500}>
                            {participant.name}
                          </SText>
                        </TableCell>
                      )}
                      {!hiddenColumns.cpf && (
                        <TableCell>{participant.cpf || '—'}</TableCell>
                      )}
                      {!hiddenColumns.email && (
                        <TableCell>{participant.email || '—'}</TableCell>
                      )}
                      {!hiddenColumns.phone && (
                        <TableCell>{participant.phone || '—'}</TableCell>
                      )}
                      {!hiddenColumns.company && (
                        <TableCell>
                          <SText fontSize={12} lineNumber={2}>
                            {participant.companyLabel}
                          </SText>
                        </TableCell>
                      )}
                      {!hiddenColumns.workspace && (
                        <TableCell>
                          {getConsolidatedParticipantWorkspaceLabel(
                            participant,
                          )}
                        </TableCell>
                      )}
                      {!hiddenColumns.sector && (
                        <TableCell>{participant.sectorLabel || '—'}</TableCell>
                      )}
                      {!hiddenColumns.hierarchy && (
                        <TableCell>
                          <SText fontSize={12} lineNumber={2}>
                            {participant.hierarchyLabel || '—'}
                          </SText>
                        </TableCell>
                      )}
                      {!hiddenColumns.office && (
                        <TableCell>{participant.officeLabel || '—'}</TableCell>
                      )}
                      {!hiddenColumns.response && (
                        <TableCell align="left">
                          <SText
                            fontSize={12}
                            color={(theme) =>
                              participant.hasAnswered
                                ? theme.palette.success[
                                    theme.palette.mode === 'dark'
                                      ? 'light'
                                      : 'dark'
                                  ]
                                : theme.palette.text.secondary
                            }
                          >
                            {participant.hasAnswered
                              ? 'Respondido'
                              : 'Pendente'}
                          </SText>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                  {paginatedParticipants.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={visibleColumnCount}>
                        <SText fontSize={13} color="text.secondary" py={2}>
                          Nenhum participante encontrado para os filtros
                          selecionados.
                        </SText>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <SFlex align="center" justify="space-between" mt={2}>
              <SText fontSize={12} color="text.secondary">
                Página {page} de {totalPages} · {filteredParticipants.length}{' '}
                participantes no recorte
              </SText>
              <SFlex gap={1}>
                <Chip
                  label="Anterior"
                  size="small"
                  variant="outlined"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1}
                  sx={{ cursor: page <= 1 ? 'default' : 'pointer' }}
                />
                <Chip
                  label="Próxima"
                  size="small"
                  variant="outlined"
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={page >= totalPages}
                  sx={{ cursor: page >= totalPages ? 'default' : 'pointer' }}
                />
              </SFlex>
            </SFlex>
          </>
        ) : (
          <ConsolidatedParticipantsGroupedTable
            title={
              VIEW_MODE_OPTIONS.find((option) => option.value === viewMode)
                ?.label || 'Agrupamento'
            }
            labelColumn={
              viewMode === 'grouped_company'
                ? 'Empresa'
                : viewMode === 'grouped_workspace'
                  ? 'Estabelecimento'
                  : viewMode === 'grouped_sector'
                    ? 'Setor'
                    : 'Hierarquia'
            }
            aggregates={groupedRows}
            companyFantasyById={
              viewMode === 'grouped_company' ? companyFantasyById : undefined
            }
            hiddenColumns={hiddenColumns}
            companyCnpjById={
              viewMode === 'grouped_company' ? companyCnpjById : undefined
            }
            companyNamesLoading={companiesLoading}
            companyNamesError={companiesError}
          />
        )}

        <Box
          aria-hidden
          sx={{ display: 'none' }}
          data-consolidated-participants-recorte={JSON.stringify(
            recorteSnapshot,
          )}
        />

        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          mt={2}
        >
          Visão analítica read-only. Agrupamentos demográficos por perguntas de
          identificação serão adicionados quando houver compatibilidade
          estrutural entre as aplicações consolidadas.
        </Typography>
      </Box>
    </Box>
  );
}
