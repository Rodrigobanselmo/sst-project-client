import { useEffect, useRef, useState } from 'react';
import {
  Box,
  IconButton,
  Tooltip,
  LinearProgress,
  Typography,
} from '@mui/material';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import { FormQuestionWithAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-question-with-answers-browse.model';
import { HtmlContentRenderer } from '@v2/pages/companies/forms/pages/application/pages/public/answer/components/HtmlContentRenderer/FormAnswerFieldControlled';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';

import { calculateFormIndicatorFromQuestion } from '../../helpers/calculate-form-indicator.util';
import { computePieDistributionRows } from '../../helpers/compute-pie-distribution-rows.util';
import {
  DEFAULT_FORM_CHART_TYPE,
  type FormChartType,
} from '../../helpers/form-chart-type.types';
import { getIndicatorColorFromScore } from '../../helpers/form-indicator-quality.util';
import { FormChartDistributionView } from '../FormChartDistributionView/FormChartDistributionView';
import { IndicatorPercentScale } from '../IndicatorPercentScale/IndicatorPercentScale';

interface IndicatorComponentProps {
  chartZoom?: number;
  question: Omit<FormQuestionWithAnswersBrowseModel, 'textWithoutHtml'> & {
    groupName: string;
    groupId: string;
  };
  groupName?: string;
  hideQuestionText?: boolean;
  onCreateGroupAnalysis?: (questionId: string) => void;
  isShareableLink?: boolean;
  participantCount?: number;
  privacyMessage?: string;
  privacyEvaluated?: boolean;
}

const IndicatorComponent = ({
  chartZoom = 0,
  question,
  groupName,
  isShareableLink = true,
  participantCount,
  privacyMessage,
  privacyEvaluated,
}: IndicatorComponentProps) => {
  const uniqueParticipants = new Set(
    question.answers.map((answer) => answer.participantsAnswersId),
  ).size;

  const actualParticipantCount = participantCount ?? uniqueParticipants;
  const shouldHideData = Boolean(privacyMessage) || (!privacyEvaluated && !isShareableLink && actualParticipantCount < 3);

  const {
    score: indicatorValue,
    percentage,
    hasValidAnswers,
  } = calculateFormIndicatorFromQuestion({
    answers: question.answers,
    options: question.options,
  });

  return (
    <Box>
      <SFlex justifyContent="space-between" alignItems="center" mb={8}>
        {groupName && (
          <SText
            textAlign={'center'}
            width="100%"
            fontWeight="bold"
            fontSize={18}
          >
            {groupName}
          </SText>
        )}
      </SFlex>

      <Box
        maxWidth={400 + 400 * chartZoom / 100}
        width="100%"
        sx={{ '& .MuiTypography-root': { fontSize: `${14 + 6 * chartZoom / 100}px` } }}
        mx="auto"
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
            color="text.secondary"
            textAlign="center"
            mt={10}
            px={2}
          >
            <Typography variant="h6" color="warning.main" fontWeight={500}>
              🔒 Dados Protegidos
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>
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
            mt={10}
          >
            <Typography color="text.primary" variant="h6">
              Nenhuma resposta encontrada ou sem relevância
            </Typography>
          </Box>
        ) : (
          <Box width="100%" mb={2}>
            <Typography
              color="text.primary"
              variant="h6"
              textAlign="center"
              mb={1}
            >
              Indicador de Qualidade
            </Typography>
            <LinearProgress
              variant="determinate"
              value={percentage}
              sx={{
                height: 20 + 20 * chartZoom / 100,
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
              variant="h4"
              textAlign="center"
              mt={2}
              color={getIndicatorColorFromScore(indicatorValue)}
            >
              {percentage}%
            </Typography>
            <Typography
              variant="body2"
              textAlign="center"
              color="text.secondary"
            >
              Score: {indicatorValue.toFixed(3)}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

interface FormQuestionPieChartProps {
  question: Omit<FormQuestionWithAnswersBrowseModel, 'textWithoutHtml'> & {
    groupName: string;
    groupId: string;
  };
  presentationMode?: boolean;
  chartZoom?: number;
  groupName?: string;
  colorScheme?: 'identifier' | 'general';
  chartType?: FormChartType;
  hideQuestionText?: boolean;
  onCreateGroupAnalysis?: (questionId: string) => void;
  indicators?: boolean;
  isShareableLink?: boolean;
  participantCount?: number;
  privacyMessage?: string;
  privacyEvaluated?: boolean;
}

export const FormQuestionPieChart = ({
  question,
  presentationMode = false,
  chartZoom = 0,
  groupName,
  colorScheme = 'general',
  chartType = DEFAULT_FORM_CHART_TYPE,
  hideQuestionText = false,
  indicators = false,
  onCreateGroupAnalysis,
  isShareableLink = true,
  participantCount,
  privacyMessage,
  privacyEvaluated,
}: FormQuestionPieChartProps) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [presentationHeight, setPresentationHeight] = useState(360);

  useEffect(() => {
    if (!presentationMode && chartZoom === 0) return;
    const container = chartContainerRef.current;
    if (!container) return;
    const questionSection = container.closest('.MuiAccordion-root');
    const summary = questionSection?.querySelector('.MuiAccordionSummary-root');
    const resize = () => {
      const summaryHeight = summary?.getBoundingClientRect().height ?? 80;
      const sectionTop = questionSection?.getBoundingClientRect().top ?? 64;
      // Reserve the app header, question, group heading and breathing room.
      const visibleTop = sectionTop >= 64 && sectionTop < window.innerHeight / 2 ? sectionTop : 64;
      const availableHeight = window.innerHeight - visibleTop - summaryHeight - 100;
      const availableWidth = container.clientWidth;
      setPresentationHeight(Math.round(Math.min(Math.max(160, Math.min(520, availableHeight, availableWidth * 0.52)) * 2.00376, availableWidth * 0.6)));
    };
    resize();
    const observer = new ResizeObserver(resize);
    if (summary) observer.observe(summary);
    observer.observe(container);
    window.addEventListener('resize', resize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [presentationMode, chartZoom]);

  const uniqueParticipants = new Set(
    question.answers.map((answer) => answer.participantsAnswersId),
  ).size;

  const actualParticipantCount = participantCount ?? uniqueParticipants;
  const shouldHideData = Boolean(privacyMessage) || (!privacyEvaluated && !isShareableLink && actualParticipantCount < 3);

  const { rows, totalAnswers } = computePieDistributionRows({
    options: question.options,
    answers: question.answers,
    colorScheme,
  });

  const handleCreateGroupAnalysis = () => {
    onCreateGroupAnalysis?.(question.id);
  };

  if (indicators) {
    return (
      <IndicatorComponent
        chartZoom={chartZoom}
        question={question}
        groupName={groupName}
        isShareableLink={isShareableLink}
        privacyMessage={privacyMessage}
        privacyEvaluated={privacyEvaluated}
        participantCount={actualParticipantCount}
      />
    );
  }

  if (shouldHideData) {
    return (
      <Box>
        {groupName && (
          <SText textAlign="center" fontWeight="bold" fontSize={presentationMode ? 24 : 18} mb={2}>
            {groupName}
          </SText>
        )}
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          height={200}
          color="text.secondary"
          textAlign="center"
          px={2}
        >
          <Typography variant="body1" color="warning.main" fontWeight={500}>
            🔒 Dados Protegidos
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            {privacyMessage ?? 'Para preservar a privacidade, os gráficos de setores com menos de 3 respostas não são exibidos.'}
          </Typography>
        </Box>
      </Box>
    );
  }

  if (rows.length === 0) {
    return (
      <Box>
        {groupName && (
          <SText textAlign="center" fontWeight="bold" fontSize={presentationMode ? 24 : 18}>
            {groupName}
          </SText>
        )}
        {!hideQuestionText && (
          <Box mb={2}>
            <HtmlContentRenderer
              useThemeTextColor
              content={question.details.text}
            />
          </Box>
        )}
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          height={200}
          color="text.secondary"
        >
          Nenhuma resposta encontrada
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <SFlex justifyContent="space-between" alignItems="center" mb={8}>
        {groupName && (
          <SText
            textAlign={'center'}
            width="100%"
            fontWeight="bold"
            fontSize={presentationMode ? 24 : 18}
          >
            {groupName}
          </SText>
        )}
        {onCreateGroupAnalysis && (
          <Tooltip title="Criar análise por grupos desta pergunta">
            <IconButton
              onClick={handleCreateGroupAnalysis}
              size="small"
              sx={{
                ml: 2,
                mt: -2,
                color: 'primary.main',
                '&:hover': {
                  backgroundColor: 'primary.light',
                  color: 'white',
                },
              }}
            >
              <AnalyticsIcon />
            </IconButton>
          </Tooltip>
        )}
        {!hideQuestionText && (
          <Box flex={1}>
            <HtmlContentRenderer
              useThemeTextColor
              content={question.details.text}
            />
          </Box>
        )}
      </SFlex>
      <Box
        ref={chartContainerRef}
        sx={presentationMode ? { paddingBlock: `${(presentationHeight / 1.15) * 0.125}px` } : undefined}
        width="100%"
        maxWidth={presentationMode || chartZoom > 0 ? '100%' : chartType === 'bar' ? '100%' : 760}
        mx="auto"
      >
        <FormChartDistributionView
          presentationMode={presentationMode}
          height={presentationMode ? presentationHeight : 280 + (Math.max(280, presentationHeight) - 280) * chartZoom / 100}
          enlargedLayout={presentationMode || chartZoom > 0}
          chartZoom={chartZoom}
          barLabelFontSize={presentationMode ? 26 : 15 + 10 * chartZoom / 100}
          rows={rows}
          totalAnswers={totalAnswers}
          chartType={chartType}
        />
      </Box>
    </Box>
  );
};
