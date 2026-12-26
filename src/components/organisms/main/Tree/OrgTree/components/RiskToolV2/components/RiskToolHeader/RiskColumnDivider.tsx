import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { STGridExtend } from '../../RiskTool.styles';
import { useRowColumns } from '../../hooks/useRowColumns';

export function RiskColumnDivider() {
  const { columns } = useRowColumns();
  return (
    <STGridExtend aria-hidden="true" data-risk-column-divider
      sx={{ gridTemplateColumns: columns.map((column) => column.grid).join(' '), px: '10px', py: 0 }}>
      {columns.map((column) => (
        <Box key={column.label + column.filterKey}
          sx={{ borderTop: '1px solid', borderColor: (theme) => alpha(theme.palette.text.primary, 0.45) }} />
      ))}
    </STGridExtend>
  );
}
