import { Box } from '@mui/material';

import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import STooltip from '@v2/components/atoms/STooltip/STooltip';
import { RecommendationTypeEnum } from '@v2/models/security/enums/recommendation-type.enum';
import { recommendationTypeHierarchyTooltip } from '@v2/models/security/translations/recommendation-type.translation';
import { getRecommendationTypeDisplay } from '../../maps/action-plan-recommendation-type-map';

export const ActionPlanRecommendationTypeBadge = ({
  type,
  variant = 'dot',
  size = 'sm',
}: {
  type: RecommendationTypeEnum;
  /** dot: marcador mínimo na tabela; badge: rótulo textual no modal */
  variant?: 'dot' | 'badge' | 'text';
  size?: 'sm' | 'md';
}) => {
  const display = getRecommendationTypeDisplay(type);
  const tooltip = recommendationTypeHierarchyTooltip[type];

  if (variant === 'text') {
    const abbreviation =
      type === RecommendationTypeEnum.ENG
        ? 'ENG'
        : type === RecommendationTypeEnum.EPI
          ? 'EPI'
          : type === RecommendationTypeEnum.ADM
            ? 'ADM'
            : '—';
    const description = tooltip || 'Tipo de medida não informado';
    return (
      <STooltip title={description} placement="top" minLength={0}>
        <Box
          component="span"
          tabIndex={0}
          aria-label={description}
          sx={{
            fontSize: 10,
            fontWeight: 600,
            color: 'text.secondary',
            flexShrink: 0,
            alignSelf: 'center',
            writingMode: 'vertical-rl',
            transform: 'rotate(180deg)',
            whiteSpace: 'nowrap',
            lineHeight: 1,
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

  if (variant === 'dot') {
    const dotSize = size === 'sm' ? 8 : 10;

    return (
      <STooltip title={tooltip} placement="top" minLength={0}>
        <Box
          component="span"
          aria-label={tooltip}
          sx={{
            width: dotSize,
            height: dotSize,
            minWidth: dotSize,
            borderRadius: '50%',
            bgcolor: display.borderColor,
            flexShrink: 0,
            display: 'inline-block',
            alignSelf: 'center',
          }}
        />
      </STooltip>
    );
  }

  return (
    <STooltip title={tooltip} placement="top" minLength={0}>
      <SFlex
        center
        flexShrink={0}
        px={size === 'sm' ? 3 : 4}
        py={size === 'sm' ? 0 : 1}
        width="fit-content"
        sx={{
          borderRadius: '4px',
          borderColor: display.borderColor,
          backgroundColor: display.backgroundColor,
          borderWidth: '1px',
          borderStyle: 'solid',
        }}
      >
        <SText
          color={display.color}
          fontSize={size === 'sm' ? 10 : 11}
          fontWeight={display.fontWeight}
          lineNumber={1}
        >
          {display.label}
        </SText>
      </SFlex>
    </STooltip>
  );
};
