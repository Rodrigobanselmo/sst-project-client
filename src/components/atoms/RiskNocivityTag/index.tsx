import { Box } from '@mui/material';
import STooltip from 'components/atoms/STooltip';
import { riskNocivityCode, RiskNocivitySource } from 'core/utils/risk-nocivity';

export function RiskNocivityTag({ risk }: { risk: RiskNocivitySource }) {
  const code = riskNocivityCode(risk);
  if (!code) return null;

  return (
    <STooltip title={'Agente nocivo previdenciário · eSocial ' + code}>
      <Box
        component="span"
        aria-label="Agente nocivo previdenciário"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          flexShrink: 0,
          whiteSpace: 'nowrap',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '999px',
          bgcolor: 'action.hover',
          color: 'text.primary',
          px: 4,
          py: 1,
          fontSize: 11,
          fontWeight: 500,
          lineHeight: 1.4,
        }}
      >
        Nocivo
      </Box>
    </STooltip>
  );
}
