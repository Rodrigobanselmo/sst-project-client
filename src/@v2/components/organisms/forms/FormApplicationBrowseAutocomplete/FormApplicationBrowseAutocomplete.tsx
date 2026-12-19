import { Box } from '@mui/material';
import { SAutocompleteSelect } from '@v2/components/forms/fields/SAutocompleteSelect/SAutocompleteSelect';
import { FormTypeEnum } from '@v2/models/form/enums/form-type.enum';
import { useFetch } from '@v2/hooks/api/useFetch';
import { QueryKeyFormEnum } from '@v2/constants/enums/form-query-key.enum';
import {
  FormApplicationOptions,
  browseFormApplicationOptions,
} from './form-application-options.service';
import { useEffect, useMemo, useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';

import {
  FormApplicationOption,
  FormApplicationPickerStatus,
  mergeHydratedFormApplicationOption,
  resolveSelectedFormApplicationOption,
} from './form-application-binding.util';

export type FormApplicationBrowseAutocompleteProps = {
  companyId: string;
  workspaceId?: string;
  value?: string | null;
  onChange: (formApplicationId: string | null) => void;
  /** Quando false, o fetch não dispara (ex.: modal de PCMSO/LTCAT). */
  enabled?: boolean;
  mb?: number;
  required?: boolean;
  method?: 'COPSOQ_III' | 'OTHER' | null;
  validationMessage?: string;
  applications?: FormApplicationOptions['results'];
  applicationsStatus?: 'loading' | 'error' | 'ready';
  /** Notifica loading / ready / error para bloquear submit com vínculo invisível. */
  onStatusChange?: (status: FormApplicationPickerStatus) => void;
};

/**
 * Seletor de aplicações psicossociais (COPSOQ / FRPS) por empresa.
 * Filtra PSYCHOSOCIAL no server; busca por texto; hidrata o valor congelado via read-by-id.
 */
export function FormApplicationBrowseAutocomplete({
  companyId,
  workspaceId,
  value,
  onChange,
  enabled = true,
  mb,
  required = false,
  method,
  validationMessage,
  applications,
  applicationsStatus,
  onStatusChange,
}: FormApplicationBrowseAutocompleteProps) {
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const setSearchDebounced = useDebouncedCallback((next: string) => {
    setDebouncedSearch(next.trim());
  }, 400);

  const browseEnabled = Boolean(companyId) && enabled;

  const {
    data: formApplication,
    isLoading: isBrowseLoading,
    isError: isBrowseError,
    isFetching: isBrowseFetching,
  } = useFetch({
    queryKey: [
      QueryKeyFormEnum.FORM_APPLICATION,
      companyId,
      workspaceId,
      'document-options',
      debouncedSearch,
    ],
    queryFn: () =>
      browseFormApplicationOptions({
        companyId,
        workspaceId,
        search: debouncedSearch || undefined,
      }),
    enabled: browseEnabled && !applications,
  });

  const browseOptions = useMemo<FormApplicationOption[]>(() => {
    const results = applications ?? formApplication?.results ?? [];
    return results
      .filter((item) => item.documentEligible === true && (!method || item.method === method))
      .map((item) => ({
        label: item.name,
        value: item.id,
        secondary: item.form?.name,
      }))
      .sort((a, b) =>
        a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }),
      );
  }, [applications, formApplication?.results, method]);

  const valueInBrowse = Boolean(
    value && browseOptions.some((option) => option.value === value),
  );

  const shouldHydrate = browseEnabled && Boolean(value) && !valueInBrowse;

  const {
    data: hydratedApplication,
    isLoading: isHydrateLoading,
    isError: isHydrateError,
    isFetching: isHydrateFetching,
  } = useFetch({
    queryFn: async () =>
      browseFormApplicationOptions({
        companyId,
        workspaceId,
        applicationId: value as string,
      }).then((result) => result.results.find((item) => item.id === value)),
    queryKey: [
      QueryKeyFormEnum.FORM_APPLICATION,
      companyId,
      workspaceId,
      value,
      'hydrate-frps-binding',
    ],
    enabled: shouldHydrate && !applications,
  });

  const hydratedOption = useMemo<FormApplicationOption | null>(() => {
    const available =
      applications?.find((application) => application.id === value) ??
      hydratedApplication;
    if (!available || available.id !== value || available.documentEligible !== true || (method && available.method !== method)) {
      return null;
    }
    if (available.form?.type !== FormTypeEnum.PSYCHOSOCIAL) {
      return null;
    }
    return {
      label: available.name,
      value: available.id,
      secondary: available.form?.name,
    };
  }, [applications, hydratedApplication, value, method]);

  const options = useMemo(
    () => mergeHydratedFormApplicationOption(browseOptions, hydratedOption),
    [browseOptions, hydratedOption],
  );

  const selected = resolveSelectedFormApplicationOption(value, options);

  const status: FormApplicationPickerStatus = useMemo(() => {
    if (!browseEnabled) return 'idle';
    if (applications) {
      if (applicationsStatus === 'loading') return 'loading';
      if (applicationsStatus === 'error') return 'error';
      return value && !selected ? 'error' : 'ready';
    }
    if (!value) {
      if (isBrowseLoading || isBrowseFetching) return 'loading';
      if (isBrowseError) return 'error';
      return 'ready';
    }
    if (selected) return 'ready';
    if (shouldHydrate && (isHydrateLoading || isHydrateFetching)) {
      return 'loading';
    }
    if (
      shouldHydrate &&
      (isHydrateError ||
        (!isHydrateLoading && !isHydrateFetching && !hydratedOption))
    ) {
      return 'error';
    }
    if (!selected) return 'error';
    return 'ready';
  }, [
    browseEnabled,
    applications,
    applicationsStatus,
    value,
    isBrowseLoading,
    isBrowseFetching,
    isBrowseError,
    selected,
    shouldHydrate,
    isHydrateLoading,
    isHydrateFetching,
    isHydrateError,
    hydratedOption,
  ]);

  useEffect(() => {
    onStatusChange?.(status);
  }, [onStatusChange, status]);

  const errorMessage =
    status === 'error'
      ? isBrowseError
        ? 'Não foi possível carregar as aplicações psicossociais.'
        : 'Não foi possível carregar a aplicação vinculada a esta versão.'
      : undefined;

  return (
    <Box mb={mb}>
      <SAutocompleteSelect
        isOptionEqualToValue={(a, b) => a.value === b.value}
        label={`Aplicação do formulário psicossocial${required ? ' *' : ''}`}
        noOptionsText="Nenhuma aplicação compatível encontrada"
        placeholder="digite para pesquisar a aplicação psicossocial..."
        options={options}
        value={selected}
        getOptionLabel={(o) =>
          o.secondary ? `${o.label} (${o.secondary})` : o.label
        }
        onChange={(_, option) => onChange(option?.value ?? null)}
        onInputChange={(_, next, reason) => {
          if (reason === 'input' || reason === 'clear') {
            setSearchDebounced(next);
          }
        }}
        loading={status === 'loading'}
        errorMessage={errorMessage || validationMessage}
      />
    </Box>
  );
}
