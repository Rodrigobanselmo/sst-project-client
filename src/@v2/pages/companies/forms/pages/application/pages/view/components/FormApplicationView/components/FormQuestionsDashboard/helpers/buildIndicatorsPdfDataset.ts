import { resultPrivacyDecision, type ResultPrivacyContext } from '@v2/models/form/helpers/result-privacy-policy';
import { filterIndicatorAnswers, questionPrivacyMessage } from './filterIndicatorAnswers';
import type {
  CopsoqLongDimensionView,
  IndicatorLevels,
} from './buildCopsoqLongDimensionView';
import { FormQuestionTypeEnum } from '@v2/models/form/enums/form-question-type.enum';
import { FormAnswerBrowseModel } from '@v2/models/form/models/form-questions-answers/form-answer-browse.model';
import { FormQuestionsAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-questions-answers-browse.model';

import { calculateFormIndicatorFromQuestions } from './calculate-form-indicator.util';
import {
  buildExecutiveIndicatorsDistribution,
  type ExecutiveIndicatorsDistribution,
} from './buildExecutiveIndicatorsDistribution.util';
import {
  DEFAULT_FORM_CHART_TYPE,
  type FormChartType,
} from './form-chart-type.types';
import {
  buildParticipantGroupingForIndicatorsPdf,
  type HierarchyGroupForIndicators,
  type ParticipantGroupForIndicators,
} from './buildParticipantGroupsForIndicators';

type QuestionForIndicator = {
  id: string;
  groupId: string;
  groupName: string;
  details: { id: string; text: string; type: FormQuestionTypeEnum };
  options: { id: string; text: string; value?: number; order: number }[];
  privacyMessage?: string;
  answers: FormAnswerBrowseModel[];
};

type QuestionWithParticipantGroups = Omit<QuestionForIndicator, 'answers'> & {
  participantGroupData: Array<{
    groupId: string;
    groupName: string;
    participantCount: number;
    question: QuestionForIndicator;
  }>;
};

export type IndicatorRowPdf = {
  participantGroupId: string;
  participantGroupName: string;
  participantCount: number;
  score: number;
  percentage: number;
  hasValidAnswers: boolean;
  privacyMessage?: string;
  shouldHideData: boolean; // Privacy protection: hide if <3 responses and not shareable link
};

export type IndicatorsPdfDataset = {
  /** Alinhado ao toggle da aba Indicadores: só categorias vs categorias + perguntas. */
  showOnlyGroupIndicators: boolean;
  executiveDistribution: ExecutiveIndicatorsDistribution;
  executiveDistributionChartType: FormChartType;
  /** Diagnóstico narrativo salvo para o mesmo scope do PDF (quando DONE). */
  narrativeDiagnosticMarkdown?: string | null;
  isShareableLink: boolean; // Whether this is a shareable link (affects privacy hiding)
  grouping:
    | { active: false }
    | { active: true; questionId: string; questionLabel: string };
  participantGroups: Array<{
    id: string;
    name: string;
    participantCount: number;
  }>;
  formGroups: Array<{
    groupId: string;
    groupName: string;
    depth?: 1;
    hideGroup?: boolean;
    indicators: IndicatorRowPdf[];
    questions?: Array<{
      questionId: string;
      questionLabel: string;
      indicators: IndicatorRowPdf[];
    }>;
  }>;
};

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>?/g, '').trim();
}

const buildQuestionsWithOptions = (
  groups: FormQuestionsAnswersBrowseModel['results'],
  filteredParticipantIds?: Set<string> | null,
  partialResults = false,
  privacyContext?: ResultPrivacyContext,
  privacyGroupId?: string,
): QuestionForIndicator[] => {
  return groups.flatMap((group) =>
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
        id: question.id,
        groupId: group.id,
        groupName: group.name,
        details: question.details,
        options: question.options.map((option) => ({
          ...option,
          value: option.value ? 6 - option.value : option.value,
        })),
        privacyMessage: privacyContext ? questionPrivacyMessage(question.answers, filteredParticipantIds, new Set(question.options.map(({id}) => id)), privacyContext, privacyGroupId) : undefined,
        answers: filterIndicatorAnswers(
          question.answers,
          filteredParticipantIds,
          new Set(question.options.map(({ id }) => id)),
          privacyContext ? {kind: 'indicator', context: privacyContext, groupId: privacyGroupId} : undefined,
        ),
      })),
  );
};

