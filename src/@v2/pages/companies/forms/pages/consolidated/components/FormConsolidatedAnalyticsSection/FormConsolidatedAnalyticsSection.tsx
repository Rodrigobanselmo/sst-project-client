import { formToolbarSelectionColor } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/form-toolbar-colors';
import LayersOutlined from '@mui/icons-material/LayersOutlined';
import { remapConsolidatedHierarchy } from '../../helpers/remap-consolidated-hierarchy';
import { resolveFormIndicatorHierarchy } from '@v2/models/form/form-indicator-hierarchy';
import { matchesChartSearch } from '../../helpers/matches-chart-search';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SPdfExportIcon } from '@v2/components/atoms/SPdfExportIcon/SPdfExportIcon';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useFetchReadFormModel } from '@v2/services/forms/form/read-form-model/hooks/useFetchReadFormModel';
import { buildCopsoqLongDimensionView } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/helpers/buildCopsoqLongDimensionView';
import { ConsolidatedChartGroups } from './ConsolidatedChartGroups';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import ZoomInOutlined from '@mui/icons-material/ZoomInOutlined';
import { useMemo, useState } from 'react';

import { useAccess } from 'core/hooks/useAccess';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';

import FilterListIcon from '@mui/icons-material/FilterList';
import PersonIcon from '@mui/icons-material/Person';
import {
  Alert,
  Box,
  CircularProgress,
  MenuItem,
  TextField,
  InputAdornment,
  Menu,
  Slider,
  Typography,
} from '@mui/material';
import { useSnackbar } from 'notistack';

import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import {
  buildConsolidatedAnalyticsParticipantGroups,
  buildConsolidatedAnalyticsRecorteSnapshot,
  buildConsolidatedChartQuestions,
  buildConsolidatedParticipantGroupingForPdf,
  ConsolidatedAnalyticsFilters,
  ConsolidatedAnalyticsGroupingMode,
  getConsolidatedDemographicQuestions,
  getConsolidatedMeasurableGroups,
  getConsolidatedStructuralGroupingOptions,
  shouldProtectConsolidatedAnalyticsGroup,
} from '@v2/models/enterprise/company-group/consolidated-view-analytics.helpers';
import { CONSOLIDATED_PARTICIPANTS_PRIVACY_MIN_SIZE } from '@v2/models/enterprise/company-group/consolidated-view-participants.helpers';
import { FormParticipantsFilterSummary } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormParticipantsTable/components/FormParticipantsFilterSummary';
import { FormQuestionPieChart } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/components/FormQuestionPieChart/FormQuestionPieChart';
import { FormChartTypeSelector } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/components/FormChartTypeSelector/FormChartTypeSelector';
import { ExecutiveIndicatorsDistributionSection } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/components/ExecutiveIndicatorsDistribution/ExecutiveIndicatorsDistribution';
import { buildIndicatorsPdfDataset } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/helpers/buildIndicatorsPdfDataset';
import {
  DEFAULT_FORM_CHART_TYPE,
  type FormChartType,
} from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/helpers/form-chart-type.types';
import { IndicatorsQualityLegend } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/components/IndicatorsQualityLegend/IndicatorsQualityLegend';
import { SectionHeader } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/components/SectionHeader/SectionHeader';
import { useFetchConsolidatedViewQuestionsAnswers } from '@v2/services/enterprise/company-group/consolidated-view/hooks/useFetchConsolidatedViewQuestionsAnswers';
import { normalizeConsolidatedIndicatorsNarrativeScope } from '@v2/services/enterprise/company-group/consolidated-view/service/consolidated-view-narrative.scope';
import { SPdfLoadingModal } from '@v2/components/organisms/SPdfLoadingModal/SPdfLoadingModal';
import { useFetchConsolidatedViewSummary } from '@v2/services/enterprise/company-group/consolidated-view/hooks/useFetchConsolidatedViewSummary';

import { exportConsolidatedChartsPdfInBrowser } from '../../helpers/exportConsolidatedChartsPdfInBrowser';
import { exportConsolidatedIndicatorsPdfInBrowser } from '../../helpers/exportConsolidatedIndicatorsPdfInBrowser';
import { FormConsolidatedNarrativeSection } from '../FormConsolidatedNarrativeSection/FormConsolidatedNarrativeSection';

type Props = {
  companyGroupId: number;
  applicationIds: string[];
  mode: 'charts' | 'indicators';
};

type GroupingSelectOption = {
  id: ConsolidatedAnalyticsGroupingMode;
  label: string;
};

