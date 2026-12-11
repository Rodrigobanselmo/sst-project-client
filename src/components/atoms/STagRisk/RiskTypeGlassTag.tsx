import { Box } from '@mui/material';
import {
  riskTypeGlassColorKey,
  riskTypeGlassForKeySx,
} from './risk-type-glass.styles';

export function RiskTypeGlassTag({
  code,
  label = code,
  vertical = false,
}: {
  code: string;
  label?: string;
  vertical?: boolean;
}) {
  return (
    <Box
      component="span"
      sx={(theme) => ({
        ...riskTypeGlassForKeySx(
          theme,
          riskTypeGlassColorKey(code) || 'grey.500',
        ),
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '999px',
        px: vertical ? '2px' : '6px',
        py: vertical ? '6px' : '2px',
        fontSize: 10,
        fontWeight: 600,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
        writingMode: vertical ? 'vertical-rl' : undefined,
        transform: vertical ? 'rotate(180deg)' : undefined,
        maxWidth: '100%',
        boxSizing: 'border-box',
      })}
    >
      {label}
    </Box>
  );
}
