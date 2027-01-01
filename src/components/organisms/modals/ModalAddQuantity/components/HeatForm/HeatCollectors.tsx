import { useState } from 'react';
import { Autocomplete, TextField, Typography } from '@mui/material';
import { useDebouncedCallback } from 'use-debounce';
import { useQueryProfessionals } from 'core/services/hooks/queries/useQueryProfessionals';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';

export function HeatCollectors({
  data,
  setData,
}: Pick<IUseModalQuantity, 'data' | 'setData'>) {
  const [search, setSearch] = useState('');
  const changeSearch = useDebouncedCallback(
    (text: string) => setSearch(text.trim()),
    250,
  );
  const {
    data: people,
    isError,
    isFetching,
    count,
  } = useQueryProfessionals(1, { companyId: data.heatCompanyId, search }, 50);
  const options = people
    .filter((p) => p.name?.trim() && !p.deleted_at && p.status === 'ACTIVE')
    .map((p) => ({ id: p.id, name: p.name.trim() }));
  const selected = data.heatCollectors;
  return (
    <>
      <Autocomplete
        multiple
        filterSelectedOptions
        options={[
          ...selected,
          ...options.filter((p) => !selected.some((s) => s.id === p.id)),
        ]}
        value={selected}
        onChange={(_, next) =>
          setData((old) => ({ ...old, heatCollectors: next }))
        }
        onInputChange={(_, text) => changeSearch(text)}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        getOptionLabel={(p) => p.name}
        filterOptions={(items) => items}
        renderOption={(props, p) => (
          <li {...props} key={p.id}>
            {p.name} · Cadastro {p.id}
          </li>
        )}
        loading={isFetching}
        loadingText="Buscando profissionais…"
        noOptionsText={
          isError
            ? 'Não foi possível consultar o cadastro.'
            : 'Nenhum profissional disponível para esta busca.'
        }
        openText="Mostrar profissionais"
        closeText="Fechar lista"
        clearText="Limpar seleção"
        renderInput={(params) => (
          <TextField
            {...params}
            label="Quem realizou a coleta?"
            placeholder={
              selected.length ? 'Adicionar profissional' : 'Pesquisar por nome'
            }
            error={isError}
            helperText={
              isError
                ? 'Falha ao consultar o cadastro. A seleção foi mantida.'
                : count > 50
                  ? 'Digite parte do nome para refinar a busca.'
                  : undefined
            }
          />
        )}
      />
      <Typography variant="caption">
        Selecione uma ou mais pessoas que fizeram as medições em campo. A
        revisão profissional é feita separadamente no item 4.2.
      </Typography>
    </>
  );
}
