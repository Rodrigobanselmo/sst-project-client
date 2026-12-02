/** Opt-in presentation for the document version dialog. */
export const documentVersionPaperSx = {
  borderRadius: '24px',
  maxHeight: 'calc(100dvh - 32px)',
  my: '16px',
  '& .MuiOutlinedInput-root, & .MuiOutlinedInput-notchedOutline': {
    borderRadius: '999px',
  },
  '& .MuiOutlinedInput-root.MuiInputBase-multiline': {
    borderRadius: '20px',
    '& .MuiOutlinedInput-notchedOutline': { borderRadius: '20px' },
  },
  '& button:not([role="tab"]), & .MuiChip-root': {
    borderRadius: '999px',
  },
  '& .document-version-professionals': {
    borderRadius: '20px',
    '& > div:last-child > div': { borderRadius: '20px' },
  },
  // STagButton renders a Box rather than a native button.
  '& div:has(> .MuiBox-root > .text_main)': { borderRadius: '999px' },
} as const;

export const documentVersionHeaderSx = {
  '& > div:first-of-type': { flexWrap: 'wrap', rowGap: 3, minWidth: 0 },
  '& > div:first-of-type > div:first-of-type': {
    borderRadius: '999px',
    flexShrink: 0,
    py: 1,
  },
} as const;
