import { ActionDisplayExceptionControl } from 'components/atoms/ActionDisplayExceptionControl';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import { OrgCommandGroup } from 'components/organisms/main/Tree/OrgTree/components/OrgCommandGroup';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useRouter } from 'next/router';
import { FormApplicationPagesNavigation } from '../../../FormApplicationPagesNavigation';
import {
  FORM_RESULT_PAGES,
  getFormResultPages,
  resolveFormResultPage,
} from '../../../form-result-pages';
import { FormSimulation } from '../FormSimulation/FormSimulation';
import { resultPrivacyDecision } from '@v2/models/form/helpers/result-privacy-policy';
import { PsychosocialCampaignReports } from '../PsychosocialCampaignReports/PsychosocialCampaignReports';
import { CampaignReports } from '../CampaignReports/CampaignReports';
import { CombinedIdentificationFilters } from './components/CombinedIdentificationFilters';
import { intersectIdentificationFilters } from './helpers/intersectIdentificationFilters';
import { SectionIndicatorsRadar } from './components/SectionIndicatorsRadar/SectionIndicatorsRadar';
import {
  filterIndicatorAnswers,
  indicatorAnswerPrivacyMessage,
  questionPrivacyMessage,
  PARTIAL_RESULTS_MINIMUM,
} from './helpers/filterIndicatorAnswers';
import type { ComponentProps, ReactNode } from 'react';
import BarChartIcon from '@mui/icons-material/BarChart';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { formAccordionNavigationSx } from '../form-accordion-navigation.styles';
import RadarIcon from '@mui/icons-material/Radar';
import ClearIcon from '@mui/icons-material/Clear';
import CompareArrowsOutlinedIcon from '@mui/icons-material/CompareArrowsOutlined';
import InsertChartIcon from '@mui/icons-material/InsertChart';
import PieChartIcon from '@mui/icons-material/PieChart';
import {
  type AccordionProps,
  Box,
  Button,
  CircularProgress,
  Checkbox,
  FormControlLabel,
  LinearProgress,
  Slider,
  SvgIcon,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSnackbar } from 'notistack';

