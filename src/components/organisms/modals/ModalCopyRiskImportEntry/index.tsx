import {
  ImportRiskModalHeader,
  importRiskModalSx,
} from '../ModalCopyRiskSelect/ImportRiskModalHeader';
import React, { FC, useMemo, useState } from 'react';

import {
  Autocomplete,
  Box,
  TextField,
  createFilterOptions,
} from '@mui/material';
import SText from 'components/atoms/SText';
import SModal, {
  SModalButtons,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { useDebouncedCallback } from 'use-debounce';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { QueryEnum } from 'core/enums/query.enums';
import { ICompany, IWorkspace } from 'core/interfaces/api/ICompany';
import { queryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { useQueryCompanies } from 'core/services/hooks/queries/useQueryCompanies';
import { getCompanyName } from 'core/utils/helpers/companyName';
import { useQuery } from 'react-query';

import { stringifyCompanySearchOption } from './company-search-option.util';

export const initialCopyRiskImportEntryState = {
  onContinue: (_ctx: { sourceCompanyId: string; workspaceId?: string }) => {},
  defaultCompanyId: '' as string,
  defaultWorkspaceId: '' as string | undefined,
  title: 'Importar riscos — origem',
  companyLabel: 'Empresa de origem (cópia)',
  workspaceLabel: 'Estabelecimento de origem',
  changeCompanyLabel: 'Usar outra empresa',
  helperText:
    'Na próxima etapa você escolhe o grupo de riscos (caracterização) de origem na empresa e estabelecimento indicados acima. A empresa e o estabelecimento da tela atual não são alterados.',
};

const modalName = ModalEnum.COPY_RISK_IMPORT_ENTRY;

const workspaceFilterOptions = createFilterOptions<IWorkspace>({
  stringify: (option) => option.name || option.id,
});

const companyFilterOptions = createFilterOptions<ICompany>({
  ignoreCase: true,
  stringify: stringifyCompanySearchOption,
});

/** Popper do Autocomplete no body: z-index acima do SModal deste fluxo (5000). */
const workspaceAutocompletePopperProps = {
  sx: { zIndex: 6000 },
} as const;

export const ModalCopyRiskImportEntry: FC = () => {
  const { registerModal, currentModal } = useRegisterModal();
  const { onCloseModal } = useModal();
  const [selectData, setSelectData] = useState(initialCopyRiskImportEntryState);
  const [sourceCompanyId, setSourceCompanyId] = useState('');
  const [workspaceId, setWorkspaceId] = useState<string | undefined>(undefined);
  const [companyInputValue, setCompanyInputValue] = useState('');
  const [companySearch, setCompanySearch] = useState('');
  const [companyInputDirty, setCompanyInputDirty] = useState(false);

  const handleCompanySearchChange = useDebouncedCallback((value: string) => {
    setCompanySearch(value.trim());
  }, 300);

  const incomingEntry = currentModal.find(
    (entry) => entry.name === modalName,
  )?.data;
  const [previousEntry, setPreviousEntry] = useState<unknown>(null);
  if (incomingEntry !== previousEntry) {
    setPreviousEntry(incomingEntry);
    if (incomingEntry && !(incomingEntry as any).passBack) {
      const initialData =
        incomingEntry as typeof initialCopyRiskImportEntryState;
      setSelectData({ ...initialCopyRiskImportEntryState, ...initialData });
      setSourceCompanyId(initialData.defaultCompanyId || '');
      setWorkspaceId(initialData.defaultWorkspaceId);
      setCompanyInputDirty(false);
    }
  }

  const { companies, isLoading: companiesLoading } = useQueryCompanies(
    1,
    {
      findAll: true,
      ...(companySearch ? { search: companySearch } : {}),
    },
    companySearch ? 20 : 300,
  );

  const { data: sourceCompany } = useQuery(
    [QueryEnum.COMPANY, 'copy-risk-import', sourceCompanyId],
    () => queryCompany(sourceCompanyId),
    {
      enabled: !!sourceCompanyId,
      staleTime: 1000 * 60 * 5,
    },
  );

  const workspaces = useMemo(
    () => (sourceCompany as ICompany | undefined)?.workspace || [],
    [sourceCompany],
  );

  const selectedCompany = useMemo(() => {
    return (
      companies.find((company) => String(company.id) === sourceCompanyId) ||
      ((sourceCompany as ICompany | undefined) ?? null)
    );
  }, [companies, sourceCompany, sourceCompanyId]);

  const companyOptions = useMemo(() => {
    if (!selectedCompany?.id) return companies;
    if (
      companies.some(
        (company) => String(company.id) === String(selectedCompany.id),
      )
    ) {
      return companies;
    }
    return [selectedCompany, ...companies];
  }, [companies, selectedCompany]);

  const displayedCompanyInput = companyInputDirty
    ? companyInputValue
    : selectedCompany
      ? getCompanyName(selectedCompany) ||
        selectedCompany.name ||
        selectedCompany.id
      : '';

  const sortedWorkspaces = useMemo(
    () =>
      [...workspaces].sort((a, b) =>
        (a.name || a.id).localeCompare(b.name || b.id, 'pt-BR', {
          sensitivity: 'base',
        }),
      ),
    [workspaces],
  );

  const showWorkspaceSelect = workspaces.length > 1;

  const preferredWorkspaceId = useMemo(() => {
    const preferred = selectData.defaultWorkspaceId
      ? String(selectData.defaultWorkspaceId)
      : undefined;
    if (!preferred) return undefined;
    const exists = sortedWorkspaces.some((w) => String(w.id) === preferred);
    return exists ? preferred : undefined;
  }, [selectData.defaultWorkspaceId, sortedWorkspaces]);

  const effectiveWorkspaceId = useMemo(() => {
    if (!sortedWorkspaces.length) return undefined;
    const current = sortedWorkspaces.find(
      (workspace) => String(workspace.id) === workspaceId,
    );
    return current
      ? String(current.id)
      : (preferredWorkspaceId ?? String(sortedWorkspaces[0].id));
  }, [sortedWorkspaces, workspaceId, preferredWorkspaceId]);

  const resetCompanySearchState = () => {
    setCompanyInputValue('');
    setCompanySearch('');
    setCompanyInputDirty(false);
    handleCompanySearchChange.cancel();
  };

  const onCloseNoSelect = () => {
    setSelectData(initialCopyRiskImportEntryState);
    setSourceCompanyId('');
    setWorkspaceId(undefined);
    resetCompanySearchState();
    onCloseModal(modalName);
  };

  const handleContinue = () => {
    if (!sourceCompanyId) return;
    const onContinue = selectData.onContinue;
    const context = {
      sourceCompanyId,
      workspaceId: effectiveWorkspaceId,
    };

    // Close current modal before opening the next one.
    // If we open next and then close by name, modal stack marks the next modal
    // with passBack=true, causing it to ignore the fresh context payload.
    setSelectData(initialCopyRiskImportEntryState);
    setSourceCompanyId('');
    setWorkspaceId(undefined);
    resetCompanySearchState();
    onCloseModal(modalName);

    onContinue(context);
  };

  const buttons = [
    {},
    {
      text: 'Continuar',
      variant: 'contained',
      onClick: handleContinue,
      disabled:
        !sourceCompanyId || (showWorkspaceSelect && !effectiveWorkspaceId),
    },
  ] as IModalButton[];

  return (
    <SModal
      {...registerModal(modalName)}
      keepMounted={false}
      onClose={onCloseNoSelect}
      sx={{ zIndex: 5000 }}
    >
      <SModalPaper
        sx={{
          ...importRiskModalSx,
          width: 'min(520px, calc(100vw - 32px))',
          minWidth: 0,
        }}
        center
        p={8}
      >
        <ImportRiskModalHeader
          onClose={onCloseNoSelect}
          title={selectData.title}
        />
        <Box mt={6}>
          <Autocomplete<ICompany, false, false, false>
            fullWidth
            size="small"
            options={companyOptions}
            loading={companiesLoading}
            filterOptions={companyFilterOptions}
            getOptionLabel={(company) =>
              getCompanyName(company) || company.name || company.id
            }
            value={selectedCompany}
            inputValue={displayedCompanyInput}
            onInputChange={(_, value, reason) => {
              if (reason === 'reset') return;
              setCompanyInputDirty(true);
              setCompanyInputValue(value);
              handleCompanySearchChange(value);
            }}
            onChange={(_, option) => {
              setSourceCompanyId(option ? String(option.id) : '');
              setWorkspaceId(undefined);
              setCompanyInputDirty(false);
              setCompanySearch('');
              handleCompanySearchChange.cancel();
              setCompanyInputValue(
                option
                  ? getCompanyName(option) || option.name || option.id
                  : '',
              );
            }}
            isOptionEqualToValue={(a, b) => String(a.id) === String(b.id)}
            componentsProps={{
              popper: workspaceAutocompletePopperProps,
            }}
            ListboxProps={{ style: { maxHeight: 320 } }}
            renderInput={(params) => (
              <TextField
                {...params}
                label={selectData.companyLabel}
                placeholder="Buscar por nome…"
              />
            )}
          />

          {showWorkspaceSelect ? (
            <Autocomplete<IWorkspace, false, false, false>
              fullWidth
              size="small"
              sx={{ mt: 4 }}
              options={sortedWorkspaces}
              filterOptions={workspaceFilterOptions}
              getOptionLabel={(w) => w.name || w.id}
              value={
                sortedWorkspaces.find(
                  (w) => String(w.id) === effectiveWorkspaceId,
                ) ?? null
              }
              onChange={(_, option) => {
                setWorkspaceId(option ? String(option.id) : undefined);
              }}
              isOptionEqualToValue={(a, b) => String(a.id) === String(b.id)}
              componentsProps={{
                popper: workspaceAutocompletePopperProps,
              }}
              ListboxProps={{ style: { maxHeight: 320 } }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={selectData.workspaceLabel}
                  placeholder="Buscar por nome…"
                />
              )}
            />
          ) : null}

          <SText fontSize={12} color="text.primary" mt={4}>
            {selectData.helperText}
          </SText>
        </Box>
        <SModalButtons onClose={onCloseNoSelect} buttons={buttons} />
      </SModalPaper>
    </SModal>
  );
};
