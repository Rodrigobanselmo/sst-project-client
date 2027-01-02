import type { Theme } from '@mui/material/styles';

// An inset outline keeps the plot scale and connector positions unchanged.
export const heatPlotFrame = {
  bgcolor: 'transparent',
  outline: ({ palette }: Theme) => '1px solid ' + palette.divider,
  outlineOffset: '-1px',
  borderRadius: 2,
};

// Keep column headings accessible in stacked tables. MUI treats numeric 1 as 100%.
export const responsiveTableHead = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
} as const;

// Shared panel layout. Keep the connector gutter outside this container.
const panelStyles = {
  containerType: 'inline-size',
  fontVariantNumeric: 'tabular-nums',
  '& [data-heat-target]': { minWidth: 0, scrollMarginBlock: '12px' },
  '& [data-heat-target="0"]': { fontSize: 14, fontWeight: 700 },
  '& [data-heat-target="0"] > .MuiTypography-root': {
    fontSize: 14,
    fontWeight: 700,
  },
  '& .MuiFormHelperText-root, & .MuiTypography-caption': {
    typography: 'body2',
    color: 'text.secondary',
    lineHeight: 1.5,
  },
  '& .MuiFormHelperText-root.Mui-error': { color: 'error.main' },
  '& details': { mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' },
  '& summary': { minHeight: 36, alignItems: 'center' },
  '& .MuiAlert-message': { minWidth: 0, overflowWrap: 'anywhere' },
  '& .MuiAlert-root': { color: 'text.primary' },
  '& :is(button,summary,[tabindex="0"],input):focus-visible': {
    outline: '2px solid',
    outlineColor: 'text.primary',
    outlineOffset: 2,
    borderRadius: 1,
  },
} as const;
export const resultStyles = {
  ...panelStyles,
  color: 'text.primary',
  '& [data-heat-target="0"]': { fontWeight: 400, gap: 1 },
  '& [data-heat-target="0"] > .MuiTypography-root': {
    color: 'text.primary',
    lineHeight: 1.5,
  },
  '& [data-heat-target="0"] > :first-child': {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
  },
  '& [data-heat-target="0"] > :first-child::before': {
    content: '""',
    width: 8,
    height: 8,
    borderRadius: '50%',
    backgroundColor: 'text.secondary',
    flexShrink: 0,
  },
  '& [data-result-state="Disponível"] > :first-child::before': {
    backgroundColor: 'success.main',
  },
  '& :is([data-result-state="Preliminar"],[data-result-state="Pendente"],[data-result-state="Inconclusivo"]) > :first-child::before':
    { backgroundColor: 'warning.main' },
  '& [data-heat-target] > h3': { fontWeight: 700, mb: 1 },
  '& summary, & summary svg, & table, & figure, & dl': {
    color: 'text.primary',
  },
  '& table thead': { bgcolor: 'action.hover' },
  '& table tbody tr:is(:hover,:focus-within)': { bgcolor: 'action.hover' },
  '& table [tabindex="0"]': {
    cursor: 'help',
    textDecoration: 'underline dotted',
    textUnderlineOffset: '3px',
  },
  '& :is(a,summary,button,[tabindex="0"]):focus-visible': {
    outline: '2px solid currentColor',
    outlineOffset: -2,
  },
  '& dl > div': { py: 2 },
  '& figure': { py: 3 },
  '@container (max-width: 540px)': {
    '& table[data-calculation]': {
      '& thead': responsiveTableHead,
      '& tbody, & tr': { display: 'block' },
      '& tr + tr': { mt: 3 },
      '& td': {
        display: 'flex',
        justifyContent: 'space-between',
        gap: 3,
        px: 1,
      },
      '& td::before': {
        content: 'attr(data-label)',
        textAlign: 'left',
        fontWeight: 500,
      },
    },
    '& dl > div': { gap: 1 },
    '& dl dd': { maxWidth: '100%' },
  },
} as const;
export const technicalStyles = {
  ...panelStyles,
  color: 'text.primary',
  '& [data-heat-target="0"], & summary, & summary svg, & .MuiSelect-icon': {
    color: 'text.primary',
  },
  '& [data-heat-target] > h3': { fontWeight: 700, mb: 1 },
  '& [data-heat-target] .MuiStack-root': { minWidth: 0 },
  '& button[aria-expanded][aria-label]:not(.MuiButtonBase-root)': {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 30,
    minHeight: 30,
    color: 'text.primary',
    '&:hover': { bgcolor: 'action.hover', borderRadius: 1 },
  },
  '& :is(a,[role="combobox"]):focus-visible': {
    outline: '2px solid currentColor',
    outlineOffset: 2,
  },
  '& .MuiSelect-select': {
    whiteSpace: 'normal',
    overflowWrap: 'anywhere',
    color: 'text.primary',
    minHeight: 24,
  },
  '& .MuiFormControlLabel-root': { mr: 0, minWidth: 0 },
} as const;
export const collectionStyles = {
  ...panelStyles,
  '& table input:focus-visible': { outlineOffset: '-2px' },
  '& table th': { bgcolor: 'action.hover', color: 'text.primary' },
  '& table tr:focus-within': { bgcolor: 'action.hover' },
  '& .MuiSelect-select': { whiteSpace: 'normal', overflowWrap: 'anywhere' },
  '@container (max-width: 510px)': {
    '& table[data-readings]': {
      '& thead': responsiveTableHead,
      '& tbody': { display: 'grid', gap: 3 },
      '& tbody tr': {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(min(90px,100%),1fr))',
        gap: 2,
        borderBottom: 1,
        borderColor: 'divider',
        pb: 2,
      },
      '& tbody td': {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        height: 'auto',
        minWidth: 0,
        whiteSpace: 'normal',
        border: 0,
        p: 1,
        textAlign: 'left',
      },
      '& td[data-label]::before': {
        content: 'attr(data-label)',
        fontWeight: 600,
        color: 'text.secondary',
        fontSize: 12,
      },
      '& td input': {
        minWidth: 0,
        textAlign: 'left',
        bgcolor: 'action.hover',
        px: 1,
      },
      '& td:empty': { display: 'none' },
    },
  },
} as const;

