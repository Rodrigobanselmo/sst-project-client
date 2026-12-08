// Shared neutral color; hierarchy below the type is conveyed only by thickness.
export const aiRiskHierarchyLineColor = 'divider';

/** Disclosure controls follow the reading order: right when closed, down when open. */
export const aiRiskAccordionSummarySx = {
  flexDirection: 'row-reverse',
  gap: '8px',
  '& .MuiAccordionSummary-expandIconWrapper': {
    transform: 'rotate(0deg)',
    color: 'text.primary',
    '&.Mui-expanded': { transform: 'rotate(90deg)' },
  },
  '& .MuiAccordionSummary-content': { minWidth: 0 },
} as const;
