import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { IconButton } from '@mui/material';

export function HierarchyExpandButton({ expanded, label, onClick }: {
  expanded: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <IconButton
      size="small"
      aria-label={`${expanded ? 'Recolher' : 'Expandir'} ${label}`}
      aria-expanded={expanded}
      onClick={onClick}
      sx={{ color: 'text.primary', p: '2px', mr: '6px', flexShrink: 0 }}
    >
      {expanded ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
    </IconButton>
  );
}
