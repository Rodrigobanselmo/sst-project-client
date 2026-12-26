import { Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

export function InsalubridadeDiagnosticHeader({
  annex,
  preview = false,
  title,
  onEdit,
  disabled,
}: {
  annex: 12 | 13 | 14;
  preview?: boolean;
  title?: string;
  onEdit?: () => void;
  disabled?: boolean;
}) {
  return (
    <Stack spacing={5}>
      <Typography color="text.primary" sx={{ fontWeight: 400 }}>
        {title || `Insalubridade — NR-15, Anexo ${annex}`}
        {preview ? ' — prévia não salva' : ''}
      </Typography>
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={4}>
        {!preview && onEdit && (
          <SActionButton
            glassRelief
            onClick={onEdit}
            disabled={disabled}
          >
            Revisar avaliação
          </SActionButton>
        )}

      </Stack>
    </Stack>
  );
}
