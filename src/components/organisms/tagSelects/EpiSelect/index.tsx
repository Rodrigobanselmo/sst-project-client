import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import React, { FC, MouseEvent, useMemo, useState } from 'react';

import {
  Box,
  Stack,
  TextField,
  MenuItem,
  Typography,
  ListItemText,
  Icon,
} from '@mui/material';
import SIconButton from 'components/atoms/SIconButton';
import STooltip from 'components/atoms/STooltip';
import { initialAddEpiState } from 'components/organisms/modals/ModalAddEpi/hooks/useAddEpi';
import { initialEpiDataState } from 'components/organisms/modals/ModalEditEpiRiskData/hooks/useEditEpis';
import { isNaEpi } from 'project/utils/isNa';
import { useDebouncedCallback } from 'use-debounce';

import EditIcon from 'assets/icons/SEditIcon';
import { SEpiIcon } from 'assets/icons/SEpiIcon';

import { IdsEnum } from 'core/enums/ids.enums';
import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { IEpi } from 'core/interfaces/api/IEpi';
import {
  useQueryEpis,
  useEpiFilterOptions,
} from 'core/services/hooks/queries/useQueryEpis';

import { STagSearchSelect } from '../../../molecules/STagSearchSelect';
import { IEpiSelectProps } from './types';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

