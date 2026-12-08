import { useState, type ReactNode } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Typography,
} from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  aiRiskAccordionSummarySx,
  aiRiskHierarchyLineColor,
} from './ai-risk-accordion.styles';

/** Each section keeps its own expansion state without unmounting editable values. */
export function AiRiskDisclosure({
  title,
  children,
  defaultExpanded = true,
  collapsedSummary,
}: {
  title: string;
  icon?: ReactNode;
  defaultExpanded?: boolean;
  collapsedSummary?: ReactNode;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const hasContentDivider = [
    'Explicação',
    'Probabilidade',
    'Fonte Geradora',
    'Controles Existentes',
    'Medidas Recomendadas',
  ].includes(title);
  return (
    <Accordion
      expanded={expanded}
      onChange={(_, open) => setExpanded(open)}
      disableGutters
      elevation={0}
      sx={{
        '&&': {
          borderRadius: 0,
          backgroundColor: 'transparent',
          backgroundImage: 'none',
          border: 0,
          boxShadow: 'none',
          margin: hasContentDivider ? '6px 0' : '3px 0',
        },
        '&:before': { display: 'none' },
      }}
    >
      <AccordionSummary
        expandIcon={<ChevronRightIcon />}
        sx={{
          ...aiRiskAccordionSummarySx,
          '&&': {
            border: 0,
            borderBottom: hasContentDivider ? '1px solid' : 0,
            borderColor: aiRiskHierarchyLineColor,
            borderRadius: 0,
            backgroundColor: 'transparent',
            backgroundImage: 'none',
            boxShadow: 'none',
            minHeight: '32px',
            padding: 0,
          },
          '& .MuiAccordionSummary-expandIconWrapper': {
            ...aiRiskAccordionSummarySx[
              '& .MuiAccordionSummary-expandIconWrapper'
            ],
            color: 'text.secondary',
          },
          '& .MuiAccordionSummary-content': {
            minWidth: 0,
            my: 2,
            alignItems: 'center',
            gap: 4,
          },
        }}
      >
        <Typography
          sx={{
            color: 'text.primary',
            fontWeight: [
              'Explicação',
              'Probabilidade',
              'Fonte Geradora',
              'Controles Existentes',
              'Medidas Recomendadas',
              'Medidas de Engenharia',
              'Medidas Administrativas',
            ].includes(title)
              ? 700
              : 400,
            fontSize: '0.875rem',
            lineHeight: 1.5,
            letterSpacing: 0,
          }}
        >
          {title}
        </Typography>
        {!expanded && collapsedSummary}
      </AccordionSummary>
      <AccordionDetails
        sx={{ pt: 1, pb: 2, pr: 0, pl: { xs: '12px', sm: '32px' } }}
      >
        {children}
      </AccordionDetails>
    </Accordion>
  );
}
