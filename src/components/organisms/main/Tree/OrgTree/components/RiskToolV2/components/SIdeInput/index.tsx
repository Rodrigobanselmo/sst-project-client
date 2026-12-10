/* eslint-disable @typescript-eslint/no-explicit-any */
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { riskEditorSearchSx } from 'configs/theme/risk-editor-action';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';

import { SEndButton } from 'components/atoms/SIconButton/SEndButton';
import STooltip from 'components/atoms/STooltip';
import { selectGhoData } from 'store/reducers/hierarchy/ghoSlice';
import { useDebouncedCallback } from 'use-debounce';

import { useAppSelector } from 'core/hooks/useAppSelector';

import { STSInput } from './styles';
import { SideInputProps } from './types';

// eslint-disable-next-line react/display-name
export const SideInput = React.forwardRef<any, SideInputProps>(
  (
    { handleAddGHO, isAddLoading, onSearch, small, commandSearch, ...props },
    ref,
  ) => {
    const input = useRef<HTMLInputElement | null>(null);
    const [draft, setDraft] = useState('');
    const selectedGho = useAppSelector(selectGhoData);
    const searchSelected = useAppSelector((state) => state.gho.search);

    const handleSearch = useDebouncedCallback((value: string) => {
      onSearch?.(value);
    }, 300);

    useEffect(() => {
      if (ref && (ref as any).current) {
        (ref as any).current.value = searchSelected;
      }
    }, [ref, searchSelected]);

    return (
      <STSInput
        sx={riskEditorSearchSx}
        startAdornment={
          <SearchRoundedIcon
            sx={{ color: 'text.secondary', mr: 3, fontSize: 20 }}
          />
        }
        endAdornment={
          <>
            {commandSearch && draft && (
              <IconButton
                size="small"
                aria-label="Limpar pesquisa"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  handleSearch.cancel();
                  setDraft('');
                  if (input.current) {
                    input.current.value = '';
                    input.current.focus();
                  }
                  onSearch?.('');
                }}
              >
                <CloseIcon sx={{ fontSize: 17 }} />
              </IconButton>
            )}
            {handleAddGHO && (
              <STooltip
                withWrapper
                title={selectedGho?.id ? 'Salvar' : 'Adicionar'}
              >
                <SEndButton
                  bg={'tag.add'}
                  onClick={(e) => (handleAddGHO as any)(e)} //handleAddGHO()
                />
              </STooltip>
            )}
          </>
        }
        small={small ? 1 : 0}
        loading={isAddLoading}
        size="small"
        variant="outlined"
        onChange={(e) => {
          setDraft(e.target.value);
          handleSearch(e.target.value);
        }}
        placeholder={'Pesquisar por GSE...'}
        subVariant="standard"
        inputRef={(node: HTMLInputElement | null) => {
          input.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        fullWidth
        {...props}
      />
    );
  },
);
