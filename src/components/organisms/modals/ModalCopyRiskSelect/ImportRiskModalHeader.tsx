import { Chip, Stack, Typography } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { SModalHeader } from 'components/molecules/SModal';

export function ImportRiskModalHeader({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) {
  return (
    <SModalHeader
      onClose={onClose}
      title={
        <Stack
          direction="row"
          alignItems="center"
          flexWrap="wrap"
          gap={4}
          sx={{ pr: 4 }}
        >
          <Chip
            label="Selecione"
            icon={<CheckCircleOutlineIcon />}
            variant="outlined"
            sx={{
              borderRadius: '999px',
              color: 'text.primary',
              borderColor: 'divider',
              '& .MuiChip-icon': { color: 'text.primary' },
            }}
          />
          {title.trim() && (
            <Typography
              component="h2"
              color="text.primary"
              sx={{ fontSize: { xs: '18px', sm: '22px' }, fontWeight: 400 }}
            >
              {title}
            </Typography>
          )}
        </Stack>
      }
    />
  );
}

export const importRiskModalSx = {
  borderRadius: '24px',
  color: 'text.primary',
  border: '1px solid',
  borderColor: 'divider',
  '& .MuiInputBase-root': { borderRadius: '24px', color: 'text.primary' },
  '& .MuiInputLabel-root, & .MuiFormControlLabel-label, & .MuiTableCell-root': {
    color: 'text.primary',
  },
  '& .MuiTableCell-root': { borderColor: 'divider' },
};
