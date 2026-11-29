import React from 'react';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import { Box } from '@mui/material';
import SText from 'components/atoms/SText';
import { SAccordion } from '@v2/components/organisms/SAccordion/SAccordion';

export function CompanySettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Box component="section" sx={{ mt: 6 }}>
      <SAccordion
        defaultExpanded={false}
        expandIcon={<ArrowRightIcon fontSize="small" />}
        title={
          <SText
            component="h3"
            color="text.primary"
            fontSize={16}
            fontWeight={600}
          >
            {title}
          </SText>
        }
        subtitle={
          <SText color="text.secondary" fontSize={13}>
            {description}
          </SText>
        }
        accordionProps={{
          sx: {
            boxShadow: 'none',
            border: 0,
            backgroundColor: 'transparent',
            '&::before': { display: 'none' },
            '&.Mui-expanded': { m: 0 },
            '& > .MuiAccordionSummary-root': {
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '999px',
              px: 6,
              minHeight: 64,
              '&.Mui-expanded': {
                minHeight: 64,
                backgroundColor: 'action.hover',
              },
            },
            '& > .MuiAccordionSummary-root > .MuiAccordionSummary-expandIconWrapper':
              {
                order: -1,
                mr: 4,
                color: 'text.primary',
                transform: 'rotate(0deg)',
                '&.Mui-expanded': { transform: 'rotate(90deg)' },
              },
            '& .MuiAccordionSummary-content, & .MuiAccordionSummary-content.Mui-expanded':
              { my: 4, minWidth: 0 },
          },
        }}
      >
        <Box sx={{ p: { xs: 4, sm: 8 } }}>{children}</Box>
      </SAccordion>
    </Box>
  );
}