export function FormConsolidatedAnalyticsSection({
  companyGroupId,
  applicationIds,
  mode,
}: Props) {
  const { companyId } = useGetCompanyId();
  const [groupMenuAnchor, setGroupMenuAnchor] = useState<HTMLElement | null>(
    null,
  );
  const [chartZoom, setChartZoom] = useState(0);
  const [questionSearch, setQuestionSearch] = useState('');
  const { isMaster } = useAccess();
  const typeLabels = useHierarchyTypeLabels();
  const { enqueueSnackbar } = useSnackbar();
  const [groupingMode, setGroupingMode] =
    useState<ConsolidatedAnalyticsGroupingMode>('overview');
  const [showOnlyGroupIndicators, setShowOnlyGroupIndicators] = useState(false);
  const [isExportingChartsPdf, setIsExportingChartsPdf] = useState(false);
  const [isExportingIndicatorsPdf, setIsExportingIndicatorsPdf] =
    useState(false);
  const [pdfLoadingMessage, setPdfLoadingMessage] = useState('');
  const [chartsChartType, setChartsChartType] = useState<FormChartType>(
    DEFAULT_FORM_CHART_TYPE,
  );
  const [executiveDistributionChartType, setExecutiveDistributionChartType] =
    useState<FormChartType>(DEFAULT_FORM_CHART_TYPE);
  const { questionsAnswersData, isLoading, isError } =
    useFetchConsolidatedViewQuestionsAnswers(
      { companyGroupId, applicationIds },
      { enabled: companyGroupId > 0 && applicationIds.length >= 2 },
    );
  const { summary } = useFetchConsolidatedViewSummary(
    { companyGroupId, applicationIds },
    { enabled: companyGroupId > 0 && applicationIds.length >= 2 },
  );

  const { form: formModel } = useFetchReadFormModel(
    { companyId: companyId ?? '', formId: summary?.formId ?? '' },
    { enabled: Boolean(companyId && summary?.formId) },
  );
  const hierarchy = useMemo(
    () =>
      summary
        ? buildCopsoqLongDimensionView(
            summary.formId,
            questionsAnswersData?.formQuestionsAnswers,
            formModel && questionsAnswersData
              ? remapConsolidatedHierarchy(
                  resolveFormIndicatorHierarchy(
                    summary.formId,
                    formModel.indicatorHierarchy,
                  ),
                  formModel.questionGroups,
                  questionsAnswersData.formQuestionsAnswers.results,
                )
              : undefined,
          )
        : null,
    [summary, questionsAnswersData, formModel],
  );

  const filters = useMemo<ConsolidatedAnalyticsFilters>(
    () => ({ groupingMode }),
    [groupingMode],
  );

  const formQuestionsAnswers = questionsAnswersData?.formQuestionsAnswers;

  const demographicQuestions = useMemo(
    () =>
      formQuestionsAnswers
        ? getConsolidatedDemographicQuestions(formQuestionsAnswers)
        : [],
    [formQuestionsAnswers],
  );

  const groupingOptions = useMemo<GroupingSelectOption[]>(() => {
    const structural = getConsolidatedStructuralGroupingOptions(typeLabels).map(
      (option) => ({
        id: option.id as ConsolidatedAnalyticsGroupingMode,
        label: option.label,
      }),
    );
    const demographic = demographicQuestions.map((question) => ({
      id: `question:${question.id}` as ConsolidatedAnalyticsGroupingMode,
      label: question.textWithoutHtml,
    }));

    return [...structural, ...demographic];
  }, [demographicQuestions, typeLabels]);

  const participantGroups = useMemo(() => {
    if (!formQuestionsAnswers) return [];

    return buildConsolidatedAnalyticsParticipantGroups({
      formQuestionsAnswers,
      groupingMode,
    });
  }, [formQuestionsAnswers, groupingMode]);

  const protectedGroupIds = useMemo(
    () =>
      participantGroups
        .filter((group) =>
          shouldProtectConsolidatedAnalyticsGroup(group.participantIds.size),
        )
        .map((group) => group.id),
    [participantGroups],
  );

  const identifierQuestions = useMemo(() => {
    if (!formQuestionsAnswers || mode !== 'charts') return [];
    const [identifierGroup] = formQuestionsAnswers.results;
    if (!identifierGroup) return [];
    return buildConsolidatedChartQuestions([identifierGroup]).filter(
      (question) => matchesChartSearch(question.details.text, questionSearch),
    );
  }, [formQuestionsAnswers, mode, questionSearch]);

  const generalGroups = useMemo(
    () =>
      formQuestionsAnswers
        ? getConsolidatedMeasurableGroups(formQuestionsAnswers)
        : [],
    [formQuestionsAnswers],
  );

  const generalQuestionsByGroup = useMemo(() => {
    return participantGroups.map((group) => ({
      groupId: group.id,
      groupName: group.name,
      participantCount: group.participantIds.size,
      isProtected: shouldProtectConsolidatedAnalyticsGroup(
        group.participantIds.size,
      ),
      questions: buildConsolidatedChartQuestions(
        hierarchy?.scaleResults?.filter((item) => !item.identifier) ??
          generalGroups,
        group.participantIds,
      ).filter(
        (question) =>
          mode !== 'charts' ||
          matchesChartSearch(question.details.text, questionSearch),
      ),
    }));
  }, [generalGroups, participantGroups, hierarchy, mode, questionSearch]);

  const filterSummary = useMemo(
    () => ({
      totalParticipants: questionsAnswersData?.totals.totalParticipants ?? 0,
      respondedCount: questionsAnswersData?.totals.totalResponded ?? 0,
      notRespondedCount: questionsAnswersData?.totals.totalNotResponded ?? 0,
      responseRatePercent: questionsAnswersData?.totals.completionPercent ?? 0,
    }),
    [questionsAnswersData?.totals],
  );

  const selectedGroupingLabel =
    groupingOptions.find((option) => option.id === groupingMode)?.label ??
    'Visão geral';

  const indicatorsNarrativeScope = useMemo(
    () =>
      normalizeConsolidatedIndicatorsNarrativeScope({
        groupingMode,
        groupingLabel: selectedGroupingLabel,
        showOnlyGroupIndicators,
      }),
    [groupingMode, selectedGroupingLabel, showOnlyGroupIndicators],
  );

  const recorteSnapshot = useMemo(
    () =>
      questionsAnswersData
        ? buildConsolidatedAnalyticsRecorteSnapshot({
            mode,
            filters,
            participantGroups,
            protectedGroupIds,
            totals: questionsAnswersData.totals,
          })
        : null,
    [filters, mode, participantGroups, protectedGroupIds, questionsAnswersData],
  );

  const participantGroupingOverride = useMemo(
    () =>
      formQuestionsAnswers
        ? buildConsolidatedParticipantGroupingForPdf({
            formQuestionsAnswers,
            groupingMode,
            groupingLabel: selectedGroupingLabel,
          })
        : null,
    [formQuestionsAnswers, groupingMode, selectedGroupingLabel],
  );

  const indicatorsDatasetForView = useMemo(() => {
    if (
      mode !== 'indicators' ||
      !formQuestionsAnswers ||
      !participantGroupingOverride
    ) {
      return null;
    }

    return buildIndicatorsPdfDataset({
      formQuestionsAnswers,
      selectedGroupingQuestionId: null,
      showOnlyGroupIndicators,
      executiveDistributionChartType,
      narrativeDiagnosticMarkdown: null,
      isShareableLink: false,
      participantGroupingOverride,
    });
  }, [
    executiveDistributionChartType,
    formQuestionsAnswers,
    mode,
    participantGroupingOverride,
    showOnlyGroupIndicators,
  ]);

  if (isLoading) {
    return (
      <Box py={8} display="flex" justifyContent="center">
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (isError || !questionsAnswersData || !formQuestionsAnswers) {
    return (
      <Alert severity="error">
        Não foi possível carregar os dados analíticos consolidados.
      </Alert>
    );
  }

  const hasGeneralData = generalQuestionsByGroup.some(
    (group) => group.questions.length > 0,
  );

  const groupingControl = (
    <>
      <SActionButton
        appearance="command"
        startIcon={<FilterListIcon />}
        endIcon={<KeyboardArrowDownRounded />}
        aria-label={`Agrupar visualização: ${selectedGroupingLabel}`}
        aria-haspopup="menu"
        aria-expanded={Boolean(groupMenuAnchor)}
        onClick={(event) => setGroupMenuAnchor(event.currentTarget)}
      >
        {selectedGroupingLabel}
      </SActionButton>
      <Menu
        anchorEl={groupMenuAnchor}
        open={Boolean(groupMenuAnchor)}
        onClose={() => setGroupMenuAnchor(null)}
      >
        {groupingOptions.map((option) => (
          <MenuItem
            key={option.id}
            selected={groupingMode === option.id}
            onClick={() => {
              setGroupingMode(option.id);
              setGroupMenuAnchor(null);
            }}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={2}
      sx={{ color: 'text.primary' }}
    >
      {mode === 'charts' && (
        <SToolbarBar
          search={
            <TextField
              size="small"
              placeholder="Pesquisar perguntas…"
              value={questionSearch}
              onChange={(event) => setQuestionSearch(event.target.value)}
              sx={toolbarSearchFieldSx}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          }
        >
          {groupingControl}
          <Box
            role="separator"
            aria-orientation="vertical"
            sx={{
              height: 24,
              borderLeft: 1,
              borderColor: 'text.secondary',
              mx: 3,
            }}
          />
          <FormChartTypeSelector
            unfilled
            value={chartsChartType}
            onChange={setChartsChartType}
          />
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              width: 160,
              maxWidth: '100%',
            }}
          >
            <ZoomInOutlined sx={{ color: 'text.secondary' }} />
            <Slider
              aria-label="Zoom dos gráficos"
              value={chartZoom}
              onChange={(_, value) => setChartZoom(value as number)}
              min={0}
              max={100}
              size="small"
              valueLabelDisplay="auto"
              valueLabelFormat={(value) => `${value}%`}
            />
          </Box>
          <Box
            role="separator"
            aria-orientation="vertical"
            sx={{
              height: 24,
              borderLeft: 1,
              borderColor: 'text.secondary',
              mx: 3,
            }}
          />
          <SActionButton
            appearance="command"
            disabled={!formQuestionsAnswers || isExportingChartsPdf}
            startIcon={
              isExportingChartsPdf ? (
                <CircularProgress color="inherit" size={16} />
              ) : (
                <SPdfExportIcon />
              )
            }
            onClick={async () => {
              if (!formQuestionsAnswers || !summary) {
                enqueueSnackbar('Dados do formulário ainda não carregados.', {
                  variant: 'warning',
                });
                return;
              }
              setIsExportingChartsPdf(true);
              try {
                await exportConsolidatedChartsPdfInBrowser({
                  formName: summary.formName,
                  businessGroupName: questionsAnswersData.businessGroupName,
                  formQuestionsAnswers,
                  groupingMode,
                  groupingLabel: selectedGroupingLabel,
                  chartType: chartsChartType,
                  questionSearch,
                });
              } catch (error) {
                enqueueSnackbar(
                  error instanceof Error
                    ? error.message
                    : 'Não foi possível gerar o PDF dos gráficos.',
                  { variant: 'error' },
                );
              } finally {
                setIsExportingChartsPdf(false);
              }
            }}
          >
            Recorte (PDF)
          </SActionButton>
        </SToolbarBar>
      )}

      {mode === 'indicators' && (
        <SToolbarBar>
          {groupingControl}
          <Box
            role="separator"
            aria-orientation="vertical"
            sx={{
              height: 24,
              borderLeft: 1,
              borderColor: 'text.secondary',
              mx: 3,
            }}
          />
          <SActionButton
            appearance="command"
            startIcon={<LayersOutlined />}
            aria-pressed={showOnlyGroupIndicators}
            onClick={() => setShowOnlyGroupIndicators((current) => !current)}
            sx={{
              '&&&&': {
                color: (theme) =>
                  showOnlyGroupIndicators
                    ? formToolbarSelectionColor(theme)
                    : theme.palette.text.primary,
                background: 'transparent',
                border: 0,
                boxShadow: 'none',
              },
            }}
          >
            Apenas indicadores de grupo
          </SActionButton>
          <FormChartTypeSelector
            unfilled
            value={executiveDistributionChartType}
            onChange={setExecutiveDistributionChartType}
          />
          <Box
            role="separator"
            aria-orientation="vertical"
            sx={{
              height: 24,
              borderLeft: 1,
              borderColor: 'text.secondary',
              mx: 3,
            }}
          />
          <SActionButton
            appearance="command"
            startIcon={
              isExportingIndicatorsPdf ? (
                <CircularProgress color="inherit" size={16} />
              ) : (
                <SPdfExportIcon />
              )
            }
            disabled={
              isExportingIndicatorsPdf || !formQuestionsAnswers || !summary
            }
            onClick={async () => {
              if (!formQuestionsAnswers || !summary) {
                enqueueSnackbar('Dados do formulário ainda não carregados.', {
                  variant: 'warning',
                });
                return;
              }
              setIsExportingIndicatorsPdf(true);
              setPdfLoadingMessage('Iniciando geração do PDF...');
              try {
                await exportConsolidatedIndicatorsPdfInBrowser(
                  {
                    companyGroupId,
                    applicationIds,
                    formName: summary.formName,
                    businessGroupName: questionsAnswersData.businessGroupName,
                    formQuestionsAnswers,
                    groupingMode,
                    groupingLabel: selectedGroupingLabel,
                    narrativeScope: indicatorsNarrativeScope,
                    showOnlyGroupIndicators,
                    executiveDistributionChartType,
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
                    : 'Não foi possível gerar o PDF dos indicadores.',
                  { variant: 'error' },
                );
              } finally {
                setIsExportingIndicatorsPdf(false);
                setPdfLoadingMessage('');
              }
            }}
          >
            Recorte (PDF)
          </SActionButton>
        </SToolbarBar>
      )}

      <FormParticipantsFilterSummary summary={filterSummary} unframed />
      <Alert severity="info" variant="outlined">
        Visão analítica read-only. Grupos com menos de{' '}
        {CONSOLIDATED_PARTICIPANTS_PRIVACY_MIN_SIZE} participantes exibem
        &quot;Dados Protegidos&quot; para preservar o sigilo.
      </Alert>

      {mode === 'indicators' && indicatorsDatasetForView ? (
        <ExecutiveIndicatorsDistributionSection
          distribution={indicatorsDatasetForView.executiveDistribution}
          chartType={executiveDistributionChartType}
          onChartTypeChange={setExecutiveDistributionChartType}
        />
      ) : null}

      {mode === 'indicators' && (
        <FormConsolidatedNarrativeSection
          companyGroupId={companyGroupId}
          applicationIds={applicationIds}
          scope={indicatorsNarrativeScope}
          isMaster={isMaster}
        />
      )}

      {mode === 'indicators' && <IndicatorsQualityLegend />}

      {mode === 'charts' && identifierQuestions.length > 0 && (
        <Box>
          <SectionHeader
            icon={<PersonIcon sx={{ fontSize: 30 }} />}
            title="Informações de Identificação"
          />
          <Box sx={{ p: 0 }}>
            <SFlex
              gap={4}
              display="grid"
              gridTemplateColumns="repeat(auto-fit, minmax(min(100%, 400px), 1fr))"
            >
              {identifierQuestions.map((question) => (
                <Box key={question.id} p={4}>
                  <FormQuestionPieChart
                    question={question}
                    colorScheme="identifier"
                    chartType={chartsChartType}
                    chartZoom={chartZoom}
                    isShareableLink={false}
                  />
                </Box>
              ))}
            </SFlex>
          </Box>
        </Box>
      )}

      {hasGeneralData ? (
        generalQuestionsByGroup.map((participantGroup) => {
          if (participantGroup.isProtected) {
            return (
              <Box
                key={participantGroup.groupId}
                sx={{ p: 3, mb: 2, color: 'text.primary' }}
              >
                <SText fontWeight={600} mb={1}>
                  {participantGroup.groupName}
                </SText>
                <Typography color="text.secondary">
                  🔒 Dados Protegidos — menos de{' '}
                  {CONSOLIDATED_PARTICIPANTS_PRIVACY_MIN_SIZE} participantes no
                  agrupamento.
                </Typography>
              </Box>
            );
          }

          return (
            <Box key={participantGroup.groupId} sx={{ minWidth: 0 }}>
              {groupingMode !== 'overview' && (
                <Typography fontWeight={700} color="text.primary" mb={2}>
                  {participantGroup.groupName} (
                  {participantGroup.participantCount} participantes)
                </Typography>
              )}
              <ConsolidatedChartGroups
                questions={participantGroup.questions}
                hierarchy={hierarchy}
                chartType={chartsChartType}
                chartZoom={mode === 'charts' ? chartZoom : 0}
                participantCount={participantGroup.participantCount}
                indicators={mode === 'indicators'}
                showOnlyGroupIndicators={showOnlyGroupIndicators}
              />
            </Box>
          );
        })
      ) : (
        <Alert severity="warning">
          Nenhuma pergunta mensurável com opções encontrada para a busca e o
          agrupamento selecionados.
        </Alert>
      )}

      <Box
        aria-hidden
        sx={{ display: 'none' }}
        data-consolidated-analytics-recorte={
          recorteSnapshot ? JSON.stringify(recorteSnapshot) : undefined
        }
      />

      <Typography variant="caption" color="text.secondary">
        Sem e-mail, reforço, banner, edição, análise operacional de riscos ou
        envio para inventário/PGR.
      </Typography>

      <SPdfLoadingModal
        open={isExportingIndicatorsPdf}
        message={pdfLoadingMessage}
      />
    </Box>
  );
}
