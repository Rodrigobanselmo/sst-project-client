import type { ReactNode } from 'react';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box } from '@mui/material';
import { SAccordion } from '@v2/components/organisms/SAccordion/SAccordion';
import { formAccordionNavigationSx } from '../../../form-accordion-navigation.styles';

export function RiskAiAnalysisSection({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ mb: 12 }}>
      <SAccordion
        defaultExpanded={false}
        title="Gerar análise de riscos com IA"
        subtitle="Gerar e gerenciar as análises de fontes geradoras e recomendações do recorte atual."
        icon={<AutoAwesomeOutlinedIcon sx={{ fontSize: 30 }} />}
        expandIcon={<ChevronRightIcon fontSize="small" />}
        color="text.primary"
        fontWeight="600"
        accordionProps={{
          sx: {
            ...formAccordionNavigationSx,
            p: 0,
            border: 0,
            backgroundColor: 'transparent',
            boxShadow: 'none',
            '&::before': { display: 'none' },
            '& > .MuiAccordionSummary-root .MuiTypography-h5': { fontSize: 22, fontWeight: 600 },
            '&&&&&& > .MuiAccordionSummary-root.Mui-expanded': { borderTop: '2px solid', borderTopColor: 'text.secondary', borderRadius: 0 },
            '&& .MuiAccordionSummary-root': {
              minHeight: 76,
              px: 6,
              gap: 4,
              border: 0,
              borderRadius: 0,
              backgroundColor: 'transparent',
            },
            '& .MuiAccordionSummary-content': { alignItems: 'center', gap: 4 },
            '& .MuiAccordionSummary-content > :first-child': {
              width: 36, height: 36, flexShrink: 0, mr: 0,
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', px: 12, pt: 6, pb: 8 }}>
          {children}
        </Box>
      </SAccordion>
    </Box>
  );
}
