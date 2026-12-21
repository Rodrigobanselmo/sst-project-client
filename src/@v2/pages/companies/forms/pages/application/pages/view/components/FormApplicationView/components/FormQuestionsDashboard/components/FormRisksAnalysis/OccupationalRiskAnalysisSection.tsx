import type { ReactNode } from 'react';
import { Box, SvgIcon, Typography } from '@mui/material';
import { SToolbarAccordion } from '@v2/components/organisms/SToolbarAccordion/SToolbarAccordion';

export function OccupationalRiskAnalysisSection({
  children,
  action,
}: {
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <Box sx={{ mb: 12 }}>
      <SToolbarAccordion
        title="Análise de riscos ocupacionais por setor"
        commands={action}
        icon={
          <SvgIcon sx={{ fontSize: 24 }} viewBox="0 0 24 24">
            <rect
              x="2"
              y="2"
              width="20"
              height="20"
              rx="0.7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path
              d="M6 2v20M10 2v20M14 2v20M18 2v20M2 6h20M2 10h20M2 14h20M2 18h20"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.65"
            />
          </SvgIcon>
        }
      >
        <Box sx={{ px: { xs: 2, sm: 6 }, pt: 6, pb: 8 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 6 }}>
            Probabilidade, severidade e classificação do risco ocupacional de
            cada fator nos setores avaliados.
          </Typography>
          {children}
        </Box>
      </SToolbarAccordion>
    </Box>
  );
}
