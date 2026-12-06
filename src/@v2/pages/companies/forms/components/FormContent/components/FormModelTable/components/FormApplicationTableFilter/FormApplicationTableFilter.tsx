import { Box, MenuItem, TextField } from '@mui/material';
import { IFormModelFilterProps } from '@v2/components/organisms/STable/implementation/SFormModelTable/SFormModelTable.types';
import { FormModelTableFilterType } from './components/FormApplicationTableFilterType';

export const FormModelTableFilter = ({
  onFilterData,
  filters,
  tags,
}: {
  onFilterData: (props: IFormModelFilterProps) => void;
  filters: IFormModelFilterProps;
  tags: string[];
}) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
      width: 'min(400px, calc(100vw - 44px))',
      pt: '8px',
      pb: '16px',
    }}
  >
    <FormModelTableFilterType filters={filters} onFilterData={onFilterData} />
    <TextField
      select
      size="small"
      label="Assunto"
      value={filters.tag ?? ''}
      onChange={(e) => onFilterData({ tag: e.target.value })}
      SelectProps={{
        MenuProps: {
          PaperProps: {
            sx: {
              borderRadius: '20px',
              '& .MuiMenuItem-root': {
                whiteSpace: 'normal',
                borderRadius: '12px',
                mx: '6px',
              },
            },
          },
        },
      }}
    >
      <MenuItem value="">Todos os assuntos</MenuItem>
      {tags.map((tag) => (
        <MenuItem value={tag} key={tag}>
          {tag}
        </MenuItem>
      ))}
    </TextField>
  </Box>
);
