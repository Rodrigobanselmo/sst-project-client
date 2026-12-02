/** Local visual treatment for non-risk controls. Keep risk grading colors separate. */
export const neutralRiskTagSx = {
  display: 'inline-flex',
  width: 'fit-content',
  maxWidth: '100%',
  borderRadius: '999px',
  borderColor: 'divider',
  backgroundColor: 'transparent',
  boxShadow: 'none',
  color: 'text.main',
  '& .text_main': { color: 'text.main' },
  '&:hover': { backgroundColor: 'action.hover', borderColor: 'text.secondary' },
  '&:active': { backgroundColor: 'action.selected' },
};
