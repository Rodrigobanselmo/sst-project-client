/** Scoped geometry for the establishment editor and its conversion dialog. */
export const workspaceModalSx = {
  borderRadius: '28px',
  border: '1px solid',
  borderColor: 'divider',
  backgroundImage: 'none',
  maxHeight: '92dvh',
  overflowY: 'auto',
  '&& .MuiOutlinedInput-root, && .MuiInputBase-root': {
    borderRadius: '20px',
    boxShadow: 'none',
  },
  '&& .MuiOutlinedInput-notchedOutline': { borderRadius: 'inherit' },
  '&& button': { borderRadius: '999px', textTransform: 'none' },
} as const;
