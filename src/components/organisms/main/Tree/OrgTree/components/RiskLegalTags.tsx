import { Box } from '@mui/material';
import STooltip from 'components/atoms/STooltip';
import type { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { riskLegalTags } from 'core/utils/risk-legal-tags';

export function RiskLegalTags({ risk }: { risk: IRiskFactors }) {
  const tags = riskLegalTags(risk);
  if (!tags.length) return null;
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 2,
        ml: 3,
      }}
    >
      {tags.map((label) => (
        <STooltip
          key={label}
          title="Vínculo normativo do cadastro. A conclusão depende das condições avaliadas."
        >
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '999px',
              px: 4,
              py: 1,
              fontSize: 10,
              lineHeight: 1.4,
              fontWeight: 400,
              color: 'text.secondary',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </Box>
        </STooltip>
      ))}
    </Box>
  );
}
