import AddRounded from '@mui/icons-material/AddRounded';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useGseVisualAssistance } from '../../../GseVisualAssistance/GseVisualAssistance.context';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef } from 'react';
import { Box } from '@mui/material';

import STooltip from 'components/atoms/STooltip';
import { SPopperHelper } from 'components/molecules/SPopperArrow/SPopperHelper';
import { selectGhoData } from 'store/reducers/hierarchy/ghoSlice';
import { useDebouncedCallback } from 'use-debounce';

import { useAppSelector } from 'core/hooks/useAppSelector';
import { useOrgMultiWorkspaceMode } from 'core/hooks/useOrgMultiWorkspaceMode';
import { useQueryGHOAll } from 'core/services/hooks/queries/useQueryGHOAll';
import { ORG_MULTI_WORKSPACE_DISABLED_HINT } from 'core/utils/org-workspace-query';

import { STSInput } from './styles';
import { GhoInputProps } from './types';

// eslint-disable-next-line react/display-name
export const GhoSearchInput = React.forwardRef<any, GhoInputProps>(
  (
    {
      fillPanelWidth,
      handleAddGHO,
      handleAddCharacterization,
      characterizationAddTooltip,
      isAddLoading,
      onSearch,
      small,
      debounceTime = 300,
      ...props
    },
    ref,
  ) => {
    const assisted = !!useGseVisualAssistance()?.active;
    const stretch = assisted || fillPanelWidth;
    const selectedGho = useAppSelector(selectGhoData);
    const isOrgMultiWorkspace = useOrgMultiWorkspaceMode();
    const anchorEl = useRef<HTMLDivElement>(null);
    const { data: ghoQuery } = useQueryGHOAll();
    const handleSearch = useDebouncedCallback((value: string) => {
      onSearch?.(value);
    }, debounceTime);

    const topAddHandler = handleAddGHO ?? handleAddCharacterization;
    const topAddTooltip = isOrgMultiWorkspace
      ? ORG_MULTI_WORKSPACE_DISABLED_HINT
      : handleAddCharacterization
        ? characterizationAddTooltip || 'Adicionar'
        : selectedGho?.id
          ? 'Salvar'
          : 'Adicionar';

    const content = (
      <>
        <STSInput
          endAdornment={
            <>
              {topAddHandler && (
                <STooltip withWrapper title={topAddTooltip}>
                  <div ref={anchorEl}>
                    <SActionButton
                      appearance="brand-heavy"
                      aria-label={topAddTooltip}
                      disabled={isOrgMultiWorkspace}
                      loading={isAddLoading}
                      onClick={(event) => {
                        if (isOrgMultiWorkspace) return;
                        (topAddHandler as any)(event);
                      }}
                      sx={{ minWidth: 32, width: 32, height: 32, p: 0 }}
                    >
                      <AddRounded fontSize="small" />
                    </SActionButton>
                  </div>
                </STooltip>
              )}
            </>
          }
          small={small ? 1 : 0}
          loading={isAddLoading}
          size="small"
          variant="outlined"
          onChange={(e) => handleSearch(e.target.value)}
          placeholder={'pesquisar...'}
          subVariant="search"
          inputRef={ref}
          fullWidth
          {...props}
          sx={
            stretch
              ? { width: '100%', minWidth: 0, maxWidth: '100%', ...props.sx }
              : props.sx
          }
        />
        <SPopperHelper
          show={
            !isOrgMultiWorkspace &&
            !!handleAddGHO &&
            !!ghoQuery &&
            ghoQuery.length === 0
          }
          isOpen={
            !isOrgMultiWorkspace &&
            !!handleAddGHO &&
            !!ghoQuery &&
            ghoQuery.length === 0
          }
          close={() => null}
          content="Click aqui para adicionar um GSE"
          anchorEl={anchorEl}
          sx={{
            transform: 'translate(17px, 10px)',
          }}
        />
      </>
    );
    return stretch ? (
      <Box
        sx={{
          width: '100%',
          minWidth: 0,
          '& > div': { width: '100%' },
          '& .MuiTextField-root': { width: '100%' },
        }}
      >
        {content}
      </Box>
    ) : (
      content
    );
  },
);
