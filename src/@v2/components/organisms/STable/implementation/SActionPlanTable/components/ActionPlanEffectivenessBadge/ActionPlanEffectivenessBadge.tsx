import {
  alpha,
  darken,
  getContrastRatio,
  lighten,
  useTheme,
} from '@mui/material';
import { EffectivenessStatusEnum } from '@v2/models/security/enums/effectiveness-status.enum';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import { ActionPlanBrowseResultModel } from '@v2/models/security/models/action-plan/action-plan-browse-result.model';
import { getEffectivenessDisplay } from '../../maps/action-plan-effectiveness-type-map';

export const ActionPlanEffectivenessBadge = ({
  row,
}: {
  row: ActionPlanBrowseResultModel;
}) => {
  const display = getEffectivenessDisplay(
    row.effectiveness?.status,
    row.status,
  );

  const theme = useTheme();
  const hasSemanticColor = [
    EffectivenessStatusEnum.EFFECTIVE,
    EffectivenessStatusEnum.PARTIALLY_EFFECTIVE,
    EffectivenessStatusEnum.INEFFECTIVE,
  ].includes(
    row.effectiveness?.status ?? EffectivenessStatusEnum.NOT_EVALUATED,
  );
  let color = hasSemanticColor
    ? display.schema.color
    : theme.palette.text.secondary;
  // Mantém a família de cor do estado, ajustando apenas sua legibilidade no tema.
  for (
    let step = 0;
    hasSemanticColor &&
    step < 12 &&
    getContrastRatio(color, theme.palette.background.paper) < 5.5;
    step += 1
  ) {
    color =
      theme.palette.mode === 'dark'
        ? lighten(color, 0.15)
        : darken(color, 0.15);
  }

  return (
    <SFlex
      m="auto"
      justify="center"
      align="center"
      px={4}
      py={1}
      width="fit-content"
      minWidth={95}
      sx={{
        borderRadius: '999px',
        color,
        borderColor: alpha(color, 0.55),
        backgroundColor: alpha(color, 0.08),
        borderWidth: '1px',
        borderStyle: 'solid',
      }}
    >
      <SText color="inherit" fontSize={12} lineNumber={1} title={display.label}>
        {display.label}
      </SText>
    </SFlex>
  );
};
