import { roundedModalSurfaceSx } from 'components/molecules/SModal/rounded-modal.styles';
import type { Theme } from '@mui/material/styles';
import { riskTypeGlassColorKey, riskTypeGlassForKeySx } from 'components/atoms/STagRisk/risk-type-glass.styles';

/** One colored surface per choice; selection is an outline, never a nested badge. */
export function riskTypeChoiceSx(theme: Theme, options: { value: string; code: string }[], compact = false) {
  return {
    ...Object.fromEntries(options.map(({ value, code }) => [
      `&& input[value=${JSON.stringify(value)}] + span`,
      {
        ...riskTypeGlassForKeySx(theme, riskTypeGlassColorKey(code) || 'grey.500'),
        borderRadius: '999px',
        fontSize: compact ? 11 : 13,
        fontWeight: 600,
        minHeight: compact ? '28px' : '36px',
        ...(compact && { px: '10px', py: '3px', lineHeight: 1.2 }),
        height: 'auto',
        whiteSpace: 'normal',
        '& > span': { minHeight: compact ? '18px' : '20px' },
      },
    ])),
    '&& input:checked + span': {
      outline: `2px solid ${theme.palette.primary.border}`,
      outlineOffset: '2px',
    },
  };
}

export const riskEditorSurfaceSx = {
  ...roundedModalSurfaceSx,
  '&&&& .MuiOutlinedInput-root': { boxShadow: 'none' },
};
