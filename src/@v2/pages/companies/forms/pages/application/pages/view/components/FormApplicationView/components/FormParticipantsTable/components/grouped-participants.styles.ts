import { alpha, type SxProps, type Theme } from '@mui/material';

export const groupedParticipantsTableSx: SxProps<Theme> = {
  '&& .MuiTableHead-root .MuiTableCell-root': {
    borderBottom: '4px solid',
    borderBottomColor: 'text.primary',
  },
  ...Object.fromEntries(
    Object.entries({ ESTABLISHMENT: 3, DIRECTORY: 3, MANAGEMENT: 2, SECTOR: 1.5, SUB_SECTOR: 1 }).map(([level, width]) => [
      `&& .MuiTableBody-root .MuiTableRow-root[data-hierarchy-level="${level}"] > .MuiTableCell-root`,
      { borderBottom: `${width}px solid`, borderBottomColor: 'divider' },
    ]),
  ),
  backgroundColor: 'transparent',
  backgroundImage: 'none',
  border: 0,
  boxShadow: 'none',
  '&& .MuiTableRow-root, && .MuiTableCell-root': {
    backgroundColor: 'transparent',
    backgroundImage: 'none',
  },
  '&& .MuiTableBody-root .MuiTableRow-root[data-hierarchy-leaf="true"] > .MuiTableCell-root': {
    borderBottom: 0,
  },
  '@media (hover: hover)': {
    '&& .MuiTableBody-root .MuiTableRow-root:hover > .MuiTableCell-root': {
      backgroundColor: (theme) => alpha('#eeff00', theme.palette.mode === 'dark' ? 0.32 : 0.48),
    },
  },
  '&& .MuiTableBody-root .MuiTableRow-root:focus-within > .MuiTableCell-root': {
    backgroundColor: (theme) => alpha('#eeff00', theme.palette.mode === 'dark' ? 0.32 : 0.48),
  },
  '&& .MuiTableBody-root .MuiTableRow-root > .MuiTableCell-root:first-child': {
    borderTopLeftRadius: '999px',
    borderBottomLeftRadius: '999px',
  },
  '&& .MuiTableBody-root .MuiTableRow-root > .MuiTableCell-root:last-child': {
    borderTopRightRadius: '999px',
    borderBottomRightRadius: '999px',
  },
  '& .MuiTableCell-root': { color: 'text.primary' },
  '&& .MuiTableHead-root .MuiTableCell-root:first-child': {
    textAlign: 'center',
  },
  '& .MuiTableCell-root .MuiTypography-root': { color: 'inherit' },
};
