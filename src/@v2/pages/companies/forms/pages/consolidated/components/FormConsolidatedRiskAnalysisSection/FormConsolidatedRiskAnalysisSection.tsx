import { SPdfExportIcon } from '@v2/components/atoms/SPdfExportIcon/SPdfExportIcon';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import { useMemo, useState } from 'react';

import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import {
  Alert,
  Badge,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  InputAdornment,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { useSnackbar } from 'notistack';

import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { SToolbarFilterSelect } from '@v2/components/atoms/SToolbarBar/SToolbarFilterSelect';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SPdfLoadingModal } from '@v2/components/organisms/SPdfLoadingModal/SPdfLoadingModal';
import { useAccess } from 'core/hooks/useAccess';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useFetchConsolidatedViewRiskAnalysis } from '@v2/services/enterprise/company-group/consolidated-view/hooks/useFetchConsolidatedViewRiskAnalysis';
import { useFetchConsolidatedViewSummary } from '@v2/services/enterprise/company-group/consolidated-view/hooks/useFetchConsolidatedViewSummary';
import { FrpsOccupationalRiskFilter } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/components/FormRisksAnalysis/FrpsOccupationalRiskFilter';
import { FRPS_OCCUPATIONAL_FILTER_LEVELS } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/components/FormRisksAnalysis/frps-occupational-summary.util';
import { buildConsolidatedRiskNarrativeScopeFromView } from '@v2/services/enterprise/company-group/consolidated-view/service/consolidated-view-risk-narrative.scope';
import SText from 'components/atoms/SText';

import { exportConsolidatedRiskAnalysisPdfInBrowser } from '../../helpers/exportConsolidatedRiskAnalysisPdfInBrowser';

import { ConsolidatedRiskFactorAccordion } from './ConsolidatedRiskFactorAccordion';
import {
  buildConsolidatedRiskFactorGroups,
  buildConsolidatedRiskFilteredSummary,
  buildConsolidatedRiskViewSections,
  CONSOLIDATED_RISK_GROUP_BY_LABELS,
  ConsolidatedRiskGroupByMode,
  filterConsolidatedRiskItems,
  toConsolidatedRiskLevelFilterLabel,
  toNarrativeGroupingMode,
} from './consolidated-risk-analysis.utils';
import { FormConsolidatedRiskNarrativeSection } from './FormConsolidatedRiskNarrativeSection';

type Props = {
  companyGroupId: number;
  applicationIds: string[];
};

