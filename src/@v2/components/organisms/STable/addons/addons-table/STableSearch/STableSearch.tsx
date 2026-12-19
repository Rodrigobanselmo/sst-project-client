import { useUi04Toolbar } from 'core/hooks/useUi04Toolbar';
import { FC, PropsWithChildren, useEffect, useRef } from 'react';

import SearchIcon from '@mui/icons-material/Search';
import { SInput } from 'components/atoms/SInput';

import { STableSearchProps } from './STableSearch.types';
import { useDebounce } from '@v2/hooks/useDebounce';
import { Box } from '@mui/material';
import { SSearchActionBar } from 'components/atoms/SSearchActionBar';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';

export const STableSearch: FC<PropsWithChildren<STableSearchProps>> = ({
  children,
  inputProps,
  onSearch,
  search,
  autoFocus = true,
  mb = 8,
  glass = false,
}) => {
  const opticalGlass = useUi04Toolbar(glass);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDebounceChange = useDebounce((value: string) => {
    onSearch(value);
  }, 600);

  useEffect(() => {
    if (inputRef.current && search) {
      inputRef.current.value = search;
    }
  }, [search]);

  const bar = (
    <SSearchActionBar
      mb={opticalGlass ? 0 : mb}
      sx={opticalGlass ? { width: '100%' } : undefined}
      search={
        <Box
          sx={{
            minWidth: 0,
            flex: { xs: '1 1 100%', sm: '0 1 280px' },
            maxWidth: '100%',
          }}
        >
          <SInput
            startAdornment={<SearchIcon sx={{ fontSize: '20px', mt: 0 }} />}
            size="small"
            variant="outlined"
            inputProps={{
              style: {
                height: '13px',
                minWidth: '200px',
                fontSize: '14px',
              },
            }}
            placeholder={'Pesquisar...'}
            subVariant="search"
            autoFocus={autoFocus}
            fullWidth
            inputRef={inputRef}
            onChange={(e) => handleDebounceChange(e.target.value)}
            {...inputProps}
            sx={
              opticalGlass
                ? {
                    ...(inputProps?.sx &&
                    typeof inputProps.sx === 'object' &&
                    !Array.isArray(inputProps.sx)
                      ? inputProps.sx
                      : {}),
                    ...toolbarSearchFieldSx,
                  }
                : inputProps?.sx
            }
          />
        </Box>
      }
    >
      {children}
    </SSearchActionBar>
  );

  if (!opticalGlass) return bar;

  return <SToolbarBar mb={mb}>{bar}</SToolbarBar>;
};