export const reviewStyles = {
  ...panelStyles,
  color: 'text.primary',
  '& [data-heat-target="0"]': { fontWeight: 400, fontSize: 14 },
  '& [data-heat-target="0"] > .MuiTypography-root': {
    lineHeight: 1.5,
    color: 'text.primary',
  },
  '& [data-heat-target] > h3': { fontWeight: 700, mb: 1 },
  '& summary, & summary svg, & table, & dl': { color: 'text.primary' },
  '& .MuiStack-root, & .MuiFormControl-root': { minWidth: 0 },
  '& .MuiFormControlLabel-root': { mr: 0, minWidth: 0 },
  '& .MuiFormControlLabel-label': { lineHeight: 1.5, overflowWrap: 'anywhere' },
  '& .MuiSelect-icon': { color: 'text.primary' },
  '& button.MuiButton-root': {
    minHeight: 34,
    maxWidth: '100%',
    whiteSpace: 'normal',
    height: 'auto',
    overflowWrap: 'anywhere',
  },
  '& :is(a,button,summary,textarea,[role="combobox"],[tabindex="0"]):focus-visible, & .MuiButtonBase-root.Mui-focusVisible':
    {
      outline: '2px solid',
      outlineColor: 'text.primary',
      outlineOffset: 2,
      borderRadius: 1,
    },
  '& table tbody tr:hover': { bgcolor: 'action.hover' },
  '& table[data-review-results] :is(th,td):is(:nth-child(3),:nth-child(4))': {
    textAlign: 'right',
  },
  '@container (max-width: 640px)': {
    '& table[data-review-results], & table[data-review-history]': {
      '& tbody, & tr': { display: 'block' },
      '& thead': responsiveTableHead,
      '& tbody th': {
        display: 'block',
        fontWeight: 700,
        bgcolor: 'action.hover',
        p: 2,
      },
      '& tr + tr': { mt: 3 },
      '& td': {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)',
        textAlign: 'right',
        gap: 2,
        p: 2,
      },
      '& td::before': {
        content: 'attr(data-label)',
        textAlign: 'left',
        fontWeight: 500,
        color: 'text.primary',
      },
    },
    '& table[data-review-history]::before': {
      content: 'attr(aria-label)',
      display: 'table-caption',
      textAlign: 'left',
      fontWeight: 700,
      py: 2,
    },
    '& table[data-review-history] td': {
      display: 'block',
      textAlign: 'left',
      '&::before': { display: 'block', mb: 1 },
    },
  },
} as const;
