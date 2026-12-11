/** Shared surface for the reviewed risk editor and its child dialogs. */
export const roundedModalSurfaceSx = {
  borderRadius: '28px',
  backgroundColor: 'background.paper',
  backgroundImage: 'none',
  color: 'text.primary',
  '& .MuiOutlinedInput-root': { borderRadius: '999px', color: 'text.primary' },
  '& .MuiOutlinedInput-root.MuiInputBase-multiline': { borderRadius: '20px' },
  '& input + span': { borderRadius: '999px' },
  '& .MuiButton-root, & .MuiChip-root': { borderRadius: '999px' },
};
