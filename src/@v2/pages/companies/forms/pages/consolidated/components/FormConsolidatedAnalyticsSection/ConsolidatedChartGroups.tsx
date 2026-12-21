import { ConsolidatedFormGroupIndicator } from './ConsolidatedFormGroupIndicator';
import { Box } from '@mui/material';
import LayersOutlined from '@mui/icons-material/LayersOutlined';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { SAccordion } from '@v2/components/organisms/SAccordion/SAccordion';
import { SAccordionBody } from '@v2/components/organisms/SAccordion/components/SAccordionBody/SAccordionBody';
import { FormQuestionPieChart } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/components/FormQuestionPieChart/FormQuestionPieChart';
import { formAccordionNavigationSx } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/form-accordion-navigation.styles';
import type { CopsoqLongDimensionView } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/helpers/buildCopsoqLongDimensionView';
import type { FormChartType } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/components/FormQuestionsDashboard/helpers/form-chart-type.types';
import { buildConsolidatedChartQuestions } from '@v2/models/enterprise/company-group/consolidated-view-analytics.helpers';

type Question = ReturnType<typeof buildConsolidatedChartQuestions>[number];
const accordionProps = {
  sx: {
    ...formAccordionNavigationSx,
    border: 0,
    boxShadow: 'none',
    backgroundColor: 'transparent',
    '&::before': { display: 'none' },
    '& > .MuiAccordionSummary-root': { gap: 4 },
    '& > .MuiAccordionSummary-root .MuiAccordionSummary-content': {
      gap: 4,
      minWidth: 0,
    },
    '& > .MuiAccordionSummary-root .MuiTypography-h5': {
      fontSize: 20,
      fontWeight: 600,
    },
  },
};
export function ConsolidatedChartGroups({
  questions,
  hierarchy,
  chartType,
  chartZoom,
  participantCount,
  indicators = false,
  showOnlyGroupIndicators = false,
}: {
  questions: Question[];
  hierarchy: CopsoqLongDimensionView | null;
  chartType: FormChartType;
  chartZoom: number;
  participantCount: number;
  indicators?: boolean;
  showOnlyGroupIndicators?: boolean;
}) {
  const groups = new Map<string, { name: string; questions: Question[] }>();
  for (const question of questions) {
    const group = groups.get(question.groupId) ?? {
      name: question.groupName,
      questions: [],
    };
    group.questions.push(question);
    groups.set(question.groupId, group);
  }
  const renderQuestions = (items: Question[]) =>
    items.map((question) => (
      <Box key={question.id} sx={{ pl: { xs: 3, sm: 8 }, py: 4, minWidth: 0 }}>
        <FormQuestionPieChart
          indicators={indicators}
          question={question}
          colorScheme="general"
          chartType={chartType}
          chartZoom={chartZoom}
          isShareableLink={false}
          participantCount={participantCount}
        />
      </Box>
    ));
  return (
    <>
      {Array.from(groups, ([id, group]) => {
        const dimensions =
          hierarchy?.results.filter(
            (dimension) =>
              !dimension.identifier &&
              hierarchy.parentGroupIds[dimension.id] === id,
          ) ?? [];
        return (
          <SAccordion
            key={id}
            accordionProps={accordionProps}
            defaultExpanded
            color="text.primary"
            expandIcon={<ChevronRight fontSize="small" />}
            icon={<LayersOutlined />}
            title={group.name}
          >
            <SAccordionBody>
              <Box sx={{ pl: { xs: 3, sm: 12 }, minWidth: 0 }}>
                {indicators && showOnlyGroupIndicators ? (
                  <ConsolidatedFormGroupIndicator
                    questions={group.questions}
                    participantCount={participantCount}
                  />
                ) : dimensions.length ? (
                  dimensions.map((dimension) => {
                    const ids = new Set(
                      dimension.questions.map((question) => question.id),
                    );
                    const items = group.questions.filter((question) =>
                      ids.has(question.id),
                    );
                    if (!items.length) return null;
                    return (
                      <SAccordion
                        key={dimension.id}
                        accordionProps={accordionProps}
                        defaultExpanded
                        color="text.primary"
                        expandIcon={<ChevronRight fontSize="small" />}
                        icon={<LayersOutlined />}
                        title={dimension.name}
                      >
                        <SAccordionBody>
                          {renderQuestions(items)}
                        </SAccordionBody>
                      </SAccordion>
                    );
                  })
                ) : (
                  renderQuestions(group.questions)
                )}
              </Box>
            </SAccordionBody>
          </SAccordion>
        );
      })}
    </>
  );
}