export const EpiSelect: FC<{ children?: any } & IEpiSelectProps> = ({
  large,
  handleSelect,
  text,
  multiple = true,
  selected,
  selectedItems,
  onlyEpi = false,
  menuProps,
  ...props
}) => {
  const [search, setSearch] = useState('');
  const [validity, setValidity] = useState('');
  const [coverage, setCoverage] = useState<string[]>([]);
  const [excludeCoverage, setExcludeCoverage] = useState<string[]>([]);
  const [bodyParts, setBodyParts] = useState<string[]>([]);
  const filterOptions = useEpiFilterOptions();
  const filtersActive =
    !!validity ||
    !!coverage.length ||
    !!excludeCoverage.length ||
    !!bodyParts.length;
  const term = search.trim();
  const query = !term
    ? {}
    : /^\d+$/.test(term)
      ? { ca: term }
      : { equipment: term };
  const { data, count, isLoading, isError } = useQueryEpis(
    0,
    {
      ...query,
      validity,
      coverage: coverage.join(','),
      excludeCoverage: excludeCoverage.join(','),
      bodyParts: bodyParts.join(','),
    },
    20,
  );
  const { onStackOpenModal } = useModal();

  const handleSearchChange = useDebouncedCallback((value: string) => {
    setSearch(value);
  }, 300);

  const handleSelectEpi = (options: IEpi) => {
    if (onlyEpi || isNaEpi(options?.ca)) {
      if (handleSelect) handleSelect(options);
      return;
    }

    if (options.id)
      onStackOpenModal(ModalEnum.EPI_EPI_DATA, {
        onSubmit: handleSelect,
        ...options,
      } as Partial<typeof initialEpiDataState>);
  };

  const handleEditEpi = (e: MouseEvent<HTMLButtonElement>, option?: IEpi) => {
    e.stopPropagation();

    if (option?.id)
      onStackOpenModal<Partial<typeof initialAddEpiState>>(ModalEnum.EPI_ADD, {
        ca: option?.ca || '',
        description: option?.description || '',
        status: option?.status,
        id: option.id,
      });
  };

  const handleAddEpi = () => {
    const inputSelect = document.getElementById(
      IdsEnum.INPUT_MENU_SEARCH,
    ) as HTMLInputElement;

    const name = inputSelect?.value || '';

    onStackOpenModal<Partial<typeof initialAddEpiState>>(ModalEnum.EPI_ADD, {
      ...(/^\d+$/.test(name.trim())
        ? { ca: name.trim() }
        : { description: name.trim() }),
    });
  };

  const onCloseMenu = () => {
    setSearch('');
  };

  const options = useMemo(() => {
    const mapEpi = (epi: IEpi) => ({
      name: (!isNaEpi(epi.ca) ? epi.ca + ' ' : '') + epi.equipment,
      value: epi.id,
      ...epi,
    });
    const query = search.trim().toLowerCase();
    const queried = data.map(mapEpi);
    const pinned = (filtersActive ? [] : (selectedItems ?? []))
      .filter((epi) => !!epi?.id)
      .filter((epi) => {
        if (!query) return true;
        const ca = String(epi.ca || '').toLowerCase();
        const equipment = String(epi.equipment || '').toLowerCase();
        const description = String(epi.description || '').toLowerCase();
        return (
          ca.includes(query) ||
          equipment.includes(query) ||
          description.includes(query)
        );
      })
      .map(mapEpi);
    if (!pinned.length) return queried;
    const seen = new Set<string>();
    const merged: typeof queried = [];
    for (const item of [...pinned, ...queried]) {
      const id = String(item.id ?? item.value ?? '');
      if (!id || seen.has(id)) continue;
      seen.add(id);
      merged.push(item);
    }
    return merged;
  }, [data, search, selectedItems, filtersActive]);

  const filterMenuProps = {
    PaperProps: {
      sx: {
        bgcolor: 'background.paper',
        color: 'text.primary',
        backgroundImage: 'none',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        maxHeight: 'min(460px, 70vh)',
        '& .MuiMenuItem-root': {
          color: 'text.primary',
          borderRadius: 2,
          mx: 1,
        },
        '& .MuiListItemText-primary': { color: 'text.primary' },
      },
    },
  };
  const filterFieldSx = {
    '& .MuiInputBase-root': { borderRadius: 3, color: 'text.primary' },
    '& .MuiSelect-icon': { color: 'text.primary' },
  };
  const epiLength = String(selected ? selected.length : 0);

  return (
    <STagSearchSelect
      options={options}
      asyncLoad
      menuProps={{
        polishedLayout: true,
        circularCheckboxes: true,
        ...menuProps,
      }}
      isLoading={isLoading}
      renderFilter={() => (
        <Stack
          spacing={3}
          sx={{ px: 3, pb: 3, minWidth: 300, maxWidth: 'min(580px, 88vw)' }}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <TextField
            select
            size="small"
            label="Validade do CA"
            sx={filterFieldSx}
            SelectProps={{ MenuProps: filterMenuProps }}
            value={validity}
            onChange={(e) => setValidity(e.target.value)}
          >
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="current">Somente CAs vigentes</MenuItem>
            <MenuItem value="current-or-undated">
              CAs vigentes e sem validade informada
            </MenuItem>
            <MenuItem value="none">Sem data de validade</MenuItem>
          </TextField>
          {(
            [
              [
                'Proteção contra',
                coverage,
                setCoverage,
                filterOptions.data?.coverage,
              ],
              [
                'Excluir proteção contra',
                excludeCoverage,
                setExcludeCoverage,
                filterOptions.data?.coverage,
              ],
              [
                'Parte do corpo protegida',
                bodyParts,
                setBodyParts,
                filterOptions.data?.bodyParts,
              ],
            ] as const
          ).map(([label, value, setValue, items]) => (
            <TextField
              key={label}
              select
              size="small"
              label={label}
              sx={filterFieldSx}
              value={value}
              disabled={!filterOptions.data}
              onChange={(e) =>
                setValue(
                  typeof e.target.value === 'string'
                    ? e.target.value.split(',')
                    : (e.target.value as string[]),
                )
              }
              SelectProps={{
                multiple: true,
                MenuProps: filterMenuProps,
                renderValue: (selected) =>
                  (selected as string[])
                    .map((id) => items?.find((i) => i.id === id)?.label)
                    .join(', '),
              }}
            >
              {(items || []).map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  <SCircularCheckbox checked={value.includes(item.id)} />
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ color: 'text.primary' }}
                  />
                </MenuItem>
              ))}
            </TextField>
          ))}
          <Typography
            variant="caption"
            color={
              isError || filterOptions.isError ? 'error' : 'text.secondary'
            }
          >
            {isError || filterOptions.isError
              ? 'Não foi possível consultar os EPIs ou filtros. Tente novamente.'
              : isLoading
                ? 'Consultando EPIs…'
                : `${count} resultados. Categorias baseadas na aprovação declarada. Confira as restrições do CA.`}
          </Typography>
          {validity === 'current-or-undated' && (
            <Typography variant="caption" color="text.secondary">
              Inclui CAs sem data de validade, desde que não estejam indicados
              como inválidos, vencidos, suspensos ou cancelados.
            </Typography>
          )}
          {filtersActive && (
            <Box>
              <SActionButton
                appearance="glass"
                size="small"
                onClick={() => {
                  setValidity('');
                  setCoverage([]);
                  setExcludeCoverage([]);
                  setBodyParts([]);
                }}
              >
                Limpar filtros
              </SActionButton>
            </Box>
          )}
        </Stack>
      )}
      icon={SEpiIcon}
      onSearch={(value) => handleSearchChange(value)}
      multiple={multiple}
      additionalButton={handleAddEpi}
      tooltipTitle={`${epiLength} epis selecionados`}
      text={text ? text : epiLength === '0' ? '' : epiLength}
      keys={['ca', 'equipment', 'description']}
      onClose={onCloseMenu}
      placeholder="Pesquisar por CA ou descrição do EPI"
      large={large}
      handleSelectMenu={handleSelectEpi}
      selected={selected || []}
      loading={isLoading}
      endAdornment={(options: IEpi | undefined) => {
        return (
          <STooltip enterDelay={1200} withWrapper title={'editar'}>
            <SIconButton
              onClick={(e) => handleEditEpi(e, options)}
              sx={{ width: '2rem', height: '2rem' }}
            >
              <Icon
                sx={{ color: 'text.light', fontSize: '18px' }}
                component={EditIcon}
              />
            </SIconButton>
          </STooltip>
        );
      }}
      optionsFieldName={{ valueField: 'id', contentField: 'name' }}
      {...props}
    />
  );
};
