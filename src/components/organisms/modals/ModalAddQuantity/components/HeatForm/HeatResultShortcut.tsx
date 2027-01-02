import ArrowForward from '@mui/icons-material/ArrowForward';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

export function HeatResultShortcut({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <SActionButton
      appearance="command"
      type="button"
      endIcon={<ArrowForward fontSize="small" />}
      onClick={onClick}
      sx={{
        alignSelf: 'flex-start',
        maxWidth: '100%',
        minHeight: 36,
        height: 'auto',
        whiteSpace: 'normal',
        textAlign: 'left',
        overflowWrap: 'anywhere',
        color: 'text.primary',
      }}
    >
      {label}
    </SActionButton>
  );
}
