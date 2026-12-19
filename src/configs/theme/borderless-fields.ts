import type { Theme } from '@mui/material/styles';

/** Central state policy, including legacy wrappers with local outline overrides.
 * Transparency preserves field geometry and floating-label notches. */
export function borderlessFieldRules(
  primary: string,
  error: string,
  dialogFieldBackground: string,
) {
  return {
    'body .MuiModal-root .MuiOutlinedInput-root': {
      backgroundColor: `${dialogFieldBackground} !important`,
    },
    'body .MuiModal-root .MuiOutlinedInput-root .MuiSelect-select': {
      backgroundColor: 'transparent !important',
    },
    'body .MuiOutlinedInput-root:not(.Mui-focused):not(.Mui-error) .MuiOutlinedInput-notchedOutline':
      {
        borderColor: 'transparent !important',
      },
    'body .MuiOutlinedInput-root:not(.Mui-disabled):not(.Mui-error):hover .MuiOutlinedInput-notchedOutline, body .MuiOutlinedInput-root.Mui-focused:not(.Mui-error) .MuiOutlinedInput-notchedOutline':
      {
        borderColor: `${primary} !important`,
        borderWidth: '2px !important',
        borderStyle: 'solid !important',
      },
    'body [data-header-chip-shell="true"] .MuiOutlinedInput-notchedOutline, body [data-header-chip-shell="true"] .MuiOutlinedInput-root:not(.Mui-disabled):not(.Mui-error):hover .MuiOutlinedInput-notchedOutline, body [data-header-chip-shell="true"] .MuiOutlinedInput-root.Mui-focused:not(.Mui-error) .MuiOutlinedInput-notchedOutline, body [data-header-chip-shell="true"] .MuiOutlinedInput-root.Mui-focused:not(.Mui-error):hover .MuiOutlinedInput-notchedOutline':
      {
        borderColor: 'transparent !important',
        borderWidth: '0 !important',
        borderStyle: 'none !important',
      },
    'body [data-header-chip-shell="true"] .MuiOutlinedInput-root, body [data-header-chip-shell="true"] .MuiInputBase-root':
      {
        backgroundColor: 'transparent !important',
        boxShadow: 'none !important',
      },
    'body .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline': {
      borderColor: `${error} !important`,
      borderWidth: '2px !important',
      borderStyle: 'solid !important',
    },
    'body .MuiInput-underline:not(.Mui-focused):not(.Mui-error)::before, body .MuiFilledInput-underline:not(.Mui-focused):not(.Mui-error)::before':
      {
        borderBottomColor: 'transparent !important',
      },
    'body .MuiInput-underline:not(.Mui-disabled):not(.Mui-error):hover::before, body .MuiFilledInput-underline:not(.Mui-disabled):not(.Mui-error):hover::before':
      {
        borderBottomColor: `${primary} !important`,
        borderBottomWidth: '2px !important',
      },
    'body .MuiFormLabel-root.Mui-focused:not(.Mui-error)': {
      color: `${primary} !important`,
    },
    'body .MuiInput-underline.Mui-focused:not(.Mui-error)::after, body .MuiFilledInput-underline.Mui-focused:not(.Mui-error)::after':
      {
        borderBottomColor: `${primary} !important`,
      },
    'body .MuiInput-underline.Mui-error::after, body .MuiFilledInput-underline.Mui-error::after':
      {
        borderBottomColor: `${error} !important`,
      },
  };
}

export const outlinedFieldSurface = ({ theme }: { theme: Theme }) => ({
  backgroundColor: theme.palette.background.paper,
  color: theme.palette.text.primary,
  '&&': { boxShadow: 'none', WebkitBoxShadow: 'none' },
});
