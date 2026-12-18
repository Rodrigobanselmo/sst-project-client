import React, { FC, useState } from 'react';

import { Box, CircularProgress } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { AutocompleteForm } from 'components/molecules/form/autocomplete';
import { useDebouncedCallback } from 'use-debounce';

import { useQueryCities } from 'core/services/hooks/queries/useQueryCities/useQueryCities';
import { useQueryDocumentModels } from 'core/services/hooks/queries/useQueryDocumentModels/useQueryDocumentModels';

import { IDocumentModelSelectProps } from './types';
import SText from 'components/atoms/SText';

export const DocumentModelSelect: FC<
  { children?: any } & IDocumentModelSelectProps
> = ({
  onChange,
  inputProps,
  query,
  getDisabledReason,
  resolvedModels,
  resolvedLoading,
  emptyText,
  ...props
}) => {
  const [search, setSearch] = useState('');

  const handleSearchChange = useDebouncedCallback((value: string) => {
    setSearch(value);
  }, 300);

  const hasTypeFilter = Boolean(query?.type);
  const usesResolvedCatalog = resolvedModels !== undefined;

  const { data: docModels, isLoading: loadTables } = useQueryDocumentModels(
    1,
    { search, ...query },
    20,
    undefined,
    { enabled: !usesResolvedCatalog },
  );

  const resolvedOptions = (resolvedModels ?? []).filter((model) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return `${model.name} ${model.type}`.toLowerCase().includes(term);
  });
  const options = usesResolvedCatalog
    ? resolvedOptions
    : hasTypeFilter
      ? docModels
      : [];
  const loading = usesResolvedCatalog ? Boolean(resolvedLoading) : loadTables;

  if (!options?.length && options?.length != 0)
    return (
      <>
        <SText fontSize={14} mb={5}>
          Selecionar Modelo dodocumento
        </SText>
        <CircularProgress color="primary" size={18} />
      </>
    );

  return (
    <AutocompleteForm
      getOptionLabel={(option) =>
        typeof option != 'string' && option?.name ? `${option.name}` : ''
      }
      options={options}
      loading={loading}
      getOptionDisabled={(option) => Boolean(getDisabledReason?.(option))}
      onInputChange={(e, v) => handleSearchChange(v)}
      filterOptions={(e) => e}
      inputProps={{
        onBlur: () => setSearch(''),
        onFocus: () => setSearch(''),
        ...inputProps,
      }}
      onChange={(value) => {
        if (value && getDisabledReason?.(value)) return;
        onChange?.(value);
        setSearch('');
      }}
      onGetValue={(value) => (value ?? null) as any}
      {...props}
      noOptionsText={<SFlex gap={8}>{emptyText || 'Nenhuma opção'}</SFlex>}
      renderOption={(props, option) => (
        <Box
          component="li"
          {...props}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start !important',
            '&[aria-disabled="true"]': { opacity: 0.55 },
          }}
        >
          {/* {((cids[0] && option.id == cids[0].id) || !cids[0]) && (
            <AddButton onAdd={onAddCid} />
          )} */}
          <span>{`${option.name} - ${option.type}`}</span>
          {getDisabledReason?.(option) && (
            <SText fontSize={12} color="text.secondary">
              {getDisabledReason(option)}
            </SText>
          )}
        </Box>
      )}
    />
  );
};
