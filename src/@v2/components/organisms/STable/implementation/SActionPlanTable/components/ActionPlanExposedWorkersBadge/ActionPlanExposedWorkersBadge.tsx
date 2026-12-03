import { alpha, useTheme } from '@mui/material';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import {
  populationPriorityColors,
  populationPriorityLabels,
} from '../../helpers/population-priority-presentation';
import { PopulationPriorityEnum } from '../../helpers/compute-population-priority.helper';

export const ActionPlanExposedWorkersBadge = ({
  count,
  priority,
}: {
  count: number;
  priority?: PopulationPriorityEnum | null;
}) => {
  const theme = useTheme();
  const { color, borderColor } = populationPriorityColors(theme, priority);

  return (
    <SFlex
      center
      borderRadius="999px"
      p="1px 6px"
      border="1px solid"
      borderColor={borderColor}
      bgcolor={alpha(color, 0.06)}
      flexDirection="row"
      flexWrap="nowrap"
      gap="5px"
      minHeight="22px"
      sx={{ whiteSpace: 'nowrap', boxSizing: 'border-box' }}
    >
      <SText
        fontSize={12}
        fontWeight={priority === PopulationPriorityEnum.HIGH ? 700 : 500}
        color={color}
      >
        {count}
      </SText>
      {priority && (
        <SText fontSize={11} fontWeight={600} color={color}>
          {populationPriorityLabels[priority]}
        </SText>
      )}
    </SFlex>
  );
};