import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SPaper } from '@v2/components/atoms/SPaper/SPaper';
import { SSkeleton } from '@v2/components/atoms/SSkeleton/SDivider';
import { SText } from '@v2/components/atoms/SText/SText';
import { SSearchSelect } from '@v2/components/forms/fields/SSearchSelect/SSearchSelect';
import { SSearchSelectMultiple } from '@v2/components/forms/fields/SSearchSelect/SSearchSelectMultiple';
import { FormQuestionTypeEnum } from '@v2/models/form/enums/form-question-type.enum';
import { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';
import { FormQuestionGroupWithAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-question-group-with-answers-browse.model';
import { FormQuestionWithAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-question-with-answers-browse.model';
import { FormQuestionsAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-questions-answers-browse.model';
import { HtmlContentRenderer } from '../../../../../public/answer/components/HtmlContentRenderer/FormAnswerFieldControlled';
import { FormQuestionPieChart } from './components/FormQuestionPieChart/FormQuestionPieChart';
import { FormChartTypeSelector } from './components/FormChartTypeSelector/FormChartTypeSelector';
import { ExecutiveIndicatorsDistributionSection } from './components/ExecutiveIndicatorsDistribution/ExecutiveIndicatorsDistribution';
import { ScaleIndicatorsRadar } from './components/ScaleIndicatorsRadar/ScaleIndicatorsRadar';
import { IndicatorsQualityLegend } from './components/IndicatorsQualityLegend/IndicatorsQualityLegend';
import { IndicatorPercentScale } from './components/IndicatorPercentScale/IndicatorPercentScale';
import { FormTextAnswers } from './components/FormTextAnswers/FormTextAnswers';
import { SectionHeader } from './components/SectionHeader/SectionHeader';
import { SAccordion } from '@v2/components/organisms/SAccordion/SAccordion';
import { SAccordionBody } from '@v2/components/organisms/SAccordion/components/SAccordionBody/SAccordionBody';
import { FormRisksAnalysis } from './components/FormRisksAnalysis/FormRisksAnalysis';
import { FormParticipantsTable } from '../FormParticipantsTable/FormParticipantsTable';
import { FormHierarchyGroupManager } from './components/FormHierarchyGroupManager/FormHierarchyGroupManager';

import { SDivider } from '@v2/components/atoms/SDivider/SDivider';
import { STabs } from '@v2/components/organisms/STabs/STabs';
import { FormTypeEnum } from '@v2/models/form/enums/form-type.enum';
import { FormApplicationStatusEnum } from '@v2/models/form/enums/form-status.enum';
import { useFetchBrowseHierarchyGroups } from '@v2/services/forms/hierarchy-group/browse-hierarchy-groups/hooks/useFetchBrowseHierarchyGroups';
import { useFetchBrowseFormQuestionsAnswersRisks } from '@v2/services/forms/form-questions-answers/browse-form-questions-answers-risks/hooks/useFetchBrowseFormQuestionsAnswersRisks';
import { useFetchBrowseAllFormParticipantsForGrouping } from '@v2/services/forms/form-participants/browse-form-participants/hooks/useFetchBrowseAllFormParticipantsForGrouping';
import { useFetchBrowseFormParticipants } from '@v2/services/forms/form-participants/browse-form-participants/hooks/useFetchBrowseFormParticipants';
import {
  buildParticipantGroupsForIndicators,
  type ParticipantGroupForIndicators,
} from './helpers/buildParticipantGroupsForIndicators';
import {
  buildOrganizationalGroups,
  ORGANIZATIONAL_GROUPING_ID,
  ORGANIZATIONAL_GROUPING_LABEL,
  organizationalPath,
  organizationalPathIds,
} from './helpers/organizationalGrouping';
import { OrganizationalGroupingDialog } from './components/OrganizationalGroupingDialog';
import { resolveParticipantStructuresForGrouping } from './helpers/resolveParticipantStructuresForGrouping';
import { buildParticipantGroupingEnrichmentContext } from './helpers/buildParticipantGroupingEnrichmentContext';
import { exportFormChartsPdfInBrowser } from './helpers/exportFormChartsPdfInBrowser';
import { exportFormIndicatorsPdfInBrowser } from './helpers/exportFormIndicatorsPdfInBrowser';
import { exportFormRadarPdfInBrowser } from './helpers/exportFormRadarPdfInBrowser';
import { exportFormRiskAnalysisPdfInBrowser } from './helpers/exportFormRiskAnalysisPdfInBrowser';
import { exportFrpsExplainabilityTechnicalReportPdfInBrowser } from './helpers/exportFrpsExplainabilityTechnicalReportPdfInBrowser';
import { buildIndicatorsPresentation } from './helpers/buildIndicatorsPdfDataset';
import {
  buildCopsoqLongDimensionView,
  type IndicatorLevels,
} from './helpers/buildCopsoqLongDimensionView';
import {
  DEFAULT_FORM_CHART_TYPE,
  type FormChartType,
} from './helpers/form-chart-type.types';
import { classifyIndicatorPercentage, getIndicatorColorFromScore } from './helpers/form-indicator-quality.util';
import { calculateFormIndicatorFromQuestions } from './helpers/calculate-form-indicator.util';
import { SPdfLoadingModal } from '@v2/components/organisms/SPdfLoadingModal/SPdfLoadingModal';
import { IndicatorsNarrativeDiagnosticSection } from './components/IndicatorsNarrativeDiagnosticSection/IndicatorsNarrativeDiagnosticSection';
import { useAccess } from 'core/hooks/useAccess';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';

// Types for the restructured data
const graphHierarchyAccordionProps = {
  sx: {
    '& > .MuiAccordionSummary-root': { gap: 4 },
    '& > .MuiAccordionSummary-root .MuiAccordionSummary-content': { gap: 4, minWidth: 0 },
    '& > .MuiAccordionSummary-root .MuiAccordionSummary-content > div:first-of-type': { flexShrink: 0 },
    '& > .MuiAccordionSummary-root .MuiTypography-h5': { fontSize: 20, fontWeight: 600 },
    '& > .MuiAccordionSummary-root p': { fontSize: 18, lineHeight: 1.55 },
    ...formAccordionNavigationSx,
    border: 0,
    boxShadow: 'none',
    backgroundColor: 'transparent',
    '&::before': { display: 'none' },
  },
};

const indicatorSectionAccordionProps: Partial<AccordionProps> = {
  sx: {
    ...graphHierarchyAccordionProps.sx,
    px: 0,
    '&&&&&& > .MuiAccordionSummary-root': { borderBottom: '0 !important' },
    '& > .MuiCollapse-root > .MuiCollapse-wrapper > .MuiCollapse-wrapperInner > .MuiAccordionDetails-root > .MuiDivider-root:first-child': { display: 'none' },
    '&& .MuiAccordionSummary-root': { px: 0, gap: 4 },
    '& > .MuiAccordionSummary-root .MuiAccordionSummary-content': { gap: 4 },
    '& > .MuiAccordionSummary-root .MuiAccordionSummary-content > div:first-of-type': { width: 36, height: 36, flexShrink: 0, mr: 0, display: 'flex', alignItems: 'center' },
    '& > .MuiAccordionSummary-root .MuiTypography-h5': { fontSize: 22, fontWeight: 600 },
    '&&&&&& > .MuiAccordionSummary-root.Mui-expanded': { borderTop: '2px solid', borderTopColor: 'text.secondary', borderRadius: 0 },
    '&& .MuiAccordionSummary-root:not(.Mui-expanded)': {
      px: 0,
      border: 0,
      borderRadius: 0,
      backgroundColor: 'transparent',
    },
  },
};

const IndicatorDetailsSection = ({
  enabled,
  charts = false,
  displayControl,
  children,
}: {
  enabled: boolean;
  charts?: boolean;
  displayControl?: ReactNode;
  children: ReactNode;
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [headerHeight, setHeaderHeight] = useState(44);
  useEffect(() => {
    if (!enabled) return;
    const summary = sectionRef.current?.querySelector('.MuiAccordionSummary-root');
    if (!summary) return;
    const observer = new ResizeObserver(() => setHeaderHeight(summary.getBoundingClientRect().height));
    observer.observe(summary);
    return () => observer.disconnect();
  }, [enabled]);
  return enabled ? (
    <SAccordion
      defaultExpanded
      accordionProps={enabled ? {
        ref: sectionRef,
        ...(charts ? { TransitionProps: { timeout: 0 } } : {}),
        sx: {
          '--responses-header-height': `${headerHeight}px`,
          '& > .MuiCollapse-root, & > .MuiCollapse-root > .MuiCollapse-wrapper, & > .MuiCollapse-root > .MuiCollapse-wrapper > .MuiCollapse-wrapperInner': { overflow: 'visible' },
          ...indicatorSectionAccordionProps.sx,
          '& > .MuiCollapse-root > .MuiCollapse-wrapper > .MuiCollapse-wrapperInner > .MuiAccordionDetails-root > .MuiDivider-root': { display: 'none' },
          '&&&&&&': { overflow: 'visible' },
          '&&&&&& > .MuiCollapse-root .MuiAccordionDetails-root': { borderTop: 0 },
          '&&&&&& > .MuiCollapse-root > .MuiCollapse-wrapper > .MuiCollapse-wrapperInner > .MuiAccordionDetails-root > hr': { display: 'none' },
          '&&&&&& > .MuiAccordionSummary-root': {
            position: 'sticky',
            borderBottom: '0 !important',
            borderBottomColor: 'transparent',
            '&::after': { display: 'none' },
            '& .MuiAccordionSummary-content': { borderBottom: '0 !important' },
            top: 0,
            zIndex: 10,
            backgroundColor: 'background.default',
            borderRadius: 0,
          },
        },
      } : indicatorSectionAccordionProps}
      expandIcon={<ChevronRightIcon fontSize="small" />}
      color="text.primary"
      icon={charts ? <BarChartIcon sx={{ fontSize: 30 }} /> : <ListAltOutlinedIcon sx={{ fontSize: 30 }} />}
      endComponent={displayControl}
      title={charts ? 'Apresentação das respostas' : 'Detalhamento dos indicadores'}
    >
      <>
        <SFlex direction="column" gap={16} sx={{ pt: 8, ...(charts ? { pl: { xs: 4, sm: 8 } } : {}) }}>
          {children}
        </SFlex>
      </>
    </SAccordion>
  ) : (
    <>{children}</>
  );
};

interface QuestionWithParticipantGroups {
  id: string;
  groupId: string;
  groupName: string;
  details: {
    id: string;
    text: string;
    type: FormQuestionTypeEnum;
  };
  options: {
    id: string;
    text: string;
    value?: number;
    order: number;
  }[];
  participantGroupData: ParticipantGroupData[];
}

interface ParticipantGroupData {
  groupId: string;
  groupName: string;
  participantCount: number;
  question: any; // This will be the filtered question with answers
}

interface FormGroupWithQuestions {
  groupName: string;
  questions: QuestionWithParticipantGroups[];
}

// Group-Level Dashboard Indicator Component
interface GroupDashboardIndicatorProps {
  groupData: FormGroupWithQuestions;
  selectedGroupingQuestion?: string | null;
}

const PdfExportIcon = () => (
  <SvgIcon viewBox="0 0 32 32" sx={{ color: '#F44336', fontSize: 28 }}>
                      <path d="M8.3 25.7C12 20.8 17.2 10.1 16.4 5.2c-.5-3-3.2-2.7-3.2.5 0 5.7 4.8 14.1 10.7 16.3 5.3 2 6.6-1.1 2.8-2.1-5.6-1.5-16.6 1-21.3 4.5-3.7 2.7-.4 5.1 2.9 1.3Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </SvgIcon>
);

const CompactGroupIndicator = ({ score, percentage, label, unavailable, protectedData = false, detailed = false }: {
  score: number; percentage: number; questionCount: number; label?: string;
  unavailable?: string; protectedData?: boolean; detailed?: boolean;
}) => (
  <Box sx={{ display: 'flex', flexDirection: detailed ? 'column' : 'row', alignItems: 'center', gap: 3, flex: 1, minWidth: 100, color: 'text.primary', width: '100%', ...(detailed ? { maxWidth: 'var(--indicator-detail-width, 400px)', mx: 'auto', py: 8 } : {}) }}>
    {label && <Typography color="text.primary" sx={{ fontSize: 'var(--indicator-value-font-size, 14px)', fontWeight: 600 }}>{label}</Typography>}
    {unavailable ? (protectedData && !detailed ? (
      <Tooltip title={unavailable} arrow describeChild>
        <Box tabIndex={0} sx={{ flex: 1, minWidth: 100, height: 'var(--indicator-bar-height, 20px)', borderRadius: 20, backgroundColor: 'action.disabledBackground', color: 'text.primary', display: 'flex', alignItems: 'center', justifyContent: 'center', px: 3, cursor: 'help', fontSize: 'var(--indicator-value-font-size, 14px)', fontWeight: 600, whiteSpace: 'nowrap' }}>
          Dado protegido
        </Box>
      </Tooltip>
    ) : <Typography color="text.secondary">{unavailable}</Typography>) : <>
      <Box sx={{ flex: detailed ? undefined : 1, width: '100%', minWidth: 80, '& .MuiTypography-root': { fontSize: 'var(--indicator-axis-font-size, 14px)' } }}>
        <LinearProgress variant="determinate" value={percentage} sx={{ height: 'var(--indicator-bar-height, 20px)', borderRadius: 20, backgroundColor: 'action.disabledBackground', '& .MuiLinearProgress-bar': { backgroundColor: getIndicatorColorFromScore(score), borderRadius: 20 } }} />
        {detailed && <IndicatorPercentScale />}
      </Box>
      <Typography sx={{ fontSize: 'var(--indicator-value-font-size, 14px)', fontWeight: 700, whiteSpace: 'nowrap', color: getIndicatorColorFromScore(score) }}>
        {percentage}% · {classifyIndicatorPercentage(percentage).name}
      </Typography>
    </>}
  </Box>
);

const QuestionIndicatorAccordion = ({ enabled, questionData, chartZoom, isShareableLink, ...props }: ComponentProps<typeof SAccordion> & {
  enabled: boolean; questionData: QuestionWithParticipantGroups; chartZoom: number; isShareableLink: boolean;
}) => {
  if (!enabled) return <SAccordion {...props} />;
  const hasComparison = questionData.participantGroupData.length > 1;
  return <Box component={hasComparison ? "details" : "div"} open={hasComparison ? true : undefined} sx={{ mb: 6, color: 'text.primary', '--indicator-detail-width': `${400 + 400 * chartZoom / 100}px`, '--indicator-axis-font-size': `${14 + 6 * chartZoom / 100}px`, '--indicator-bar-height': `${20 + 20 * chartZoom / 100}px`, '--indicator-value-font-size': `${14 + 6 * chartZoom / 100}px`, '& > .question-indicator-heading': { listStyle: 'none', cursor: hasComparison ? 'pointer' : 'default', display: 'flex', alignItems: 'center', gap: 4, py: 6, px: 8 }, '& > summary::-webkit-details-marker': { display: 'none' }, '&[open] > summary .indicator-chevron': { transform: 'rotate(90deg)' }, '&[open] > summary .collapsed-indicator': { display: questionData.participantGroupData.length > 1 ? 'none' : 'flex' } }}>
    <Box component={hasComparison ? "summary" : "div"} className="question-indicator-heading">
      {hasComparison && <ChevronRightIcon className="indicator-chevron" sx={{ fontSize: 20, flexShrink: 0 }} />}
      <HelpOutlineIcon sx={{ fontSize: 26, flexShrink: 0, ml: hasComparison ? 0 : "28px" }} />
      <Typography color="text.primary" sx={{ fontSize: 18, flex: '0 0 64%', minWidth: 0, whiteSpace: 'normal', overflowWrap: 'anywhere' }}>{questionData.details.text.replace(/<[^>]*>/g, '')}</Typography>
      <Box className="collapsed-indicator" sx={{ display: 'flex', flex: 1, gap: 6 }}>
        {questionData.participantGroupData.map((data) => {
          const result = calculateFormIndicatorFromQuestions([{ answers: data.question.indicatorAnswers ?? data.question.answers, options: questionData.options }]);
          const protectedMessage = data.question.privacyMessage || (!data.question.privacyEvaluated && !isShareableLink && data.participantCount < 3 ? 'Dados protegidos' : undefined);
          return <CompactGroupIndicator key={data.groupId} score={result.score} percentage={result.percentage} questionCount={1} label={questionData.participantGroupData.length > 1 ? data.groupName : undefined} protectedData={Boolean(protectedMessage)} unavailable={protectedMessage || (!result.hasValidAnswers ? 'Sem respostas válidas' : undefined)} />;
        })}
      </Box>
    </Box>
    {questionData.participantGroupData.length > 1 && <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, var(--indicator-detail-width, 400px)), 1fr))', gap: 6, py: 4 }}>
      {questionData.participantGroupData.map((data) => {
        const result = calculateFormIndicatorFromQuestions([{ answers: data.question.indicatorAnswers ?? data.question.answers, options: questionData.options }]);
        const protectedMessage = data.question.privacyMessage || (!data.question.privacyEvaluated && !isShareableLink && data.participantCount < 3 ? 'Dados protegidos' : undefined);
        return <CompactGroupIndicator detailed key={data.groupId} score={result.score} percentage={result.percentage} questionCount={1} label={questionData.participantGroupData.length > 1 ? data.groupName : undefined} protectedData={Boolean(protectedMessage)} unavailable={protectedMessage || (!result.hasValidAnswers ? 'Sem respostas válidas' : undefined)} />;
      })}
    </Box>}
  </Box>;
};

// Component for individual participant group indicator
interface ParticipantGroupIndicatorProps {
  groupData: FormGroupWithQuestions;
  participantGroupId: string;
  participantGroupName: string;
  participantCount: number;
  isShareableLink: boolean;
  compact?: boolean;
  detailed?: boolean;
}

const ParticipantGroupIndicator = ({
  groupData,
  participantGroupId,
  participantGroupName,
  participantCount,
  isShareableLink,
  compact,
  detailed,
}: ParticipantGroupIndicatorProps) => {
  const questionsForCalculation = groupData.questions.flatMap(
    (questionData) => {
      const participantData = questionData.participantGroupData.find(
        (pg) => pg.groupId === participantGroupId,
      );

      if (!participantData) return [];

      return [
        {
          answers: participantData.question.indicatorAnswers ?? participantData.question.answers,
          options: questionData.options,
        },
      ];
    },
  );

  const {
    score: indicatorValue,
    percentage,
    hasValidAnswers,
  } = calculateFormIndicatorFromQuestions(questionsForCalculation);

  const privacyMessage = groupData.questions.flatMap(q => q.participantGroupData).find(p => p.groupId === participantGroupId)?.question?.aggregatePrivacyMessage;
  const shouldHideData = Boolean(privacyMessage) || (!isShareableLink && participantCount < 3 && groupData.questions.every(q => !q.participantGroupData.some(p => p.question.privacyEvaluated)));
  if (compact) {
    return (
      <CompactGroupIndicator
        detailed={detailed}
        protectedData={shouldHideData}
        score={indicatorValue}
        percentage={percentage}
        questionCount={questionsForCalculation.length}
        label={participantGroupName}
        unavailable={
          shouldHideData
            ? privacyMessage ?? 'Dados protegidos'
            : !hasValidAnswers
              ? 'Sem respostas válidas'
              : undefined
        }
      />
    );
  }

  return (
    <Box
      sx={{
        p: 3,
        backgroundColor: shouldHideData
          ? 'background.paper'
          : !hasValidAnswers
            ? 'background.paper'
            : 'background.paper',
        borderRadius: 2,
        border: '2px solid',
        borderColor: shouldHideData
          ? '#ffb74d'
          : !hasValidAnswers
            ? 'action.disabledBackground'
            : getIndicatorColorFromScore(indicatorValue),
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      <Typography
        variant="h6"
        textAlign="center"
        mb={2}
        fontWeight={600}
        color="primary.dark"
      >
        {participantGroupName}
      </Typography>

      <Box
        minHeight={120}
        display="flex"
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
      >
        {shouldHideData ? (
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            height="100%"
            textAlign="center"
            px={2}
          >
            <Typography color="text.primary" variant="h5" sx={{ mb: 1 }}>
              🔒
            </Typography>
            <Typography
              variant="body2"
              color="warning.dark"
              fontWeight={600}
              mb={1}
            >
              Dados Protegidos
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {privacyMessage ?? 'Para preservar a privacidade, os indicadores de setores com menos de 3 respostas não são exibidos.'}
            </Typography>
          </Box>
        ) : !hasValidAnswers ? (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            height="100%"
            color="text.secondary"
          >
            <Typography color="text.primary" variant="body2">
              Sem perguntas válidas
            </Typography>
          </Box>
        ) : (
          <Box width="100%">
            <LinearProgress
              variant="determinate"
              value={percentage}
              sx={{
                height: 14,
                borderRadius: 7,
                backgroundColor: 'action.disabledBackground',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: getIndicatorColorFromScore(indicatorValue),
                  borderRadius: 7,
                },
              }}
            />
            <IndicatorPercentScale />
            <Typography
              variant="h3"
              textAlign="center"
              mt={2}
              fontWeight={700}
              color={getIndicatorColorFromScore(indicatorValue)}
            >
              {percentage}%
            </Typography>
            <Typography
              variant="body2"
              textAlign="center"
              color="text.secondary"
              mt={0.5}
            >
              Score: {indicatorValue.toFixed(3)}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

const GroupDashboardIndicator = ({
  groupData,
  selectedGroupingQuestion,
  isShareableLink,
  hideTitle,
  compact,
  detailed,
}: GroupDashboardIndicatorProps & {
  isShareableLink: boolean;
  compact?: boolean;
  hideTitle?: boolean;
  detailed?: boolean;
}) => {
  // Check if demographic grouping is active
  const hasMultipleParticipantGroups =
    groupData.questions.length > 0 &&
    groupData.questions[0].participantGroupData.length > 1;

  // If demographic grouping is active, show separate indicators for each participant group
  if (selectedGroupingQuestion && hasMultipleParticipantGroups) {
    // Get unique participant groups from the first question (they should be the same across all questions)
    const participantGroups = groupData.questions[0].participantGroupData;

    if (compact) {
      return (
        <Box sx={detailed ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, var(--indicator-detail-width, 400px)), 1fr))', gap: 8, alignItems: 'start' } : { display: 'contents' }}>
          {participantGroups.map((group) => (
            <ParticipantGroupIndicator
              key={group.groupId}
              groupData={groupData}
              participantGroupId={group.groupId}
              participantGroupName={group.groupName}
              participantCount={group.participantCount}
              isShareableLink={isShareableLink}
              compact
              detailed={detailed}
            />
          ))}
        </Box>
      );
    }

    return (
      <SPaper
        shadow={false}
        sx={{
          mb: 6,
          p: 6,
          pb: 4,
          borderRadius: 3,
          backgroundColor: 'transparent',
          border: 0,
          borderColor: 'primary.100',
          boxShadow: 'none',
        }}
      >
        <Box
          sx={{
            mb: 4,
            pb: 3,
            borderBottom: '2px solid',
            borderColor: 'primary.100',
          }}
        >
          {!hideTitle && (
            <Typography
              variant="h5"
              textAlign="center"
              fontWeight={600}
              color="primary.main"
            >
              Indicadores do Grupo: {groupData.groupName}
            </Typography>
          )}
        </Box>

        {/* Show indicators side by side for each participant group */}
        <SFlex
          gap={4}
          display="grid"
          px={2}
          gridTemplateColumns="repeat(auto-fit, minmax(320px, 1fr))"
        >
          {participantGroups.map((participantGroup) => (
            <ParticipantGroupIndicator
              key={participantGroup.groupId}
              groupData={groupData}
              participantGroupId={participantGroup.groupId}
              participantGroupName={participantGroup.groupName}
              participantCount={participantGroup.participantCount}
              isShareableLink={isShareableLink}
            />
          ))}
        </SFlex>
      </SPaper>
    );
  }

  const questionsForCalculation = groupData.questions.flatMap((questionData) =>
    questionData.participantGroupData.map((participantData) => ({
      answers: participantData.question.indicatorAnswers ?? participantData.question.answers,
      options: questionData.options,
    })),
  );

  const {
    score: indicatorValue,
    percentage,
    hasValidAnswers,
  } = calculateFormIndicatorFromQuestions(questionsForCalculation);
  const aggregateMessage = groupData.questions.flatMap(q => q.participantGroupData).map(p => p.question.aggregatePrivacyMessage).find(Boolean);
  if (aggregateMessage) return <Box p={6}><Typography fontWeight={600} color="warning.main">Resultado protegido</Typography><Typography color="text.secondary">{aggregateMessage}</Typography></Box>;


  if (compact) {
    return (
      <CompactGroupIndicator detailed={detailed}
        score={indicatorValue}
        percentage={percentage}
        questionCount={groupData.questions.length}
        unavailable={hasValidAnswers ? undefined : 'Sem respostas válidas'}
      />
    );
  }

  return (
    <SPaper
      shadow={false}
      sx={{
        p: 3,
        mb: 4,
        borderRadius: 2,
        border: 0,
        backgroundColor: 'transparent',
        borderColor: getIndicatorColorFromScore(indicatorValue),
      }}
    >
      {!hideTitle && (
        <Typography variant="h5" textAlign="center" mb={2} color="primary.main">
          Indicador do Grupo: {groupData.groupName}
        </Typography>
      )}

      <Box
        height={140}
        maxWidth={700}
        mx="auto"
        display="flex"
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
      >
        <Box width="100%" mb={2}>
          <LinearProgress
            variant="determinate"
            value={percentage}
            sx={{
              height: 20,
              borderRadius: 10,
              backgroundColor: 'action.disabledBackground',
              '& .MuiLinearProgress-bar': {
                backgroundColor: getIndicatorColorFromScore(indicatorValue),
                borderRadius: 10,
              },
            }}
          />
          <IndicatorPercentScale />
          <Typography
            variant="h2"
            textAlign="center"
            mt={2}
            color={getIndicatorColorFromScore(indicatorValue)}
          >
            {percentage}%
          </Typography>
          <Typography
            variant="body1"
            textAlign="center"
            color="text.secondary"
            mt={1}
          >
            Score: {indicatorValue.toFixed(3)} | {groupData.questions.length}{' '}
            perguntas
          </Typography>
        </Box>
      </Box>
    </SPaper>
  );
};

interface FormQuestionsDashboardProps {
  formQuestionsAnswers: FormQuestionsAnswersBrowseModel | null | undefined;
  formApplication: FormApplicationReadModel;
  accessCompanyId: string;
}

export const FormQuestionsDashboard = ({
  formQuestionsAnswers: campaignAnswers,
  formApplication,
  accessCompanyId,
}: FormQuestionsDashboardProps) => {
  const { isMaster } = useAccess();
  const typeLabels = useHierarchyTypeLabels();
  const { enqueueSnackbar } = useSnackbar();
  const [chartZoom, setChartZoom] = useState(0);
  const [isExportingChartsPdf, setIsExportingChartsPdf] = useState(false);
  const [isExportingIndicatorsPdf, setIsExportingIndicatorsPdf] =
    useState(false);
  const [isExportingRisksAnalysisPdf, setIsExportingRisksAnalysisPdf] =
    useState(false);
  const [
    isExportingFrpsTechnicalReportPdf,
    setIsExportingFrpsTechnicalReportPdf,
  ] = useState(false);
  const [pdfLoadingMessage, setPdfLoadingMessage] = useState<string>('');

  const isCanceled =
    formApplication.status === FormApplicationStatusEnum.CANCELED;
  const isDone = formApplication.status === FormApplicationStatusEnum.DONE;
  const isPsychosocialForm =
    formApplication.form.type === FormTypeEnum.PSYCHOSOCIAL;
  const isShareableLink = formApplication.isShareableLink;
  const isPartialPsychosocialForm = isPsychosocialForm && !isDone;
  const formQuestionsAnswers = useMemo(() => {
    if (!isPartialPsychosocialForm || !campaignAnswers) return campaignAnswers;

    return new FormQuestionsAnswersBrowseModel({
      participantStructures: campaignAnswers.participantStructures,
      privacyContext: campaignAnswers.privacyContext,
      results: campaignAnswers.results.map((group) => {
        if (group.identifier) return group;

        return new FormQuestionGroupWithAnswersBrowseModel({
          ...group,
          questions: group.questions
            .filter((question) => question.options.length > 0)
            .map(
              (question) =>
                new FormQuestionWithAnswersBrowseModel({
                  ...question,
                  answers: campaignAnswers.privacyContext ? question.answers : filterIndicatorAnswers(
                    question.answers,
                    null,
                    new Set(question.options.map(({ id }) => id)),
                  ),
                }),
            ),
        });
      }),
    });
  }, [campaignAnswers, isPartialPsychosocialForm]);
  const canViewPartialResults =
    isPartialPsychosocialForm &&
    campaignAnswers?.allowPartialResults === true &&
    (formQuestionsAnswers?.results.some(
      (group) =>
        !group.identifier &&
        group.questions.some((question) => question.answers.length > 0),
    ) ??
      false);
  const reportApplication = canViewPartialResults
    ? new FormApplicationReadModel({
        ...formApplication,
        name: `${formApplication.name} — resultados parciais`,
      })
    : formApplication;
  // Participation remains available without an audience estimate.
  // Identity permissions are enforced inside FormParticipantsTable.
  const canViewParticipants = true;
  const showParticipantSetup =
    canViewParticipants && formApplication.totalAnswers === 0;
  const canViewResults =
    !showParticipantSetup &&
    (isPartialPsychosocialForm
      ? canViewPartialResults
      : isShareableLink || isDone || isCanceled);
  const canAnalyzeRisks = isPsychosocialForm && isDone && canViewResults;

  const initialResultsTab = isCanceled || canViewPartialResults ? 2 : 1;
  const initialManagementTab = canViewParticipants ? 6 : 5;
  const initialTab = canViewResults ? initialResultsTab : initialManagementTab;
  const tabStorageKey = `form-application-tab:${accessCompanyId}:${formApplication.id}:${isShareableLink ? 'shared' : 'internal'}`;
  const [tabSelection, setTabSelection] = useState<{
    key: string;
    value: number;
  } | null>(null);
  const selectedTab =
    tabSelection?.key === tabStorageKey ? tabSelection.value : null;

  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(tabStorageKey);
      const value = stored === null ? null : Number(stored);
      setTabSelection(
        value !== null && Number.isInteger(value) && value >= 1 && value <= 8
          ? { key: tabStorageKey, value }
          : null,
      );
    } catch {
      setTabSelection(null);
    }
  }, [tabStorageKey]);

  const setTabTableIndex = (value: number) => {
    setTabSelection({ key: tabStorageKey, value });
    try {
      window.sessionStorage.setItem(tabStorageKey, String(value));
    } catch {
      // Tab navigation remains available when browser storage is disabled.
    }
  };
  const router = useRouter();
  const resultPages = getFormResultPages({
    canViewResults,
    isPartialPsychosocialForm,
    canAnalyzeRisks,
    isPsychosocialForm,
    canViewParticipants,
    isDone,
  });
  const tabTableIndex = resolveFormResultPage(
    router.query.formPage,
    selectedTab,
    resultPages,
    initialTab,
  );
  const isIndicatorTab = tabTableIndex === 2;
  const isGraphsTab = tabTableIndex === 1;
  const [indicatorLevels, setIndicatorLevels] = useState<IndicatorLevels>({
    scales: true,
    dimensions: true,
  });
  const dimensionView = useMemo(
    () =>
      buildCopsoqLongDimensionView(
        formApplication.form.id,
        formQuestionsAnswers,
        formApplication.form.indicatorHierarchy,
      ),
    [
      formApplication.form.id,
      formApplication.form.indicatorHierarchy,
      formQuestionsAnswers,
    ],
  );
  const indicatorHierarchy = isIndicatorTab ? dimensionView : null;
  const questionDisplayHierarchy =
    indicatorHierarchy ??
    (isGraphsTab && isPsychosocialForm ? dimensionView : null);
  type IndicatorView = 'bars' | 'radar-scales' | 'radar-dimensions';
  const [coloredRadar, setColoredRadar] = useState(true);
  const [includeCampaignTotal, setIncludeCampaignTotal] = useState(false);
  const [consolidateRadar, setConsolidateRadar] = useState(false);
  const [indicatorView, setIndicatorView] = useState<IndicatorView>('radar-scales');
  const canShowScaleRadar = !!indicatorHierarchy;
  const canShowDimensionRadar = !!indicatorHierarchy;
  const activeIndicatorView =
    (indicatorView === 'radar-scales' && canShowScaleRadar) ||
    (indicatorView === 'radar-dimensions' && canShowDimensionRadar)
      ? indicatorView
      : 'bars';
  const [identificationQuestionId, setIdentificationQuestionId] = useState<
    string | null
  >(null);
  const [organizationDialogOpen, setOrganizationDialogOpen] = useState(false);
  const [organizationGroupIds, setOrganizationGroupIds] = useState<string[]>(
    [],
  );
  const [showQuestionIndicators, setShowQuestionIndicators] = useState(true);
  // Keep the existing presentation/PDF contract; the control uses positive wording.
  const showOnlyGroupIndicators = !showQuestionIndicators;
  const [chartsChartType, setChartsChartType] = useState<FormChartType>(
    DEFAULT_FORM_CHART_TYPE,
  );
  const [executiveLevel, setExecutiveLevel] = useState<
    'scales' | 'dimensions' | 'questions'
  >('scales');
  const [executiveDistributionChartType, setExecutiveDistributionChartType] =
    useState<FormChartType>('bar');

  // Fetch hierarchy groups for sector grouping
  const { hierarchyGroups } = useFetchBrowseHierarchyGroups({
    companyId: accessCompanyId,
    applicationId: formApplication.id,
  });

  const { formQuestionsAnswersRisks } = useFetchBrowseFormQuestionsAnswersRisks(
    {
      companyId: accessCompanyId,
      applicationId: formApplication.id,
    },
  );

  const { formParticipants } = useFetchBrowseFormParticipants({
    companyId: accessCompanyId,
    applicationId: formApplication.id,
    pagination: { page: 1, limit: 10_000 },
  });

  const groupingEnrichment = useMemo(
    () =>
      buildParticipantGroupingEnrichmentContext({
        entityMap: formQuestionsAnswersRisks?.entityMap,
        participants: formParticipants?.results ?? [],
        applicationWorkspaces: formApplication.participants.workspaces,
      }),
    [
      formQuestionsAnswersRisks?.entityMap,
      formParticipants?.results,
      formApplication.participants.workspaces,
    ],
  );

  const questionGroups = formQuestionsAnswers?.results ?? [];
  const identifierGroup = questionGroups.find((group) => group.identifier);
  const generalGroups = questionGroups.filter((group) => !group.identifier);

  const availableGroupingQuestions = useMemo(() => {
    if (!identifierGroup?.questions) return [];

    return identifierGroup.questions.filter(
      (question) =>
        question.options.length > 0 &&
        [
          FormQuestionTypeEnum.RADIO,
          FormQuestionTypeEnum.CHECKBOX,
          FormQuestionTypeEnum.SELECT,
          FormQuestionTypeEnum.SYSTEM,
        ].includes(question.details.type),
    );
  }, [identifierGroup]);

  const participantStructuresForGrouping = useMemo(
    () => resolveParticipantStructuresForGrouping(formQuestionsAnswers),
    [formQuestionsAnswers],
  );

  const organizationalGroups = useMemo(
    () =>
      buildOrganizationalGroups(participantStructuresForGrouping, typeLabels),
    [participantStructuresForGrouping, typeLabels],
  );
  const organizationSelection = useMemo(() => {
    const available = new Set(organizationalGroups.map(({ id }) => id));
    return organizationGroupIds.filter((id) => available.has(id));
  }, [organizationGroupIds, organizationalGroups]);
  const isOrganizationalGrouping = organizationSelection.length > 0;
  const selectedGroupingQuestion = isOrganizationalGrouping
    ? ORGANIZATIONAL_GROUPING_ID
    : identificationQuestionId;
  const selectedIdentificationQuestion = availableGroupingQuestions.find(
    ({ id }) => id === identificationQuestionId,
  );
  const selectedGroupingLabel = isOrganizationalGrouping
    ? ORGANIZATIONAL_GROUPING_LABEL
    : (selectedIdentificationQuestion?.textWithoutHtml ?? null);

  const [identificationFilters, setIdentificationFilters] = useState<
    Record<string, string[]>
  >({});
  const identificationFilterIds = useMemo(
    () =>
      intersectIdentificationFilters(
        availableGroupingQuestions,
        identificationFilters,
      ),
    [availableGroupingQuestions, identificationFilters],
  );
  const baseParticipantGroups = useMemo(
    () =>
      isOrganizationalGrouping
        ? organizationalGroups
        : buildParticipantGroupsForIndicators({
            formQuestionsAnswers,
            selectedGroupingQuestionId: identificationQuestionId,
            hierarchyGroups,
            groupingEnrichment,
            companyLabels: typeLabels,
          }),
    [
      isOrganizationalGrouping,
      organizationalGroups,
      formQuestionsAnswers,
      identificationQuestionId,
      hierarchyGroups,
      groupingEnrichment,
      typeLabels,
    ],
  );

  const participantGroups = useMemo(
    () =>
      baseParticipantGroups.map((group) => ({
        ...group,
        participantIds:
          identificationFilterIds === null
            ? group.participantIds
            : new Set(
                [...group.participantIds].filter((id) =>
                  identificationFilterIds.has(id),
                ),
              ),
      })),
    [baseParticipantGroups, identificationFilterIds],
  );

  const { formParticipants: paginatedParticipants } =
    useFetchBrowseAllFormParticipantsForGrouping({
      companyId: accessCompanyId,
      applicationId: formApplication.id,
      enabled:
        (organizationDialogOpen || isOrganizationalGrouping) &&
        !!formParticipants &&
        formParticipants.results.length < formParticipants.pagination.total,
    });
  const campaignParticipants = paginatedParticipants ?? formParticipants;
  const campaignEmployeesByGroup = useMemo(() => {
    if (
      !campaignParticipants ||
      campaignParticipants.results.length <
        campaignParticipants.pagination.total
    ) {
      return null;
    }
    const counts = new Map<string, number>();
    for (const participant of campaignParticipants.results) {
      for (const id of organizationalPathIds(organizationalPath(participant))) {
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
    }
    return counts;
  }, [campaignParticipants]);

  const participantGroupIdsKey = useMemo(
    () =>
      participantGroups
        .map((g) => g.id)
        .sort()
        .join('|'),
    [participantGroups],
  );

  const groupingSelectionKey = selectedGroupingQuestion
    ? `${selectedGroupingQuestion}|${participantGroupIdsKey}`
    : '';

  const radarExportSnapshotRef = useRef<(() => import('components/pdfs/documents/formIndicatorsRadar/formIndicatorsRadar.pdf').IndicatorRadarPage) | null>(null);
  const pendingComparisonIds = useRef<string[] | null>(null);
  const [groupingSelectionState, setGroupingSelectionState] = useState<{
    key: string;
    ids: string[];
  }>({ key: '', ids: [] });

  const defaultParticipantGroupIds = useMemo(
    () =>
      (isPartialPsychosocialForm
        ? participantGroups
            .filter(
              (group) => group.participantIds.size >= PARTIAL_RESULTS_MINIMUM,
            )
            .slice(0, 1)
        : participantGroups
      ).map((group) => group.id),
    [isPartialPsychosocialForm, participantGroups],
  );

  useEffect(() => {
    if (!selectedGroupingQuestion) {
      setGroupingSelectionState({ key: '', ids: [] });
      return;
    }
    setGroupingSelectionState({
      key: groupingSelectionKey,
      ids: pendingComparisonIds.current ?? defaultParticipantGroupIds,
    });
    pendingComparisonIds.current = null;
  }, [
    selectedGroupingQuestion,
    groupingSelectionKey,
    defaultParticipantGroupIds,
  ]);

  const selectedParticipantGroupIdsForView = useMemo(() => {
    if (isOrganizationalGrouping) return organizationSelection;
    if (!selectedGroupingQuestion) return null;
    if (groupingSelectionState.key !== groupingSelectionKey) {
      return defaultParticipantGroupIds;
    }
    return groupingSelectionState.ids;
  }, [
    selectedGroupingQuestion,
    groupingSelectionKey,
    groupingSelectionState,
    defaultParticipantGroupIds,
    isOrganizationalGrouping,
    organizationSelection,
  ]);

  const visibleParticipantGroups = useMemo(() => {
    if (!selectedGroupingQuestion) return participantGroups;
    const idSet = new Set(selectedParticipantGroupIdsForView ?? []);
    return participantGroups.filter((g) => idSet.has(g.id));
  }, [
    selectedGroupingQuestion,
    participantGroups,
    selectedParticipantGroupIdsForView,
  ]);


  const activeIdentificationFilterLabels = availableGroupingQuestions.flatMap((question) => {
    const selected = identificationFilters[question.id] ?? [];
    if (!selected.length) return [];
    const options = question.options.filter((option) => selected.includes(option.id));
    return [`${question.textWithoutHtml}: ${options.map((option) => option.text).join(', ')}`];
  });
  const indicatorUniverseLabel = visibleParticipantGroups.length === 1
    ? (selectedGroupingQuestion
        ? visibleParticipantGroups[0].name
        : identificationFilterIds !== null
          ? 'Participantes do recorte selecionado'
          : 'Todos os participantes')
    : `Comparação por ${selectedGroupingLabel ?? 'grupos'}: ${visibleParticipantGroups.map((group) => group.name).join('; ')}`;


  const participantGroupingOverride = useMemo(
    () =>
      selectedGroupingQuestion && selectedGroupingLabel
        ? {
            grouping: {
              active: true as const,
              questionId: selectedGroupingQuestion,
              questionLabel: selectedGroupingLabel,
            },
            participantGroups,
          }
        : undefined,
    [selectedGroupingQuestion, selectedGroupingLabel, participantGroups],
  );

  const indicatorsDatasetForView = useMemo(() => {
    if (!formQuestionsAnswers || !isIndicatorTab) return null;

    return buildIndicatorsPresentation(
      {
        formQuestionsAnswers,
        selectedGroupingQuestionId: selectedGroupingQuestion,
        showOnlyGroupIndicators: executiveLevel !== 'questions',
        executiveDistributionChartType,
        narrativeDiagnosticMarkdown: null,
        isShareableLink: isShareableLink && !isPartialPsychosocialForm,
        partialResults: isPartialPsychosocialForm,
        hierarchyGroups,
        participantGroupingOverride,
        ...(selectedGroupingQuestion && selectedParticipantGroupIdsForView
          ? { visibleParticipantGroupIds: selectedParticipantGroupIdsForView }
          : {}),
      },
      indicatorHierarchy,
      {
        scales: executiveLevel === 'scales',
        dimensions: executiveLevel === 'dimensions',
      },
    );
  }, [
    formQuestionsAnswers,
    indicatorHierarchy,
    executiveLevel,
    isIndicatorTab,
    selectedGroupingQuestion,

    executiveDistributionChartType,
    isShareableLink,
    isPartialPsychosocialForm,
    hierarchyGroups,
    participantGroupingOverride,
    selectedParticipantGroupIdsForView,
  ]);

  // Filter questions that can be displayed as pie charts (questions with options)
  const filterQuestionsWithOptions = useCallback(
    (
      groups: FormQuestionGroupWithAnswersBrowseModel[],
      filteredParticipantIds?: Set<string> | null,
      privacyGroupId?: string,
    ) =>
      groups.flatMap((group) =>
        group.questions
          .filter(
            (question) =>
              question.options.length > 0 &&
              [
                FormQuestionTypeEnum.RADIO,
                FormQuestionTypeEnum.CHECKBOX,
                FormQuestionTypeEnum.SELECT,
              ].includes(question.details.type),
          )
          .map((question) => ({
            ...question,
            options: question.options.map((option) => ({
              ...option,
              value: option.value ? 6 - option.value : option.value,
              label: option.text,
            })),
            groupName: group.name,
            groupId: group.id,
            privacyEvaluated: Boolean(formQuestionsAnswers?.privacyContext),
            aggregatePrivacyMessage: isPsychosocialForm && !group.identifier && formQuestionsAnswers?.privacyContext
              ? resultPrivacyDecision({kind: 'indicator', respondents: new Set(question.answers.filter(a => !filteredParticipantIds || filteredParticipantIds.has(a.participantsAnswersId)).map(a => a.participantsAnswersId)).size,
                employees: privacyGroupId && privacyGroupId !== 'all' ? formQuestionsAnswers.privacyContext.populationByGroupId[privacyGroupId] : formQuestionsAnswers.privacyContext.campaignPopulation,
                identityProtected: formQuestionsAnswers.privacyContext.identityProtected}).message : undefined,
            indicatorAnswers: filterIndicatorAnswers(question.answers, filteredParticipantIds, new Set(question.options.map(({id}) => id)),
              formQuestionsAnswers?.privacyContext ? {kind: 'indicator', context: formQuestionsAnswers.privacyContext, groupId: privacyGroupId} : undefined),
            privacyMessage: isPsychosocialForm && !group.identifier
              ? (formQuestionsAnswers?.privacyContext
                ? questionPrivacyMessage(question.answers, filteredParticipantIds, new Set(question.options.map(({id}) => id)), formQuestionsAnswers.privacyContext, privacyGroupId)
                : indicatorAnswerPrivacyMessage(question.answers, filteredParticipantIds, new Set(question.options.map(({id}) => id)))) : undefined,
            answers: filterIndicatorAnswers(
              question.answers,
              filteredParticipantIds,
              isPsychosocialForm && !group.identifier
                ? new Set(question.options.map(({ id }) => id))
                : undefined,
              formQuestionsAnswers?.privacyContext ? {kind: 'question', context: formQuestionsAnswers.privacyContext, groupId: privacyGroupId} : undefined,
            ),
          })),
      ),
    [isPsychosocialForm, isIndicatorTab, formQuestionsAnswers?.privacyContext],
  );

  const requireIndicatorLevel = !showQuestionIndicators;
  const canShowNarrative = isDone;

  const ensureIndicatorLevel = () => {
    setIndicatorLevels((levels) =>
      levels.scales || levels.dimensions
        ? levels
        : { scales: true, dimensions: false },
    );
  };

  const handleCreateGroupAnalysis = (questionId: string) => {
    if (questionId) ensureIndicatorLevel();
    setOrganizationGroupIds([]);
    setIdentificationQuestionId(questionId);
  };

  const identifierQuestions = identifierGroup
    ? filterQuestionsWithOptions([identifierGroup])
    : [];

  // Create array of arrays for general questions - one array per participant group
  const generalQuestionsArrays = useMemo(() => {
    const displayGroups =
      questionDisplayHierarchy?.scaleResults?.filter(
        (group) => !group.identifier,
      ) ?? generalGroups;
    return visibleParticipantGroups.map((group) => {
      const questionsForGroup = filterQuestionsWithOptions(
        displayGroups,
        group.participantIds,
        identificationFilterIds === null ? group.id : '__unknown_filtered_population',
      );
      return {
        groupId: group.id,
        groupName: group.name,
        participantCount: group.participantIds.size,
        questions: questionsForGroup,
      };
    });
  }, [
    visibleParticipantGroups,
    generalGroups,
    questionDisplayHierarchy,
    filterQuestionsWithOptions,
  ]);

  const radarGroups = useMemo(() => {
    if (!indicatorHierarchy || activeIndicatorView === 'bars') return [];

    const dimensionsByScale = new Map<
      string,
      FormQuestionGroupWithAnswersBrowseModel[]
    >();
    for (const dimension of indicatorHierarchy.results) {
      const scaleId = indicatorHierarchy.parentGroupIds[dimension.id];
      if (dimension.identifier || !scaleId) continue;
      const dimensions = dimensionsByScale.get(scaleId) ?? [];
      dimensions.push(dimension);
      dimensionsByScale.set(scaleId, dimensions);
    }

    let radarQuestions = generalQuestionsArrays;
    if (
      isPartialPsychosocialForm &&
      selectedGroupingQuestion &&
      consolidateRadar
    ) {
      const participantIds = new Set<string>();
      for (const group of visibleParticipantGroups) {
        for (const id of group.participantIds) participantIds.add(id);
      }
      const displayGroups =
        indicatorHierarchy.scaleResults?.filter((group) => !group.identifier) ??
        generalGroups;
      radarQuestions = [
        {
          groupId: 'radar-consolidated-selection',
          groupName: 'Consolidado dos grupos selecionados',
          participantCount: participantIds.size,
          questions: filterQuestionsWithOptions(displayGroups, participantIds),
        },
      ];
    }

    if (includeCampaignTotal && (selectedGroupingQuestion || identificationFilterIds !== null)) {
      const displayGroups = indicatorHierarchy.scaleResults?.filter((group) => !group.identifier) ?? generalGroups;
      const questions = filterQuestionsWithOptions(displayGroups, null, 'all');
      const participantIds = new Set(questions.flatMap((question) => question.answers.map((answer) => answer.participantsAnswersId)));
      radarQuestions = [...radarQuestions, {
        groupId: 'radar-campaign-total',
        groupName: 'Total da campanha',
        participantCount: participantIds.size,
        questions,
      }];
    }

    return radarQuestions.map(
      ({ groupId, groupName, participantCount, questions }) => {
        const isProtected = questions.some(q => Boolean(q.aggregatePrivacyMessage)) || ((!isShareableLink || isPartialPsychosocialForm) && !formQuestionsAnswers?.privacyContext?.identityProtected && participantCount < 3);
        const questionsByScale = new Map<string, typeof questions>();
        for (const question of questions) {
          const scale = questionsByScale.get(question.groupId) ?? [];
          scale.push(question);
          questionsByScale.set(question.groupId, scale);
        }

        return {
          id: groupId,
          name: groupName,
          protected: isProtected,
          scales: Array.from(questionsByScale, ([id, scaleQuestions]) => {
            const summarize = (items: typeof questions) =>
              calculateFormIndicatorFromQuestions(isProtected ? [] : items.map(q => ({...q, answers: q.indicatorAnswers ?? q.answers})));
            return {
              id,
              name: scaleQuestions[0].groupName.replace(
                /^Escala\s*[–—-]\s*/i,
                '',
              ),
              ...summarize(scaleQuestions),
              dimensions: (dimensionsByScale.get(id) ?? []).flatMap(
                (dimension) => {
                  const ids = new Set(dimension.questions.map(({ id }) => id));
                  const dimensionQuestions = scaleQuestions.filter(({ id }) =>
                    ids.has(id),
                  );
                  if (!dimensionQuestions.length) return [];

                  return [
                    {
                      id: dimension.id,
                      name: dimension.name.replace(/^Dimensão\s*[–—-]\s*/i, ''),
                      ...summarize(dimensionQuestions),
                    },
                  ];
                },
              ),
            };
          }),
        };
      },
    );
  }, [
    activeIndicatorView,
    includeCampaignTotal,
    formQuestionsAnswers,
    identificationFilterIds,
    consolidateRadar,
    filterQuestionsWithOptions,
    generalGroups,
    generalQuestionsArrays,
    selectedGroupingQuestion,
    visibleParticipantGroups,
    indicatorHierarchy,
    isPartialPsychosocialForm,
    isShareableLink,
  ]);

  const hasGeneralQuestionsForAnyParticipantGroup = useMemo(
    () =>
      participantGroups.some(
        (group) =>
          filterQuestionsWithOptions(generalGroups, group.participantIds)
            .length > 0,
      ),
    [participantGroups, generalGroups, filterQuestionsWithOptions],
  );

  // Participant setup uses its own queries and does not need answers.
  if (!formQuestionsAnswers && !showParticipantSetup) {


  return (
      <Box>
        <SSkeleton height={500} />
      </Box>
    );
  }

  const isTextAnswersTab = tabTableIndex === 3;
  const isRisksAnalysisTab = canAnalyzeRisks && tabTableIndex === 4;
  const isHierarchyGroupsTab = tabTableIndex === 5;
  const isParticipantsTab = tabTableIndex === 6;
  const isReportsTab =
    canViewResults && (!isPsychosocialForm || isDone) && tabTableIndex === 7;

  const pagesNavigation = (
            <FormApplicationPagesNavigation
              options={resultPages}
              value={tabTableIndex}
              onChange={(value) => {
                setTabTableIndex(value);
                setShowQuestionIndicators(true);
                const page = FORM_RESULT_PAGES.find(
                  (item) => item.value === value,
                );
                if (page)
                  void router.push(
                    {
                      pathname: router.pathname,
                      query: { ...router.query, formPage: page.id },
                    },
                    undefined,
                    { shallow: true, scroll: false },
                  );
              }}
              fallback={
                <STabs
                  containerProps={{
                    sx: { flex: '1 1 600px', minWidth: 0, borderBottom: 0 },
                  }}
                  options={resultPages}
                  value={tabTableIndex}
                  onChange={(_, value) => {
                    setTabTableIndex(value);
                    setShowQuestionIndicators(true);
                  }}
                />
              }
            />
  );

  const indicatorsPdfExport = canViewResults ? (
                <SActionButton
                  appearance="command"
                  sx={{ '&&': { background: 'transparent', border: 0, boxShadow: 'none', color: 'text.primary' } }}
                  startIcon={
                    <PdfExportIcon />
                  }
                  disabled={isExportingIndicatorsPdf || !formQuestionsAnswers}
                  onClick={async () => {
                    if (!formQuestionsAnswers) {
                      enqueueSnackbar(
                        'Dados do formulário ainda não carregados.',
                        {
                          variant: 'warning',
                        },
                      );
                      return;
                    }
                    setIsExportingIndicatorsPdf(true);
                    setPdfLoadingMessage('Iniciando geração do PDF...');
                    try {
                      if (activeIndicatorView === 'bars') {
                        await exportFormIndicatorsPdfInBrowser(
                          {
                            accessCompanyId,
                            formApplication: reportApplication,
                            partialResults: isPartialPsychosocialForm,
                            formQuestionsAnswers,
                            dimensionView: indicatorHierarchy,
                            levels: indicatorLevels,
                            includeNarrative: canShowNarrative,
                            selectedGroupingQuestionId:
                              selectedGroupingQuestion,
                            selectedGroupingLabel,
                            showOnlyGroupIndicators,
                            executiveDistributionChartType,
                            executiveDistribution:
                              indicatorsDatasetForView?.executiveDistribution,
                            hierarchyGroups,
                            participantGroupingOverride,
                            ...(selectedGroupingQuestion &&
                            selectedParticipantGroupIdsForView
                              ? {
                                  visibleParticipantGroupIds:
                                    selectedParticipantGroupIdsForView,
                                }
                              : {}),
                          },
                          (message) => setPdfLoadingMessage(message),
                        );
                      } else {
                        if (!radarExportSnapshotRef.current) throw new Error('Expanda o radar antes de exportar.');
                        const snapshot = radarExportSnapshotRef.current();
                        await exportFormRadarPdfInBrowser(
                          {
                            formName: formApplication.form.name,
                            applicationName: reportApplication.name,
                            groupingLabel: selectedGroupingLabel,
                            snapshot,
                            byDimension:
                              activeIndicatorView === 'radar-dimensions',
                          },
                          setPdfLoadingMessage,
                        );
                      }
                      enqueueSnackbar('PDF gerado com sucesso!', {
                        variant: 'success',
                      });
                    } catch (e) {
                      enqueueSnackbar(
                        e instanceof Error
                          ? e.message
                          : 'Não foi possível gerar o PDF dos indicadores.',
                        { variant: 'error' },
                      );
                    } finally {
                      setIsExportingIndicatorsPdf(false);
                      setPdfLoadingMessage('');
                    }
                  }}
                >
                  Exportar PDF
                </SActionButton>
  ) : null;

  const chartsPdfExport = canViewResults ? (
                <SActionButton
                  appearance="command"
                  sx={{ '&&': { background: 'transparent', border: 0, boxShadow: 'none', color: 'text.primary' } }}
                  disabled={!formQuestionsAnswers || isExportingChartsPdf}
                  startIcon={
                    isExportingChartsPdf ? (
                      <CircularProgress color="inherit" size={16} />
                    ) : <PdfExportIcon />
                  }
                  onClick={async () => {
                    if (!formQuestionsAnswers) {
                      enqueueSnackbar(
                        'Dados do formulário ainda não carregados.',
                        {
                          variant: 'warning',
                        },
                      );
                      return;
                    }
                    setIsExportingChartsPdf(true);
                    try {
                      await exportFormChartsPdfInBrowser({
                        formApplication: reportApplication,
                        partialResults: isPartialPsychosocialForm,
                        formQuestionsAnswers,
                        selectedGroupingQuestionId: selectedGroupingQuestion,
                        chartType: chartsChartType,
                        hierarchyGroups,
                        participantGroupingOverride,
                        ...(selectedGroupingQuestion &&
                        selectedParticipantGroupIdsForView
                          ? {
                              visibleParticipantGroupIds:
                                selectedParticipantGroupIdsForView,
                            }
                          : {}),
                      });
                    } catch (e) {
                      enqueueSnackbar(
                        e instanceof Error
                          ? e.message
                          : 'Não foi possível gerar o PDF dos gráficos.',
                        { variant: 'error' },
                      );
                    } finally {
                      setIsExportingChartsPdf(false);
                    }
                  }}
                >
                  Exportar PDF
                </SActionButton>
  ) : null;

  const comparisonFilterControls = (
canViewResults &&
              (availableGroupingQuestions.length > 0 ||
                organizationalGroups.length > 0) &&
              (hasGeneralQuestionsForAnyParticipantGroup ||
                Object.values(identificationFilters).some(
                  (options) => options.length > 0,
                ) ||
                selectedGroupingQuestion) && (
                <>
                  <OrgCommandGroup
                    label="Comparações"
                    icon={<CompareArrowsOutlinedIcon />}
                  >
                    <Box
                      sx={{
                        maxWidth: 'min(440px, calc(100vw - 32px))',
                        '&& button': { whiteSpace: 'normal' },
                      }}
                    >
                      <SFlex direction="column" gap={3} alignItems="stretch">
                        {organizationalGroups.length > 0 && (
                          <SActionButton
                            appearance="command"
                            startIcon={<AccountTreeOutlinedIcon />}
                            onClick={() => setOrganizationDialogOpen(true)}
                          >
                            Comparar por estrutura organizacional
                          </SActionButton>
                        )}
                        <CombinedIdentificationFilters
                          command
                          questions={availableGroupingQuestions}
                          value={identificationFilters}
                          onChange={setIdentificationFilters}
                          grouping={{
                            getGroups: (questionId) => buildParticipantGroupsForIndicators({ formQuestionsAnswers, selectedGroupingQuestionId: questionId, hierarchyGroups, groupingEnrichment, companyLabels: typeLabels }).map((group) => ({ ...group, participantIds: identificationFilterIds === null ? group.participantIds : new Set([...group.participantIds].filter((id) => identificationFilterIds.has(id))) })),
                            onApply: (questionId, ids) => {
                              if (!questionId) { setIdentificationQuestionId(null); return; }
                              const groups = buildParticipantGroupsForIndicators({ formQuestionsAnswers, selectedGroupingQuestionId: questionId, hierarchyGroups, groupingEnrichment, companyLabels: typeLabels });
                              const key = `${questionId}|${groups.map((group) => group.id).sort().join('|')}`;
                              if (questionId !== selectedGroupingQuestion) pendingComparisonIds.current = ids;
                              handleCreateGroupAnalysis(questionId);
                              setGroupingSelectionState({ key, ids });
                            },
                            questionId: identificationQuestionId,
                            groups: participantGroups,
                            selectedIds:
                              selectedParticipantGroupIdsForView ?? [],
                            onQuestionChange: (id) => {
                              if (id) handleCreateGroupAnalysis(id);
                              else setIdentificationQuestionId(null);
                            },
                            onGroupsChange: (ids) =>
                              setGroupingSelectionState({
                                key: groupingSelectionKey,
                                ids,
                              }),
                            onClear: () => setIdentificationQuestionId(null),
                          }}
                        />
                        <SActionButton
                          appearance="command"
                          startIcon={<ClearIcon />}
                          onClick={() => {
                            pendingComparisonIds.current = null;
                            setOrganizationGroupIds([]);
                            setIdentificationQuestionId(null);
                            setGroupingSelectionState({ key: '', ids: [] });
                            setIdentificationFilters({});
                            setConsolidateRadar(false);
                          }}
                        >
                          Limpar comparações
                        </SActionButton>
                      </SFlex>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {selectedGroupingQuestion
                            ? `Exibindo ${visibleParticipantGroups.length} de ${participantGroups.length} grupos`
                            : `Total de ${participantGroups[0]?.participantIds.size || 0} participantes`}
                        </Typography>
                      </Box>
                    </Box>
                  </OrgCommandGroup>
                  <CombinedIdentificationFilters
                    command
                    triggerLabel="Filtros"
                    questions={availableGroupingQuestions}
                    value={identificationFilters}
                    onChange={setIdentificationFilters}
                  />
                </>
              )
  );

  const indicatorLevelControls = (
isIndicatorTab && activeIndicatorView === 'bars' && (
              <Box role="group" aria-label="Níveis exibidos nos indicadores" sx={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'center', gap: 4, flexShrink: 0, ml: 'auto' }}>
                {[
                  ...(dimensionView ? [
                    { key: 'scales', label: 'Escalas', checked: indicatorLevels.scales, disabled: requireIndicatorLevel && !indicatorLevels.dimensions, change: (checked: boolean) => setIndicatorLevels((levels) => ({ ...levels, scales: checked })) },
                    { key: 'dimensions', label: 'Dimensões', checked: indicatorLevels.dimensions, disabled: requireIndicatorLevel && !indicatorLevels.scales, change: (checked: boolean) => setIndicatorLevels((levels) => ({ ...levels, dimensions: checked })) },
                  ] : []),
                  { key: 'questions', label: 'Perguntas', checked: showQuestionIndicators, disabled: Boolean(dimensionView) && !indicatorLevels.scales && !indicatorLevels.dimensions, change: setShowQuestionIndicators },
                ].map((option) => (
                  <FormControlLabel key={option.key} label={option.label} sx={{ m: 0, color: 'text.primary', '& .MuiFormControlLabel-label': { color: 'text.primary' }, '& .MuiFormControlLabel-label.Mui-disabled': { color: 'text.disabled' } }} control={
                    <Checkbox checked={option.checked} disabled={option.disabled} onChange={(_, checked) => option.change(checked)} icon={<RadioButtonUncheckedIcon />} checkedIcon={<CheckCircleOutlineIcon />} sx={{ p: 2, color: 'text.secondary', '&.Mui-checked': { color: 'text.primary' } }} />
                  } />
                ))}
              </Box>
            )
  );

    const resultsToolbar = (
<Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 4,
              borderBottom: isGraphsTab || isIndicatorTab ? 0 : '1px solid',
              borderColor: 'divider',
              ...(isGraphsTab ? {
                position: 'sticky',
                top: 'var(--responses-header-height, 44px)',
                zIndex: 9,
                backgroundColor: 'background.default',
                py: 4,
              } : {}),
            }}
          >
            {!isIndicatorTab && comparisonFilterControls}

            {isRisksAnalysisTab && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 4,
                  ml: 'auto',
                  pb: 2,
                  flexWrap: 'wrap',
                }}
              >
                <SActionButton
                  appearance="command"
                  sx={{ '&&': { background: 'transparent', border: 0, boxShadow: 'none', color: 'text.primary' } }}
                  disabled={
                    !formQuestionsAnswers ||
                    isExportingRisksAnalysisPdf ||
                    isExportingFrpsTechnicalReportPdf
                  }
                  startIcon={
                    isExportingRisksAnalysisPdf ? (
                      <CircularProgress color="inherit" size={16} />
                    ) : <PdfExportIcon />
                  }
                  onClick={async () => {
                    if (!formQuestionsAnswers) {
                      enqueueSnackbar(
                        'Dados do formulário ainda não carregados.',
                        { variant: 'warning' },
                      );
                      return;
                    }
                    setIsExportingRisksAnalysisPdf(true);
                    setPdfLoadingMessage('Iniciando geração do PDF...');
                    try {
                      await exportFormRiskAnalysisPdfInBrowser(
                        {
                          formApplication,
                          accessCompanyId,
                          formQuestionsAnswers,
                          selectedGroupingQuestionId: selectedGroupingQuestion,
                          selectedGroupingLabel,
                          hierarchyGroups,
                          ...(selectedGroupingQuestion &&
                          selectedParticipantGroupIdsForView
                            ? {
                                visibleParticipantGroupIds:
                                  selectedParticipantGroupIdsForView,
                              }
                            : {}),
                        },
                        (message) => setPdfLoadingMessage(message),
                      );
                      enqueueSnackbar('PDF gerado com sucesso!', {
                        variant: 'success',
                      });
                    } catch (e) {
                      enqueueSnackbar(
                        e instanceof Error
                          ? e.message
                          : 'Não foi possível gerar o PDF da análise de riscos.',
                        { variant: 'error' },
                      );
                    } finally {
                      setIsExportingRisksAnalysisPdf(false);
                      setPdfLoadingMessage('');
                    }
                  }}
                >
                  Exportar PDF
                </SActionButton>
                <Button
                  sx={(theme) => ({
                    color: 'text.primary',
                    borderColor: 'divider',
                    background:
                      theme.palette.mode === 'dark'
                        ? 'linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.035))'
                        : 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.4))',
                    backdropFilter: 'blur(16px) saturate(140%)',
                    WebkitBackdropFilter: 'blur(16px) saturate(140%)',
                    transition:
                      'background-color 160ms ease, border-color 160ms ease, transform 160ms ease',
                    '&:hover': {
                      color:
                        theme.palette.mode === 'dark' ? '#F9D43B' : '#1565C0',
                      backgroundColor: 'action.hover',
                      borderColor: 'text.secondary',
                      transform: 'translateY(-1px)',
                    },
                    '&:active': { transform: 'translateY(0)' },
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'text.secondary',
                      outlineOffset: 2,
                    },
                  })}
                  variant="outlined"
                  title="Gera a fundamentação conceitual validada das fontes geradoras e medidas de prevenção utilizadas neste recorte."
                  disabled={
                    !formQuestionsAnswers ||
                    isExportingRisksAnalysisPdf ||
                    isExportingFrpsTechnicalReportPdf
                  }
                  startIcon={
                    isExportingFrpsTechnicalReportPdf ? (
                      <CircularProgress color="inherit" size={16} />
                    ) : undefined
                  }
                  onClick={async () => {
                    if (!formQuestionsAnswers) {
                      enqueueSnackbar(
                        'Dados do formulário ainda não carregados.',
                        { variant: 'warning' },
                      );
                      return;
                    }
                    setIsExportingFrpsTechnicalReportPdf(true);
                    setPdfLoadingMessage('Gerando relatório técnico...');
                    try {
                      await exportFrpsExplainabilityTechnicalReportPdfInBrowser(
                        {
                          formApplication,
                          accessCompanyId,
                          formQuestionsAnswers,
                          selectedGroupingQuestionId: selectedGroupingQuestion,
                          selectedGroupingLabel,
                          hierarchyGroups,
                          ...(selectedGroupingQuestion &&
                          selectedParticipantGroupIdsForView
                            ? {
                                visibleParticipantGroupIds:
                                  selectedParticipantGroupIdsForView,
                              }
                            : {}),
                        },
                        (message) => setPdfLoadingMessage(message),
                      );
                      enqueueSnackbar('Relatório técnico gerado com sucesso.', {
                        variant: 'success',
                      });
                    } catch (e) {
                      enqueueSnackbar(
                        e instanceof Error
                          ? e.message
                          : 'Não foi possível gerar o relatório técnico.',
                        { variant: 'error' },
                      );
                    } finally {
                      setIsExportingFrpsTechnicalReportPdf(false);
                      setPdfLoadingMessage('');
                    }
                  }}
                >
                  Exportar Relatório Técnico
                </Button>
              </Box>
            )}

          </Box>
  );

  return (
    <SFlex direction="column" gap={16}>
      {pagesNavigation}
      {/* Identifier Section */}
      {canViewResults &&
        !isPartialPsychosocialForm &&
        identifierQuestions.length > 0 && (
          <Box
            sx={{
              p: 3,
              '&:has(> .MuiAccordion-root:not(.Mui-expanded))': { p: 0 },
            }}
          >
            <SAccordion
              defaultExpanded={false}
              icon={<PieChartIcon sx={{ fontSize: 22 }} />}
              title="Informações de Identificação"
              expandIcon={<ChevronRightIcon fontSize="small" />}
              color="text.primary"
              subtitle={`${identifierQuestions.length} gráfico${identifierQuestions.length === 1 ? '' : 's'}`}
              fontWeight="600"
              accordionProps={{
                className: 'form-summary-section',
                TransitionProps: { unmountOnExit: false },
                sx: (theme) => ({
                  ...formAccordionNavigationSx,
                  '& > .MuiAccordionSummary-root .MuiTypography-h5': { fontSize: 22, fontWeight: 600 },
                  '&&&&&& > .MuiAccordionSummary-root.Mui-expanded': { borderTop: '2px solid', borderTopColor: 'text.secondary', borderRadius: 0 },
                  border: 0,
                  backgroundColor: 'transparent',
                  WebkitBoxShadow: 'none',
                  boxShadow: 'none',
                  '&::before': { display: 'none' },
                  '&&:not(.Mui-expanded)': { p: 0, overflow: 'visible' },
                  '&& .MuiAccordionSummary-root:not(.Mui-expanded)': {
                    minHeight: 76,
                    px: 6,
                    gap: 4,
                    borderRadius: '24px',
                    border: '1px solid',
                    borderColor: 'divider',
                    backgroundColor:
                      theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.045)'
                        : 'rgba(255, 255, 255, 0.45)',
                    backdropFilter: 'blur(16px) saturate(140%)',
                    WebkitBackdropFilter: 'blur(16px) saturate(140%)',
                    '&:hover': { backgroundColor: 'action.hover' },
                    '& .MuiAccordionSummary-content': {
                      my: 4,
                      alignItems: 'center',
                      gap: 4,
                      minWidth: 0,
                    },
                    '& .MuiAccordionSummary-content > div:first-of-type': {
                      width: 36,
                      height: 36,
                      flexShrink: 0,
                      mr: 0,
                    },
                  },
                }),
              }}
            >
              <SAccordionBody>
                <Box sx={{ pt: 4 }}>
                  <SFlex
                    gap={4}
                    display="grid"
                    gridTemplateColumns="repeat(auto-fit, minmax(min(100%, 400px), 1fr))"
                  >
                    {identifierQuestions.map((question) => (
                      <Box
                        key={question.id}
                        p={4}
                        sx={{
                          minWidth: 0,
                          border: '1px solid',
                          borderColor: (theme) =>
                            theme.palette.mode === 'dark'
                              ? '#465267'
                              : '#CBD5E1',
                          borderRadius: 3,
                        }}
                      >
                        <FormQuestionPieChart
                          question={question}
                          colorScheme="identifier"
                          chartType={chartsChartType}
                          onCreateGroupAnalysis={handleCreateGroupAnalysis}
                          isShareableLink={isShareableLink}
                        />
                      </Box>
                    ))}
                  </SFlex>
                </Box>
              </SAccordionBody>
            </SAccordion>
          </Box>
        )}

      {isIndicatorTab && canShowNarrative && (
        <IndicatorsNarrativeDiagnosticSection
          companyId={accessCompanyId}
          formApplicationId={formApplication.id}
          isMaster={isMaster}
        />
      )}

      {organizationDialogOpen && (
        <OrganizationalGroupingDialog
          groups={organizationalGroups}
          selectedIds={organizationSelection}
          counts={campaignEmployeesByGroup}
          onClose={() => setOrganizationDialogOpen(false)}
          onApply={(ids) => {
            if (ids.length) {
              ensureIndicatorLevel();
              setIdentificationQuestionId(null);
            }
            setOrganizationGroupIds(ids);
            setOrganizationDialogOpen(false);
          }}
        />
      )}

      {/* General Questions Section */}
      {(hasGeneralQuestionsForAnyParticipantGroup ||
        canViewParticipants ||
        isCanceled ||
        !!formApplication.id) && (
        <Box sx={{ p: 3, ...(isIndicatorTab ? { px: 0 } : {}) }}>
          {!isGraphsTab && !isIndicatorTab && resultsToolbar}

          <SPaper
            className={
              tabTableIndex === 8 ||
              isReportsTab ||
              isParticipantsTab ||
              isGraphsTab ||
              isIndicatorTab ||
              isTextAnswersTab ||
              isRisksAnalysisTab
                ? undefined
                : 'polished-form-panel'
            }
            sx={
              tabTableIndex === 8 ||
              isReportsTab ||
              isParticipantsTab ||
              isTextAnswersTab ||
              isGraphsTab ||
              isIndicatorTab ||
              isHierarchyGroupsTab ||
              isRisksAnalysisTab
                ? {
                    backgroundColor: 'transparent',
                    border: 'none',
                    boxShadow: 'none',
                    WebkitBoxShadow: 'none',
                    outline: 'none',
                    p: 0,
                    mt:
                      isIndicatorTab || isGraphsTab || isTextAnswersTab
                        ? 4
                        : 10,
                  }
                : {}
            }
          >
            {tabTableIndex === 8 ? (
              <FormSimulation key={`${accessCompanyId}:${formApplication.id}`} companyId={accessCompanyId} application={formApplication} />
            ) : isReportsTab && isPsychosocialForm ? (
            <PsychosocialCampaignReports companyId={accessCompanyId} applicationId={formApplication.id} />
          ) : isReportsTab ? (
              <CampaignReports
                key={`${accessCompanyId}:${formApplication.id}`}
                application={formApplication}
                answers={formQuestionsAnswers}
                companyId={accessCompanyId}
              />
            ) : isTextAnswersTab ? (
              <FormTextAnswers formGroups={generalGroups} />
            ) : isRisksAnalysisTab && formQuestionsAnswers ? (
              <FormRisksAnalysis
                formApplication={formApplication}
                accessCompanyId={accessCompanyId}
                formQuestionsAnswers={formQuestionsAnswers}
                visibleParticipantGroups={visibleParticipantGroups}
                selectedGroupingQuestionId={selectedGroupingQuestion}
                selectedGroupingLabel={selectedGroupingLabel}
              />
            ) : isHierarchyGroupsTab ? (
              <FormHierarchyGroupManager
                formApplication={formApplication}
                accessCompanyId={accessCompanyId}
                inline={true}
              />
            ) : isParticipantsTab ? (
              <FormParticipantsTable
                companyId={accessCompanyId}
                applicationId={formApplication.id}
                formApplication={formApplication}
              />
            ) : (
              <SFlex direction="column" gap={24} color="background.paper">
                {isIndicatorTab && !isPsychosocialForm && (
                  <SAccordion
                    defaultExpanded
                    color="text.primary"
                    title="Visão geral por seção"
                  >
                    <SAccordionBody>
                      <Box sx={{ '& h5': { display: 'none' } }}>
                        <SectionIndicatorsRadar
                          groups={generalQuestionsArrays}
                          isShareableLink={isShareableLink}
                        />
                      </Box>
                    </SAccordionBody>
                  </SAccordion>
                )}
                {isIndicatorTab && <IndicatorsQualityLegend />}
                {isGraphsTab && <IndicatorsQualityLegend mode="charts" />}
                {isIndicatorTab && indicatorsDatasetForView ? (
                  <SAccordion
                    defaultExpanded
                    accordionProps={indicatorSectionAccordionProps}
                    expandIcon={<ChevronRightIcon fontSize="small" />}
                    color="text.primary"
                    icon={<BarChartIcon sx={{ fontSize: 30 }} />}
                    title="Distribuição geral dos indicadores"
                    endComponent={
                      <Box onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()} sx={{ flex: 1, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 4 }}>
                        {indicatorHierarchy && <Box role="group" aria-label="Nível da distribuição geral" sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                          <Typography color="text.primary">— Exibir por:</Typography>
                          {([
                            { value: 'scales', label: 'Escalas', icon: <LayersOutlinedIcon fontSize="small" /> },
                            { value: 'dimensions', label: 'Dimensões', icon: <AccountTreeOutlinedIcon fontSize="small" /> },
                            { value: 'questions', label: 'Perguntas', icon: <HelpOutlineIcon fontSize="small" /> },
                          ] as const).map((option) => (
                            <SActionButton key={option.value} appearance="command" startIcon={option.icon}
                              aria-pressed={executiveLevel === option.value} onClick={() => setExecutiveLevel(option.value)}
                              sx={{ '&&&&': { color: executiveLevel === option.value ? 'primary.main' : 'text.primary', backgroundColor: 'transparent', border: 0, boxShadow: 'none' } }}>
                              {option.label}
                            </SActionButton>
                          ))}
                        </Box>}
                        <Box sx={{ ml: 'auto' }}>
                        <FormChartTypeSelector
                          unfilled
                          value={executiveDistributionChartType}
                          onChange={setExecutiveDistributionChartType}
                          label="Tipo de gráfico da distribuição geral"
                          order={['bar', 'pie', 'donut']}
                        />
                        </Box>
                      </Box>
                    }
                  >
                    <Box sx={{ '& > .MuiDivider-root': { display: 'none' } }}>
                      <ExecutiveIndicatorsDistributionSection
                        distribution={
                          indicatorsDatasetForView.executiveDistribution
                        }
                        level={indicatorHierarchy ? executiveLevel : undefined}
                        onLevelChange={setExecutiveLevel}
                        chartType={executiveDistributionChartType}
                        onChartTypeChange={setExecutiveDistributionChartType}
                      />
                    </Box>
                  </SAccordion>
                ) : null}
                <IndicatorDetailsSection
                  enabled={isIndicatorTab || isGraphsTab}
                  charts={isGraphsTab}
                  displayControl={isGraphsTab || isIndicatorTab ? (
                    <Box onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()} sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}>
                      {isGraphsTab && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                          <Typography color="text.primary">—</Typography>
                          <FormChartTypeSelector unfilled value={chartsChartType} onChange={setChartsChartType} />
                          <Box role="separator" aria-orientation="vertical" sx={{ height: 24, borderLeft: '1px solid', borderColor: 'text.secondary', mx: 3, flexShrink: 0 }} />
                          {comparisonFilterControls}
                        </Box>
                      )}
                      {isIndicatorTab && (
                        <Box role="group" aria-label="Visualização dos indicadores" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3 }}>
                          {[
                            ...((canShowScaleRadar || canShowDimensionRadar) ? [{ value: activeIndicatorView === 'radar-dimensions' ? 'radar-dimensions' : canShowScaleRadar ? 'radar-scales' : 'radar-dimensions', label: 'Radar', icon: <RadarIcon /> }] : []),
                            { value: 'bars', label: 'Barras', icon: <BarChartIcon sx={{ transform: 'rotate(90deg)' }} /> },
                          ].map((option) => (
                            <SActionButton key={option.value} appearance="command" startIcon={option.icon} aria-pressed={activeIndicatorView === option.value} onClick={() => setIndicatorView(option.value as IndicatorView)} sx={{ '&&': { color: activeIndicatorView === option.value ? 'primary.main' : 'text.primary', backgroundColor: 'transparent', border: 0, boxShadow: 'none' } }}>
                              {option.label}
                            </SActionButton>
                          ))}
                          {activeIndicatorView === 'bars' && indicatorLevelControls}
                          <Box role="separator" aria-orientation="vertical" sx={{ height: 24, borderLeft: '1px solid', borderColor: 'text.secondary', mx: 3, flexShrink: 0 }} />
                          {comparisonFilterControls}
                        </Box>
                      )}
                      <Box sx={{ ml: 'auto' }}>{isGraphsTab ? chartsPdfExport : indicatorsPdfExport}</Box>
                      <ActionDisplayExceptionControl id="chart-zoom">
                      <Typography color="text.primary" sx={{ alignSelf: 'center', fontSize: 14 }}>Zoom</Typography>
                      <Box sx={{ width: 160, px: 3, display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Typography aria-hidden="true">−</Typography>
                        <Slider aria-label="Zoom dos gráficos" min={0} max={100} value={chartZoom} onChange={(_, value) => setChartZoom(value as number)} valueLabelDisplay="auto" valueLabelFormat={(value) => `${value}%`} size="small" />
                        <Typography aria-hidden="true">+</Typography>
                      </Box>
                      </ActionDisplayExceptionControl>
                    </Box>
                  ) : undefined}
                >
                  {isIndicatorTab && (
                    <Box sx={{ position: 'sticky', top: 'var(--responses-header-height, 44px)', zIndex: 9, backgroundColor: 'background.default', py: 6, display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 5 }}>
                    <Box role="status" aria-live="polite" sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: '1 1 420px', minWidth: 0 }}>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}>
                      <Typography color="text.primary" sx={{ fontSize: 18, fontWeight: 400 }}>
                        Universo selecionado: <Box component="span" sx={{ fontWeight: 600 }}>{indicatorUniverseLabel}</Box>
                      </Typography>
                        {activeIndicatorView !== 'bars' && <>
                          <Box role="separator" aria-orientation="vertical" sx={{ height: 24, borderLeft: '1px solid', borderColor: 'text.secondary', mx: 3, flexShrink: 0 }} />
                          <Box role="group" aria-label="Tipo de radar" sx={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                            {[
                              ...(canShowScaleRadar ? [{ value: 'radar-scales', label: 'Escalas', icon: <LayersOutlinedIcon /> }] : []),
                              ...(canShowDimensionRadar ? [{ value: 'radar-dimensions', label: 'Dimensões', icon: <AccountTreeOutlinedIcon /> }] : []),
                            ].map((option) => <SActionButton key={option.value} appearance="command" startIcon={option.icon} aria-pressed={activeIndicatorView === option.value} onClick={() => setIndicatorView(option.value as IndicatorView)} sx={{ '&&': { fontSize: 18, color: activeIndicatorView === option.value ? 'primary.main' : 'text.primary', background: 'transparent', border: 0, boxShadow: 'none' } }}>{option.label}</SActionButton>)}
                          </Box>
                          <Box role="separator" aria-orientation="vertical" sx={{ height: 24, borderLeft: '1px solid', borderColor: 'text.secondary', mx: 3, flexShrink: 0 }} />
                          <ActionDisplayExceptionControl id="chart-radar-colored"><FormControlLabel label="Radar colorido" sx={{ m: 0, '& .MuiFormControlLabel-label': { color: 'text.primary', fontSize: 18 } }} control={<Checkbox checked={coloredRadar} onChange={(_, checked) => setColoredRadar(checked)} icon={<RadioButtonUncheckedIcon />} checkedIcon={<CheckCircleOutlineIcon />} sx={{ p: 2, color: 'text.secondary', '&.Mui-checked': { color: 'text.primary' } }} />} /></ActionDisplayExceptionControl>
                          {(selectedGroupingQuestion || identificationFilterIds !== null) && <FormControlLabel label="Incluir total da campanha" title="Acrescenta todos os respondentes da campanha, sem os filtros e comparações deste recorte. Mantém as proteções de dados." sx={{ m: 0, '& .MuiFormControlLabel-label': { color: 'text.primary', fontSize: 18 } }} control={<Checkbox checked={includeCampaignTotal} onChange={(_, checked) => setIncludeCampaignTotal(checked)} icon={<RadioButtonUncheckedIcon />} checkedIcon={<CheckCircleOutlineIcon />} sx={{ p: 2, color: 'text.secondary', '&.Mui-checked': { color: 'text.primary' } }} />} />}

                        </>}
                      </Box>
                      {activeIdentificationFilterLabels.length > 0 && (
                        <Typography color="text.secondary" sx={{ fontSize: 16, lineHeight: 1.5 }}>
                          Filtros ativos — {activeIdentificationFilterLabels.join(' · ')}
                        </Typography>
                      )}
                    </Box>
                    </Box>
                  )}
                  {(() => {
                    if (activeIndicatorView !== 'bars') {
                      return (
                        <Box>

                        <ScaleIndicatorsRadar
                          exportSnapshotRef={radarExportSnapshotRef}
                          coloredBackground={coloredRadar}
                          byDimension={
                            activeIndicatorView === 'radar-dimensions'
                          }
                          groups={radarGroups}
                          onConsolidationChange={
                            isPartialPsychosocialForm &&
                            selectedGroupingQuestion
                              ? setConsolidateRadar
                              : undefined
                          }
                          consolidated={consolidateRadar}
                        />
                        </Box>
                      );
                    }

                    // Get all unique questions across all participant groups
                    const allQuestions = new Map<
                      string,
                      QuestionWithParticipantGroups
                    >();

                    generalQuestionsArrays.forEach((participantGroup) => {
                      participantGroup.questions.forEach((question) => {
                        const key = `${question.groupId}-${question.id}`;
                        const questionData = allQuestions.get(key) ?? {
                          id: question.id,
                          groupId: question.groupId,
                          groupName: question.groupName,
                          details: question.details,
                          options: question.options,
                          participantGroupData: [],
                        };
                        questionData.participantGroupData.push({
                          groupId: participantGroup.groupId,
                          groupName: participantGroup.groupName,
                          participantCount: participantGroup.participantCount,
                          question,
                        });
                        allQuestions.set(key, questionData);
                      });
                    });

                    // Group questions by their original form groups
                    const questionsByFormGroup = Array.from(
                      allQuestions.values(),
                    ).reduce(
                      (acc, questionData) => {
                        const groupKey = questionData.groupId;
                        if (!acc[groupKey]) {
                          acc[groupKey] = {
                            groupName: questionData.groupName,
                            questions: [],
                          };
                        }
                        acc[groupKey].questions.push(questionData);
                        return acc;
                      },
                      {} as Record<string, FormGroupWithQuestions>,
                    );

                    const renderIndicator = (
                      groupData: FormGroupWithQuestions,
                    ) =>
                      isIndicatorTab && (
                        <GroupDashboardIndicator
                          groupData={groupData}
                          selectedGroupingQuestion={selectedGroupingQuestion}
                          isShareableLink={isShareableLink}
                        />
                      );

                    const renderQuestions = (
                      groupData: FormGroupWithQuestions,
                    ) => (
                      <>
                        {/* Render each question with all its participant group variations side by side */}
                        {(isGraphsTab || !showOnlyGroupIndicators) &&
                          groupData.questions.map(
                            (questionData: QuestionWithParticipantGroups, questionIndex: number) => (
                              <QuestionIndicatorAccordion
                                enabled={isIndicatorTab}
                                questionData={questionData}
                                chartZoom={chartZoom}
                                isShareableLink={isShareableLink}
                                key={questionData.id}
                                accordionProps={{
                                  sx: {
                                    ...graphHierarchyAccordionProps.sx,
                                    ...(isIndicatorTab ? {
                                      '&&&& > .MuiAccordionSummary-root': { borderBottom: '0 !important', borderTop: '0 !important' },
                                      '& > .MuiCollapse-root .MuiAccordionDetails-root > .MuiDivider-root:first-child': { display: 'none' },
                                    } : {}),
                                    ...(isGraphsTab ? {
                                      '&.Mui-expanded + .MuiAccordion-root, & + .MuiAccordion-root': {
                                        marginTop: '0px !important',
                                      },
                                      '& > .MuiAccordionSummary-root p': { fontSize: 18, lineHeight: 1.55 },
                                      '&& > .MuiAccordionSummary-root': {
                                        borderBottom: '0 !important',
                                        borderTop: questionIndex === 0 ? 0 : '1px solid',
                                        borderTopColor: 'divider',
                                      },
                                      '& > .MuiCollapse-root .MuiAccordionDetails-root > .MuiDivider-root:first-child': {
                                        display: 'none',
                                      },
                                    } : {}),
                                  },
                                }}
                                expandIcon={<ChevronRightIcon fontSize="small" />}
                                defaultExpanded
                                color="text.primary"
                                icon={<HelpOutlineIcon sx={{ fontSize: 26 }} />}
                                title={
                                  <HtmlContentRenderer
                                    useThemeTextColor
                                    content={questionData.details.text}
                                  />
                                }
                              >
                                <SAccordionBody>
                                  {/* Show all participant groups for this question side by side */}
                                  <SFlex
                                    gap={4}
                                    display="grid"
                                    gridTemplateColumns="repeat(auto-fit, minmax(min(100%, 400px), 1fr))"
                                  >
                                    {questionData.participantGroupData.map(
                                      (
                                        participantData: ParticipantGroupData,
                                      ) => (
                                        <Box
                                          key={participantData.groupId}
                                          p={4}
                                          sx={
                                            isGraphsTab &&
                                            questionData.participantGroupData
                                              .length > 1
                                              ? {
                                                  minWidth: 0,
                                                  border: '1px solid',
                                                  borderColor: (theme) =>
                                                    theme.palette.mode ===
                                                    'dark'
                                                      ? '#465267'
                                                      : '#CBD5E1',
                                                  borderRadius: 3,
                                                }
                                              : { minWidth: 0 }
                                          }
                                        >
                                          <FormQuestionPieChart
                                            hideQuestionText
                                            chartZoom={isGraphsTab || isIndicatorTab ? chartZoom : 0}
                                            privacyMessage={participantData.question.privacyMessage}
                                            privacyEvaluated={participantData.question.privacyEvaluated}
                                            groupName={
                                              isIndicatorTab && visibleParticipantGroups.length === 1
                                                ? undefined
                                                : participantData.groupName
                                            }
                                            question={participantData.question}
                                            colorScheme="general"
                                            chartType={
                                              isGraphsTab
                                                ? chartsChartType
                                                : DEFAULT_FORM_CHART_TYPE
                                            }
                                            indicators={isIndicatorTab}
                                            isShareableLink={isShareableLink}
                                            participantCount={
                                              participantData.participantCount
                                            }
                                          />
                                        </Box>
                                      ),
                                    )}
                                  </SFlex>
                                </SAccordionBody>
                              </QuestionIndicatorAccordion>
                            ),
                          )}
                      </>
                    );

                    const renderGroup = (
                      id: string,
                      groupData: FormGroupWithQuestions,
                    ) => (
                      <SAccordion
                        key={id}
                        accordionProps={graphHierarchyAccordionProps}
                        expandIcon={<ChevronRightIcon fontSize="small" />}
                        defaultExpanded
                        color="text.primary"
                        icon={<LayersOutlinedIcon sx={{ fontSize: 28 }} />}
                        title={groupData.groupName}
                      >
                        <SAccordionBody>
                          {renderIndicator(groupData)}
                          {renderQuestions(groupData)}
                        </SAccordionBody>
                      </SAccordion>
                    );

                    const groups = Object.entries(questionsByFormGroup);
                    if (!questionDisplayHierarchy)
                      return groups.map(([id, group]) =>
                        renderGroup(id, group),
                      );

                    const dimensions = questionDisplayHierarchy.results.filter(
                      (group) => !group.identifier,
                    );
                    const getScaleDimensions = (
                      scaleId: string,
                      scale: FormGroupWithQuestions,
                    ) =>
                      dimensions
                        .filter(
                          (group) =>
                            questionDisplayHierarchy.parentGroupIds[
                              group.id
                            ] === scaleId,
                        )
                        .map((group) => {
                          const ids = new Set(
                            group.questions.map((question) => question.id),
                          );
                          return {
                            id: group.id,
                            groupName: group.name,
                            questions: scale.questions.filter((question) =>
                              ids.has(question.id),
                            ),
                          };
                        });

                    if (isGraphsTab) {
                      return groups.map(([id, scale]) => (
                        <SAccordion
                          key={`graphs-scale-${id}`}
                          accordionProps={graphHierarchyAccordionProps}
                          expandIcon={<ChevronRightIcon fontSize="small" />}
                          defaultExpanded
                          color="text.primary"
                          icon={<LayersOutlinedIcon sx={{ fontSize: 28 }} />}
                          title={scale.groupName}
                        >
                          <SAccordionBody>
                            <Box sx={{ pl: { xs: 4, sm: 12 }, minWidth: 0 }}>
                              {getScaleDimensions(id, scale).map(
                                (dimension) => (
                                  <SAccordion
                                    key={`graphs-dimension-${dimension.id}`}
                                    accordionProps={{
                                      sx: {
                                        ...graphHierarchyAccordionProps.sx,
                                        '& > .MuiAccordionSummary-root .MuiTypography-h5': {
                                          fontSize: 19,
                                          fontWeight: 600,
                                        },
                                      },
                                    }}
                                    expandIcon={
                                      <ChevronRightIcon fontSize="small" />
                                    }
                                    defaultExpanded
                                    color="text.primary"
                                    icon={<AccountTreeOutlinedIcon sx={{ fontSize: 26 }} />}
                                    title={dimension.groupName}
                                  >
                                    <SAccordionBody>
                                      <Box
                                        sx={{
                                          pl: { xs: 4, sm: 12 },
                                          minWidth: 0,
                                        }}
                                      >
                                        {renderQuestions(dimension)}
                                      </Box>
                                    </SAccordionBody>
                                  </SAccordion>
                                ),
                              )}
                            </Box>
                          </SAccordionBody>
                        </SAccordion>
                      ));
                    }

                    const renderCompactGroup = (
                      id: string,
                      group: FormGroupWithQuestions,
                      children: ReactNode,
                      alignDimension = false,
                    ) => (
                      <Box
                        component="details"
                        key={id}
                        open={!alignDimension}
                        sx={{
                          mb: alignDimension ? 6 : 18,
                          ...(alignDimension && {
                            '&[open]': { mb: 30 },
                          }),
                          '--indicator-bar-height': `${20 + 20 * chartZoom / 100}px`,
                          '--indicator-axis-font-size': `${14 + 6 * chartZoom / 100}px`,
                          '--indicator-detail-width': `${400 + 400 * chartZoom / 100}px`,
                          '&[open] > summary .collapsed-indicator': { display: visibleParticipantGroups.length > 1 ? 'none' : 'inline-flex' },
                          '--indicator-value-font-size': `${14 + 6 * chartZoom / 100}px`,
                          '& > summary': { listStyle: 'none' },
                          '& > summary::-webkit-details-marker': { display: 'none' },
                          '&[open] > summary > .indicator-chevron': { transform: 'rotate(90deg)' },
                          border: 0,
                          backgroundColor: 'transparent',
                          minWidth: 0,
                        }}
                      >
                        <Box
                          component="summary"
                          sx={{
                            cursor: children ? 'pointer' : 'default',
                            p: 8,
                            fontWeight: 600,
                            fontSize: alignDimension ? 19 : 20,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 3,
                            color: 'text.primary',
                            backgroundColor: 'transparent',
                            borderBottom: 0,
                            ...(alignDimension && {
                              '--indicator-group-width': '18ch',
                              '--indicator-percent-width': '5ch',
                              '--indicator-score-width': '28ch',
                            }),
                          }}
                        >
                          {<ChevronRightIcon className="indicator-chevron" sx={{ fontSize: 20, flexShrink: 0, transition: 'transform 150ms' }} />}
                          {alignDimension
                            ? <AccountTreeOutlinedIcon sx={{ fontSize: 26, flexShrink: 0 }} />
                            : <LayersOutlinedIcon sx={{ fontSize: 28, flexShrink: 0 }} />}
                          <Box
                            component="span"
                            sx={{
                              display: 'inline-flex',
                              width: children ? 'calc(100% - 1.1em)' : '100%',
                              verticalAlign: 'middle',
                              alignItems: 'center',
                              gap: 5,
                              minWidth: 0,
                            }}
                          >
                            <Box
                              component="span"
                              title={group.groupName}
                              sx={{
                                flex: '0 0 auto',
                                width: alignDimension
                                  ? '44%'
                                  : 'max(6ch, calc(clamp(6ch, 32%, 46ch) - 16px))',
                                minWidth: '6ch',
                                overflow: 'hidden',
                                whiteSpace: 'normal',
                                overflowWrap: 'anywhere',
                              }}
                            >
                              {group.groupName}
                            </Box>
                            <Box
                              className="collapsed-indicator"
                              component="span"
                              sx={{
                                display: 'inline-flex',
                                flex: '1 1 0',
                                minWidth: 0,
                                alignItems: 'center',
                                overflowX: 'auto',
                                gap: 6,
                              }}
                            >
                              <GroupDashboardIndicator
                                groupData={group}
                                selectedGroupingQuestion={
                                  selectedGroupingQuestion
                                }
                                isShareableLink={isShareableLink}
                                compact
                              />
                            </Box>
                          </Box>
                        </Box>
                        {visibleParticipantGroups.length > 1 && <GroupDashboardIndicator groupData={group} selectedGroupingQuestion={selectedGroupingQuestion} isShareableLink={isShareableLink} compact detailed />}
                        {children}
                      </Box>
                    );

                    return groups.map(([id, scale]) => {
                      const children = indicatorLevels.dimensions
                        ? getScaleDimensions(id, scale).map((dimension) => {
                            return renderCompactGroup(
                              dimension.id,
                              dimension,
                              showOnlyGroupIndicators ? null : (
                                <Box sx={{ p: 4, pl: { xs: 8, sm: 12 } }}>
                                  {renderQuestions(dimension)}
                                </Box>
                              ),
                              true,
                            );
                          })
                        : showOnlyGroupIndicators
                          ? null
                          : renderQuestions(scale);

                      if (!indicatorLevels.scales)
                        return <Box key={id}>{children}</Box>;

                      return renderCompactGroup(
                        id,
                        scale,
                        children && (
                          <Box
                            sx={{
                              p: 4,
                              pl: indicatorLevels.dimensions
                                ? { xs: 4, sm: 12 }
                                : 4,
                            }}
                          >
                            {children}
                          </Box>
                        ),
                      );
                    });
                  })()}
                </IndicatorDetailsSection>
              </SFlex>
            )}
          </SPaper>
        </Box>
      )}

      <SPdfLoadingModal
        open={
          isExportingIndicatorsPdf ||
          isExportingRisksAnalysisPdf ||
          isExportingFrpsTechnicalReportPdf
        }
        message={pdfLoadingMessage}
      />
    </SFlex>
  );
};
