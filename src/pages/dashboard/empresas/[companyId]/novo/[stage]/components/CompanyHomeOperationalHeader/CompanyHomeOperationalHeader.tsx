import { Box } from '@mui/material';
import { ISActionButtonProps } from 'components/atoms/SActionButton/types';
import { SActionStepCheck } from 'components/atoms/SActionStepCheck';
import SText from 'components/atoms/SText';
import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
export type CompanyHomeStepGroup = {
  group: string;
  items: ISActionButtonProps[];
};
export function CompanyHomeOperationalHeader({
  stepsActionsList,
}: {
  stepsActionsList: CompanyHomeStepGroup[];
}) {
  const visibleGroups = stepsActionsList.filter(
    (entry) => entry.items.length > 0,
  );
  const groupColumnCount = Math.max(visibleGroups.length, 1);
  const summaryText = visibleGroups
    .map(
      ({ group, items }) =>
        `${group} ${items.filter((item) => Boolean(item.count)).length}/${items.length}`,
    )
    .join(' · ');
  if (!visibleGroups.length) return null;
  return (
    <RiskEditorSection title="Progresso da empresa" description={summaryText}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            md: `repeat(${Math.min(groupColumnCount, 4)}, minmax(0, 1fr))`,
          },
          columnGap: { xs: 2, md: 4 },
          rowGap: 1.5,
          mt: 1,
          pt: 1,
          pb: 0.5,
          width: '100%',
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        {visibleGroups.map(({ group, items }) => (
          <Box key={group} minWidth={0}>
            <SText
              fontSize={11}
              fontWeight={600}
              color="text.secondary"
              lineHeight={1.2}
              mb={0.5}
            >
              {group}
            </SText>
            <Box
              component="ul"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 0.25,
                m: 0,
                p: 0,
                listStyle: 'none',
              }}
            >
              {items.map((itemProps, index) => (
                <Box component="li" key={itemProps.text} sx={{ minWidth: 0 }}>
                  <SActionStepCheck index={index} {...itemProps} />
                </Box>
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    </RiskEditorSection>
  );
}