const calculateIndicatorForQuestions = (
  questions: QuestionWithParticipantGroups[],
  participantGroupId?: string,
) => {
  const questionsToAggregate = questions.flatMap((questionData) => {
    const scopedQuestions = participantGroupId
      ? ([
          questionData.participantGroupData.find(
            (pg) => pg.groupId === participantGroupId,
          )?.question,
        ].filter(Boolean) as QuestionForIndicator[])
      : questionData.participantGroupData.map((pg) => pg.question);

    return scopedQuestions.map((question) => ({
      answers: question.answers,
      options: questionData.options,
    }));
  });

  return calculateFormIndicatorFromQuestions(questionsToAggregate);
};

type BuildIndicatorsPdfDatasetParams = {
  formQuestionsAnswers: FormQuestionsAnswersBrowseModel;
  partialResults?: boolean;
  selectedGroupingQuestionId: string | null;
  showOnlyGroupIndicators: boolean;
  executiveDistributionChartType?: FormChartType;
  narrativeDiagnosticMarkdown?: string | null;
  isShareableLink: boolean;
  /** Mesmos grupos hierárquicos da tela (opcional; default []). */
  hierarchyGroups?: HierarchyGroupForIndicators[];
  /**
   * Quando o agrupamento por identificação está ativo, restringe quais grupos entram no PDF.
   * `undefined` = todos os grupos (comportamento anterior). Não altera cálculo por resposta.
   */
  visibleParticipantGroupIds?: string[];
  /** Visão consolidada: agrupamento já resolvido fora do fluxo por aplicação. */
  participantGroupingOverride?: {
    grouping: IndicatorsPdfDataset['grouping'];
    participantGroups: ParticipantGroupForIndicators[];
  };
};

export function buildIndicatorsPdfDataset(
  params: BuildIndicatorsPdfDatasetParams,
): IndicatorsPdfDataset {
  const {
    formQuestionsAnswers,
    selectedGroupingQuestionId,
    showOnlyGroupIndicators,
    executiveDistributionChartType = DEFAULT_FORM_CHART_TYPE,
    narrativeDiagnosticMarkdown = null,
    isShareableLink,
    partialResults,
    hierarchyGroups = [],
    visibleParticipantGroupIds,
    participantGroupingOverride,
  } = params;

  if (!formQuestionsAnswers || !Array.isArray(formQuestionsAnswers.results)) {
    throw new Error(
      'Invalid formQuestionsAnswers payload: missing results array',
    );
  }

  let { grouping, participantGroups } = participantGroupingOverride
    ? participantGroupingOverride
    : buildParticipantGroupingForIndicatorsPdf({
        formQuestionsAnswers,
        selectedGroupingQuestionId,
        hierarchyGroups,
      });

  if (grouping.active && visibleParticipantGroupIds !== undefined) {
    const allow = new Set(visibleParticipantGroupIds);
    participantGroups = participantGroups.filter((g) => allow.has(g.id));
  }

  const generalGroups = formQuestionsAnswers.results.filter(
    (group) => !group.identifier,
  );

  const generalQuestionsArrays = participantGroups.map((group) => ({
    groupId: group.id,
    groupName: group.name,
    participantCount: group.participantIds.size,
    questions: buildQuestionsWithOptions(generalGroups, group.participantIds, partialResults, formQuestionsAnswers?.privacyContext, group.id),
  }));

  const allQuestions = new Map<string, QuestionWithParticipantGroups>();

  generalQuestionsArrays.forEach((participantGroup) => {
    participantGroup.questions.forEach((question) => {
      const key = `${question.groupId}-${question.id}`;
      if (!allQuestions.has(key)) {
        allQuestions.set(key, {
          id: question.id,
          groupId: question.groupId,
          groupName: question.groupName,
          details: question.details,
          options: question.options,
          participantGroupData: [],
        });
      }

      allQuestions.get(key)!.participantGroupData.push({
        groupId: participantGroup.groupId,
        groupName: participantGroup.groupName,
        participantCount: participantGroup.participantCount,
        question,
      });
    });
  });

  const questionsByFormGroup = Array.from(allQuestions.values()).reduce(
    (acc, questionData) => {
      const groupKey = questionData.groupId;
      if (!acc[groupKey]) {
        acc[groupKey] = {
          groupId: questionData.groupId,
          groupName: questionData.groupName,
          questions: [] as QuestionWithParticipantGroups[],
        };
      }
      acc[groupKey].questions.push(questionData);
      return acc;
    },
    {} as Record<
      string,
      {
        groupId: string;
        groupName: string;
        questions: QuestionWithParticipantGroups[];
      }
    >,
  );

  const hasMultipleParticipantGroups =
    grouping.active && participantGroups.length > 1;

  const formGroups = Object.values(questionsByFormGroup).map((fg) => {
    const indicators = (
      hasMultipleParticipantGroups ? participantGroups : [participantGroups[0]]
    ).map((pg) => {
      const { score, percentage, hasValidAnswers } =
        calculateIndicatorForQuestions(
          fg.questions,
          hasMultipleParticipantGroups ? pg.id : undefined,
        );
      const participantCount = pg.participantIds.size;
      const shouldHideData = formQuestionsAnswers?.privacyContext ? resultPrivacyDecision({kind: 'indicator', respondents: participantCount, employees: pg.id === 'all' ? formQuestionsAnswers.privacyContext.campaignPopulation : formQuestionsAnswers.privacyContext.populationByGroupId[pg.id], identityProtected: formQuestionsAnswers.privacyContext.identityProtected}).protected : !isShareableLink && participantCount < 3;
      return {
        participantGroupId: pg.id,
        participantGroupName: pg.name,
        participantCount,
        score,
        percentage,
        hasValidAnswers,
        privacyMessage: formQuestionsAnswers?.privacyContext ? resultPrivacyDecision({kind: 'indicator', respondents: participantCount, employees: pg.id === 'all' ? formQuestionsAnswers.privacyContext.campaignPopulation : formQuestionsAnswers.privacyContext.populationByGroupId[pg.id], identityProtected: formQuestionsAnswers.privacyContext.identityProtected}).message : undefined,
        shouldHideData,
      };
    });

    const questions = showOnlyGroupIndicators
      ? undefined
      : fg.questions.map((q) => ({
          questionId: q.id,
          questionLabel: stripHtml(q.details.text),
          indicators: (hasMultipleParticipantGroups
            ? participantGroups
            : [participantGroups[0]]
          ).map((pg) => {
            const { score, percentage, hasValidAnswers } =
              calculateIndicatorForQuestions(
                [q],
                hasMultipleParticipantGroups ? pg.id : undefined,
              );
            const participantCount = pg.participantIds.size;
            const privacyMessage = q.participantGroupData.find(p => p.groupId === pg.id)?.question.privacyMessage;
            const shouldHideData = formQuestionsAnswers?.privacyContext ? Boolean(privacyMessage) : !isShareableLink && participantCount < 3;
            return {
              participantGroupId: pg.id,
              participantGroupName: pg.name,
              participantCount,
              score,
              percentage,
              hasValidAnswers,
              privacyMessage,
        shouldHideData,
            };
          }),
        }));

    return {
      groupId: fg.groupId,
      groupName: fg.groupName,
      indicators,
      ...(questions ? { questions } : {}),
    };
  });

  const executiveDistribution = buildExecutiveIndicatorsDistribution({
    formGroups,
    showOnlyGroupIndicators,
  });

  return {
    showOnlyGroupIndicators,
    executiveDistribution,
    executiveDistributionChartType,
    narrativeDiagnosticMarkdown,
    isShareableLink,
    grouping,
    participantGroups: participantGroups.map((pg) => ({
      id: pg.id,
      name: pg.name,
      participantCount: pg.participantIds.size,
    })),
    formGroups,
  };
}

