import { useState, type ReactNode } from 'react';
import ChecklistOutlinedIcon from '@mui/icons-material/ChecklistOutlined';
import { Box, Typography } from '@mui/material';
import { SToolbarAccordion } from '@v2/components/organisms/SToolbarAccordion/SToolbarAccordion';

export function RiskAiAnalysisSection({ children, renderGenerationControls, configurationAction }: {
  configurationAction?: ReactNode;
  children: (generationControls: ReactNode) => ReactNode;
  renderGenerationControls: (compact: boolean) => ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Box sx={{ mb: 12 }}>
      <SToolbarAccordion
        title="Sugerir fontes geradoras e recomendações com IA"
        icon={<ChecklistOutlinedIcon sx={{ fontSize: 24 }} />}
        expanded={expanded}
        onExpandedChange={setExpanded}
        commands={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {!expanded && <Box role="group" aria-label="Sugerir por nível de risco" sx={{
              display: 'flex', gap: 4,
              animation: 'riskControlsAppear 180ms ease-out',
              '@keyframes riskControlsAppear': { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}>{renderGenerationControls(true)}</Box>}
            {!expanded && configurationAction && <Box role="separator" aria-orientation="vertical" sx={{ height: 24, borderLeft: '1px solid', borderColor: 'text.secondary', mx: 3, flexShrink: 0, alignSelf: 'center' }} />}
            {configurationAction}
          </Box>
        }
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', px: 12, pt: 6, pb: 8 }}>
          <Typography color="text.primary" sx={{ width: '100%', fontSize: 16, lineHeight: 1.5, mb: 4 }}>
            Com base nas respostas do recorte selecionado, a IA sugere fontes geradoras e recomendações do catálogo para avaliação profissional.
          </Typography>
          {children(expanded ? renderGenerationControls(false) : null)}
        </Box>
      </SToolbarAccordion>
    </Box>
  );
}