export function FormConsolidatedRiskAnalysisSection({
  companyGroupId,
  applicationIds,
}: Props) {
  const { isMaster } = useAccess();
  const { companyId } = useGetCompanyId();
  const { enqueueSnackbar } = useSnackbar();
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [applicationFilter, setApplicationFilter] = useState('');
  const [selectedRiskLevels, setSelectedRiskLevels] = useState<Set<number>>(
    () => new Set(FRPS_OCCUPATIONAL_FILTER_LEVELS),
  );
  const [statusFilter, setStatusFilter] = useState('');
  const [groupBy, setGroupBy] = useState<ConsolidatedRiskGroupByMode>('none');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [isExportingRiskAnalysisPdf, setIsExportingRiskAnalysisPdf] =
    useState(false);
  const [pdfLoadingMessage, setPdfLoadingMessage] = useState('');

  const { riskAnalysisData, isLoading, isError } =
    useFetchConsolidatedViewRiskAnalysis(
      { companyGroupId, applicationIds },
      { enabled: companyGroupId > 0 && applicationIds.length >= 2 },
    );
  const { summary } = useFetchConsolidatedViewSummary(
    { companyGroupId, applicationIds },
    { enabled: companyGroupId > 0 && applicationIds.length >= 2 },
  );

  const riskLevelFilter = useMemo(
    () => toConsolidatedRiskLevelFilterLabel(selectedRiskLevels),
    [selectedRiskLevels],
  );

  const filteredItems = useMemo(
    () =>
      filterConsolidatedRiskItems(riskAnalysisData?.items ?? [], {
        search,
        companyFilter,
        applicationFilter,
        selectedRiskLevels,
        statusFilter,
      }),
    [
      applicationFilter,
      companyFilter,
      riskAnalysisData?.items,
      search,
      selectedRiskLevels,
      statusFilter,
    ],
  );

  const filteredSummary = useMemo(
    () => buildConsolidatedRiskFilteredSummary(filteredItems),
    [filteredItems],
  );

  const viewSections = useMemo(
    () => buildConsolidatedRiskViewSections(filteredItems, groupBy),
    [filteredItems, groupBy],
  );

  const narrativeScope = useMemo(
    () =>
      buildConsolidatedRiskNarrativeScopeFromView({
        groupingMode: toNarrativeGroupingMode(groupBy),
        companyFilter,
        applicationFilter,
        riskLevelFilter,
        statusFilter,
        search,
      }),
    [
      applicationFilter,
      companyFilter,
      groupBy,
      riskLevelFilter,
      search,
      statusFilter,
    ],
  );

  const companyOptions = useMemo(() => {
    const map = new Map<string, string>();
    riskAnalysisData?.items.forEach((item) => {
      map.set(item.companyId, item.companyName);
    });
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [riskAnalysisData?.items]);

  const applicationOptions = useMemo(() => {
    const map = new Map<string, string>();
    riskAnalysisData?.items.forEach((item) => {
      map.set(item.formApplicationId, item.applicationName);
    });
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [riskAnalysisData?.items]);

  const statusOptions = useMemo(
    () =>
      Array.from(
        new Set(
          (riskAnalysisData?.items ?? []).map(
            (item) => item.status || 'Sem análise registrada',
          ),
        ),
      ).sort((left, right) => left.localeCompare(right, 'pt-BR')),
    [riskAnalysisData?.items],
  );

  if (isLoading) {
    return (
      <Box py={8} display="flex" justifyContent="center">
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (isError) {
    return (
      <Alert severity="error">
        Não foi possível carregar a análise de riscos consolidada.
      </Alert>
    );
  }

  if (!riskAnalysisData) {
    return null;
  }

  const warnings = riskAnalysisData.warnings ?? [];
  const hasWarnings = warnings.length > 0;
  const isEmpty = !riskAnalysisData.summary.hasData;

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={2}
      sx={{ color: 'text.primary' }}
    >
      {hasWarnings && (
        <Alert severity="warning">
          Algumas aplicações não puderam ser incluídas na consolidação:
          <Box component="ul" sx={{ mt: 0.5, mb: 0, pl: 2 }}>
            {warnings.map((warning) => (
              <li key={warning.formApplicationId}>
                {warning.companyName} — {warning.applicationName}:{' '}
                {warning.message}
              </li>
            ))}
          </Box>
        </Alert>
      )}

      {isEmpty && !hasWarnings && (
        <Alert severity="info">
          Não há análises de risco registradas nas aplicações individuais
          elegíveis para esta visão consolidada.
        </Alert>
      )}

      {!isEmpty && (
        <>
          <SToolbarBar
            sx={{ width: '100%' }}
            search={
              <TextField
                size="small"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Empresa, setor, fator, fonte..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                inputProps={{ 'aria-label': 'Buscar' }}
                sx={toolbarSearchFieldSx}
              />
            }
          >
            <SToolbarFilterSelect
              label="Organizar por"
              value={groupBy}
              allValue="none"
              allLabel="Por fator de risco (padrão)"
              options={Object.entries(CONSOLIDATED_RISK_GROUP_BY_LABELS)
                .filter(([value]) => value !== 'none')
                .map(([value, label]) => ({
                  value: value as ConsolidatedRiskGroupByMode,
                  label,
                }))}
              onChange={setGroupBy}
            />
            <Box
              role="separator"
              aria-orientation="vertical"
              sx={{
                height: 24,
                borderLeft: 1,
                borderColor: 'text.secondary',
                mx: 2,
                display: { xs: 'none', md: 'block' },
              }}
            />
            <SActionButton
              appearance="command"
              disabled={
                isExportingRiskAnalysisPdf ||
                !riskAnalysisData ||
                !summary ||
                filteredItems.length === 0
              }
              startIcon={
                isExportingRiskAnalysisPdf ? (
                  <CircularProgress color="inherit" size={16} />
                ) : (
                  <SPdfExportIcon />
                )
              }
              onClick={async () => {
                if (!riskAnalysisData || !summary) {
                  enqueueSnackbar('Dados do formulário ainda não carregados.', {
                    variant: 'warning',
                  });
                  return;
                }
                setIsExportingRiskAnalysisPdf(true);
                setPdfLoadingMessage('Iniciando geração do PDF...');
                try {
                  await exportConsolidatedRiskAnalysisPdfInBrowser(
                    {
                      companyGroupId,
                      applicationIds,
                      formName: summary.formName,
                      businessGroupName: riskAnalysisData.businessGroupName,
                      riskAnalysisData,
                      filteredItems,
                      groupBy,
                      narrativeScope,
                      companyFilter,
                      applicationFilter,
                      riskLevelFilter,
                      statusFilter,
                      search,
                      companyLabel: companyOptions.find(
                        (option) => option.id === companyFilter,
                      )?.label,
                      applicationLabel: applicationOptions.find(
                        (option) => option.id === applicationFilter,
                      )?.label,
                      companyId,
                    },
                    (message) => setPdfLoadingMessage(message),
                  );
                  enqueueSnackbar('PDF gerado com sucesso!', {
                    variant: 'success',
                  });
                } catch (error) {
                  enqueueSnackbar(
                    error instanceof Error
                      ? error.message
                      : 'Não foi possível gerar o PDF da análise de riscos.',
                    { variant: 'error' },
                  );
                } finally {
                  setIsExportingRiskAnalysisPdf(false);
                  setPdfLoadingMessage('');
                }
              }}
            >
              Recorte (PDF)
            </SActionButton>
            <Box
              role="separator"
              aria-orientation="vertical"
              sx={{
                height: 24,
                borderLeft: 1,
                borderColor: 'text.secondary',
                mx: 2,
                display: { xs: 'none', md: 'block' },
              }}
            />
            <Badge
              color="primary"
              badgeContent={
                Number(Boolean(companyFilter)) +
                Number(Boolean(applicationFilter)) +
                Number(Boolean(statusFilter))
              }
              invisible={!companyFilter && !applicationFilter && !statusFilter}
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
          <Alert severity="info" variant="outlined">
            Visão consolidada read-only. Os riscos exibidos foram gerados nas
            aplicações individuais e não são recalculados nesta tela. Decisões
            operacionais, inventário e PGR permanecem nas aplicações
            individuais.
          </Alert>

          <Box sx={{ py: 2, color: 'text.primary' }}>
            <SText fontSize={14} fontWeight={600} mb={1}>
              Resumo do recorte filtrado
            </SText>
            <Box display="flex" flexWrap="wrap" gap={1}>
              <Chip
                size="small"
                variant="outlined"
                label={`${filteredSummary.totalApplications} ${filteredSummary.totalApplications === 1 ? 'aplicação' : 'aplicações'}`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`${filteredSummary.totalCompanies} ${filteredSummary.totalCompanies === 1 ? 'empresa' : 'empresas'}`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`${filteredSummary.totalConsolidatedRecords} ${filteredSummary.totalConsolidatedRecords === 1 ? 'registro consolidado de leitura' : 'registros consolidados de leitura'}`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`${filteredSummary.totalRiskFactors} ${filteredSummary.totalRiskFactors === 1 ? 'fator de risco' : 'fatores de risco'}`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`${filteredSummary.totalSectors} ${filteredSummary.totalSectors === 1 ? 'setor/unidade' : 'setores/unidades'}`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`${filteredSummary.totalRiskAnalyses} ${filteredSummary.totalRiskAnalyses === 1 ? 'análise IA já registrada' : 'análises IA já registradas'}`}
              />
            </Box>
          </Box>

          <FormConsolidatedRiskNarrativeSection
            companyGroupId={companyGroupId}
            applicationIds={applicationIds}
            scope={narrativeScope}
            isMaster={isMaster}
          />

          <Box sx={{ py: 2, minWidth: 0 }}>
            <Dialog
              open={filtersOpen}
              onClose={() => setFiltersOpen(false)}
              fullWidth
              maxWidth="sm"
            >
              <DialogTitle>Filtros</DialogTitle>
              <DialogContent>
                <Box display="flex" flexDirection="column" gap={2} pt={1}>
                  <FormControl size="small" fullWidth>
                    <InputLabel id="consolidated-risk-company-filter">
                      Empresa
                    </InputLabel>
                    <Select
                      labelId="consolidated-risk-company-filter"
                      label="Empresa"
                      value={companyFilter}
                      onChange={(event) => setCompanyFilter(event.target.value)}
                    >
                      <MenuItem value="">Todas</MenuItem>
                      {companyOptions.map((option) => (
                        <MenuItem key={option.id} value={option.id}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl size="small" fullWidth>
                    <InputLabel id="consolidated-risk-application-filter">
                      Aplicação
                    </InputLabel>
                    <Select
                      labelId="consolidated-risk-application-filter"
                      label="Aplicação"
                      value={applicationFilter}
                      onChange={(event) =>
                        setApplicationFilter(event.target.value)
                      }
                    >
                      <MenuItem value="">Todas</MenuItem>
                      {applicationOptions.map((option) => (
                        <MenuItem key={option.id} value={option.id}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl size="small" fullWidth>
                    <InputLabel id="consolidated-risk-status-filter">
                      Status
                    </InputLabel>
                    <Select
                      labelId="consolidated-risk-status-filter"
                      label="Status"
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value)}
                    >
                      <MenuItem value="">Todos</MenuItem>
                      {statusOptions.map((option) => (
                        <MenuItem key={option} value={option}>
                          {option}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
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
            <Box mt={2}>
              <FrpsOccupationalRiskFilter
                selectedLevels={selectedRiskLevels}
                onChange={setSelectedRiskLevels}
              />
            </Box>
          </Box>

          {filteredItems.length === 0 ? (
            <Alert severity="info">
              Nenhum registro encontrado para os filtros selecionados.
            </Alert>
          ) : (
            <SFlex direction="column" gap={2}>
              {viewSections.map((section) => {
                const factorGroups = buildConsolidatedRiskFactorGroups(
                  section.items,
                );

                return (
                  <Box key={section.key}>
                    {section.label && (
                      <SText fontSize={16} fontWeight={700} mb={1.5}>
                        {section.label} ({section.items.length})
                      </SText>
                    )}

                    <SFlex direction="column" gap={1.5}>
                      {factorGroups.map((group, index) => (
                        <ConsolidatedRiskFactorAccordion
                          key={`${section.key}-${group.riskFactorId}`}
                          group={group}
                          defaultExpanded={index === 0 && section.key === 'all'}
                        />
                      ))}
                    </SFlex>
                  </Box>
                );
              })}
            </SFlex>
          )}

          <Typography variant="caption" color="text.secondary">
            Leitura gerencial read-only. Os cards exibem análises já existentes
            nas aplicações individuais, com rastreabilidade por empresa,
            aplicação, estabelecimento e setor.
          </Typography>

          <SPdfLoadingModal
            open={isExportingRiskAnalysisPdf}
            message={pdfLoadingMessage}
          />
        </>
      )}
    </Box>
  );
}
