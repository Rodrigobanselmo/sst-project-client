import { FC, useState } from 'react';

import { Button, Box, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import SFlex from 'components/atoms/SFlex';

import { SPopperArrow } from '../../../../../molecules/SPopperArrow';
import { STableFilterBox } from '../STableFilterBox/STableFilterBox';
import { IFilterPopperProps } from './types';

export const STableFilterPopper: FC<
  { children?: any } & IFilterPopperProps
> = ({ anchorEl, isOpen, close, filterProps, showApplyClearActions }) => {
  const [clearVersion, setClearVersion] = useState(0);
  const clearFilters = () => {
    filterProps.clearFilter();
    setClearVersion((value) => value + 1);
  };
  return (
    <SPopperArrow
      anchorEl={anchorEl}
      isOpen={isOpen}
      close={close}
      color="paper"
      placement="bottom-start"
      popperProps={{ disablePortal: true }}
      sx={{
        transform: 'translate(6px, 15px)',
        width: ['90%', 400],
        px: 5,
        py: 5,
        pb: 7,
        color: 'text.primary',
        ...(filterProps.polished && {
          width: 'min(380px, calc(100vw - 32px))',
          boxSizing: 'border-box',
          borderRadius: '28px',
          p: 10,
          border: '1px solid',
          borderColor: 'divider',
          maxHeight: 'min(720px, calc(100vh - 120px))',
          overflowY: 'auto',
          '& .MuiOutlinedInput-root, & .MuiOutlinedInput-notchedOutline': {
            borderRadius: '999px',
          },
          '& .MuiInputBase-root': { minHeight: 40 },
          '& .MuiFormControlLabel-root, & .MuiFormControlLabel-label': {
            color: 'text.primary',
          },
        }),
      }}
    >
      {filterProps.polished && (
        <Box mb={8}>
          <Typography
            component="h2"
            fontSize={18}
            fontWeight={600}
            color="text.primary"
          >
            {filterProps.title || 'Filtrar empresas'}
          </Typography>
          <Typography fontSize={13} color="text.secondary" mt={2}>
            Os filtros são aplicados ao selecionar.
          </Typography>
        </Box>
      )}
      <STableFilterBox
        key={clearVersion}
        closePopper={close}
        filterProps={filterProps}
      />
      {filterProps.polished && (
        <SFlex
          justify="flex-end"
          gap={4}
          mt={8}
          pt={6}
          sx={{ borderTop: '1px solid', borderColor: 'divider' }}
        >
          <SActionButton appearance="glass" size="small" onClick={clearFilters}>
            Limpar filtros
          </SActionButton>
          <SActionButton size="small" onClick={close}>
            Fechar
          </SActionButton>
        </SFlex>
      )}
      {showApplyClearActions && !filterProps.polished && (
        <SFlex
          justify="flex-end"
          gap={2}
          mt={6}
          pt={4}
          sx={{ borderTop: '1px solid', borderColor: 'divider' }}
        >
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            onClick={() => filterProps.clearFilter()}
            sx={{ textTransform: 'none' }}
          >
            Limpar filtro
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            onClick={() => close()}
            sx={{ textTransform: 'none' }}
          >
            Aplicar filtro
          </Button>
        </SFlex>
      )}
    </SPopperArrow>
  );
};
