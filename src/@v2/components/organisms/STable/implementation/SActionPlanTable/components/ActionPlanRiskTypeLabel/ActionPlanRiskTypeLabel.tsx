import { Box } from '@mui/material';
import STooltip from '@v2/components/atoms/STooltip/STooltip';
import { RiskTypeEnum } from '@v2/models/security/enums/risk-type.enum';
import { riskTypeEnumTranslation } from '@v2/models/security/translations/risk-type.translation';

export function ActionPlanRiskTypeLabel({
  type,
  subTypes,
}: {
  type: RiskTypeEnum;
  subTypes?: { name: string }[];
}) {
  const psychosocial = subTypes?.some((item) => item.name === 'Psicossociais');
  const abbreviation = psychosocial ? 'PSIC' : type;
  const description = psychosocial
    ? 'Psicossocial'
    : riskTypeEnumTranslation[type];
  return (
    <STooltip title={description} placement="top" minLength={0}>
      <Box
        component="span"
        tabIndex={0}
        aria-label={description}
        sx={{
          fontSize: 10,
          fontWeight: 600,
          lineHeight: 1,
          color: 'text.secondary',
          writingMode: 'vertical-rl',
          transform: 'rotate(180deg)',
          whiteSpace: 'nowrap',
          flexShrink: 0,
          alignSelf: 'center',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 2,
          },
        }}
      >
        {abbreviation}
      </Box>
    </STooltip>
  );
}
