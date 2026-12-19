import type { SxProps, Theme } from '@mui/material';

/** Padrão das listas de funcionários: cabeçalho forte e linhas sem preenchimento. */
export const outlinedTableHeaderSx = {
  pb: 2,
  borderBottom: '2px solid',
  borderColor: (theme: Theme) =>
    theme.palette.mode === 'dark' ? 'divider' : 'text.primary',
  '&& > div, && .MuiTypography-root, && button, && .table-row-text': {
    color: 'text.primary',
    fontWeight: 700,
  },
} satisfies SxProps<Theme>;

export const outlinedTableRowSx = {
  borderRadius: '999px',
  border: '1px solid',
  borderColor: 'divider',
  boxShadow: 'none',
  minHeight: 48,
  px: 5,
  backgroundColor: 'transparent',
  '&& .table-row-text, && .MuiTypography-root': { color: 'text.secondary' },
  '& .table-row-checkbox': { backgroundColor: 'transparent' },
  transition: 'border-color 150ms ease',
  '&:hover, &:focus-within': {
    backgroundColor: 'transparent',
    borderColor: 'primary.border',
    '& .table-row-checkbox': { backgroundColor: 'transparent' },
  },
} satisfies SxProps<Theme>;

/** Mesmo contorno contínuo nas tabelas HTML usadas na biblioteca e estruturas. */
export const outlinedMaterialTableSx = {
  '& .MuiTable-root': {
    backgroundColor: 'transparent',
    borderCollapse: 'separate',
    borderSpacing: '0 8px',
  },
  '& .MuiTableHead-root, & .MuiTableBody-root, & .MuiTableRow-root': {
    backgroundColor: 'transparent',
  },
  '& .MuiTableHead-root .MuiTableCell-root': {
    backgroundColor: 'transparent',
    color: 'text.primary',
    fontWeight: 700,
    borderBottom: '2px solid',
    borderColor: (theme: Theme) =>
      theme.palette.mode === 'dark' ? 'divider' : 'text.primary',
  },
  '& .MuiTableBody-root .MuiTableCell-root': {
    backgroundColor: 'transparent',
    color: 'text.secondary',
    borderTop: '1px solid',
    borderBottom: '1px solid',
    borderColor: 'divider',
    transition: 'border-color 150ms ease',
    py: 4,
    '&:first-of-type': {
      borderLeft: '1px solid', borderColor: 'divider',
      borderRadius: '999px 0 0 999px', pl: 6,
    },
    '&:last-of-type': {
      borderRight: '1px solid', borderColor: 'divider',
      borderRadius: '0 999px 999px 0', pr: 6,
    },
    '&:only-of-type': { borderRadius: '999px' },
  },
  '& .MuiTableBody-root .MuiTableRow-root:hover .MuiTableCell-root, & .MuiTableBody-root .MuiTableRow-root:focus-within .MuiTableCell-root': {
    backgroundColor: 'transparent',
    borderColor: 'primary.border',
  },
} satisfies SxProps<Theme>;
