import { Box, Typography } from '@mui/material';
import { heatTechnicalColor as technicalColor } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-technical-color';

type Row = [
  label: string,
  value: string | number | undefined,
  highlight?: boolean,
];

export function FieldResultTable({
  part,
  title,
  rows,
}: {
  part?: string;
  title?: string;
  rows: (Row | false)[];
}) {
  return (
    <Box data-field-part={part} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      {title && (
        <Typography
          component="h3"
          sx={{ fontSize: 14, fontWeight: 700, mb: 2 }}
        >
          {title}
        </Typography>
      )}
      <Box component="dl" sx={{ m: 0, fontVariantNumeric: 'tabular-nums' }}>
        {rows.map((row) => {
          if (!row) return null;
          const [label, value, highlight] = row;
          const missing = value === undefined || value === '' || value === '—';
          return (
            <Box
              key={label}
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'baseline',
                columnGap: 5,
                py: 1.5,
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <Typography
                component="dt"
                variant="body2"
                sx={{ minWidth: 0, color: 'text.primary' }}
              >
                {label}
              </Typography>
              <Typography
                component="dd"
                variant="body2"
                sx={{
                  m: 0,
                  ml: 'auto',
                  minWidth: 0,
                  textAlign: 'right',
                  color: 'text.primary',
                  ...(highlight &&
                    !missing && { fontWeight: 700, color: technicalColor }),
                }}
              >
                {missing ? '—' : value}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

export const fieldGroupSx = {
  borderLeft: 2,
  borderColor: 'divider',
  pl: 4,
  minWidth: 0,
};
export const fieldContentSx = {
  minWidth: 0,
  color: 'text.primary',
  '& h3, & p.MuiTypography-root, & .MuiFormControlLabel-label': {
    color: 'text.primary',
  },
  '& [data-heat-target="0"]': { fontSize: 14, fontWeight: 700 },
  '& .MuiTypography-caption, & .MuiFormHelperText-root:not(.Mui-error)': {
    color: 'text.secondary',
    fontSize: 12,
    lineHeight: 1.5,
  },
  '& .MuiFormControl-root': { minWidth: 0, maxWidth: '100%' },
  '& .MuiFormControlLabel-root': { mr: 0, minWidth: 0 },
  '& .MuiFormControlLabel-label, & .MuiInputBase-root': { fontSize: 14 },
  '& .MuiAlert-message': { minWidth: 0, overflowWrap: 'anywhere' },
  '& .MuiOutlinedInput-root:not(.Mui-disabled)': {
    backgroundColor: 'transparent',
  },
  '& .MuiInputBase-input.Mui-disabled': {
    WebkitTextFillColor: 'currentColor',
    color: 'text.primary',
  },
  '& .MuiInputBase-root.Mui-disabled': { backgroundColor: 'transparent' },
  '& .MuiInputLabel-root.Mui-disabled': { color: 'text.secondary' },
  '& .MuiTextField-root:focus-within .MuiInputLabel-root:not(.Mui-error)': {
    color: technicalColor,
  },
  '& fieldset > .MuiStack-root > .MuiTypography-caption:last-child': {
    borderTop: 1,
    borderColor: 'divider',
    pt: 3,
  },
};