export function buildIndicatorsPresentation(
  params: BuildIndicatorsPdfDatasetParams,
  dimensionView: CopsoqLongDimensionView | null | undefined,
  levels: IndicatorLevels,
): IndicatorsPdfDataset {
  if (!dimensionView) return buildIndicatorsPdfDataset(params);

  const scaleData = buildIndicatorsPdfDataset({
    ...params,
    formQuestionsAnswers: dimensionView.scaleResults
      ? { ...params.formQuestionsAnswers, results: dimensionView.scaleResults }
      : params.formQuestionsAnswers,
    showOnlyGroupIndicators:
      params.showOnlyGroupIndicators || levels.dimensions,
  });
  const dimensionData = levels.dimensions
    ? buildIndicatorsPdfDataset({
        ...params,
        formQuestionsAnswers: dimensionView,
      })
    : null;

  const formGroups = levels.scales
    ? scaleData.formGroups.flatMap((scale) => [
        scale,
        ...(dimensionData?.formGroups ?? [])
          .filter(
            (dimension) =>
              dimensionView.parentGroupIds[dimension.groupId] === scale.groupId,
          )
          .map((dimension) => ({ ...dimension, depth: 1 as const })),
      ])
    : (dimensionData?.formGroups ??
      scaleData.formGroups.map((group) => ({
        ...group,
        hideGroup: true,
        indicators: [],
      })));

  return {
    ...scaleData,
    showOnlyGroupIndicators: params.showOnlyGroupIndicators,
    formGroups,
    executiveDistribution: buildExecutiveIndicatorsDistribution({
      formGroups,
      showOnlyGroupIndicators: params.showOnlyGroupIndicators,
    }),
  };
}
