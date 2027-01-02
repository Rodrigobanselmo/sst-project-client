import { useState } from 'react';
import Add from '@mui/icons-material/Add';
import Close from '@mui/icons-material/Close';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  Autocomplete,
  Box,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useDebouncedCallback } from 'use-debounce';
import { useQueryProfessionals } from 'core/services/hooks/queries/useQueryProfessionals';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';

export function HeatCollectors({
  data,
  setData,
}: Pick<IUseModalQuantity, 'data' | 'setData'>) {
  const [adding, setAdding] = useState(false);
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
  const closeSearch = () => {
    changeSearch.cancel();
    setSearch('');
    setAdding(false);
  };
  return (
    <>
      <SActionButton
        type="button"
        appearance="command"
        size="small"
        startIcon={adding ? <Close /> : <Add />}
        aria-label={
          adding ? 'Fechar pesquisa de profissionais' : 'Adicionar profissional'
        }
        sx={{ alignSelf: 'flex-start' }}
        aria-expanded={adding}
        onClick={() => (adding ? closeSearch() : setAdding(true))}
      >
        {adding ? 'Fechar pesquisa' : 'Adicionar profissional'}
      </SActionButton>
      {adding && (
        <>
          <Autocomplete
            options={options.filter(
              (p) => !selected.some((s) => s.id === p.id),
            )}
            value={null}
            onChange={(_, person) => {
              if (!person) return;
              setData((old) => ({
                ...old,
                heatCollectors: [...old.heatCollectors, person],
              }));
              closeSearch();
            }}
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
            clearText="Limpar pesquisa"
            renderInput={(params) => (
              <TextField
                {...params}
                label="Quem realizou a coleta?"
                placeholder="Pesquisar por nome"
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
      )}
      {selected.map((person) => (
        <Box
          key={person.id}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 3,
          }}
        >
          <Typography sx={{ fontSize: 14, overflowWrap: 'anywhere' }}>
            {person.name}
          </Typography>
          <Tooltip
            title="Remover este profissional da coleta"
            arrow
            describeChild
          >
            <SActionButton
              type="button"
              appearance="command"
              aria-label={`Remover ${person.name} da coleta`}
              sx={{ flexShrink: 0, minWidth: 32, width: 32, height: 32, p: 0 }}
              onClick={() =>
                setData((old) => ({
                  ...old,
                  heatCollectors: old.heatCollectors.filter(
                    (p) => p.id !== person.id,
                  ),
                }))
              }
            >
              <DeleteOutline fontSize="small" />
            </SActionButton>
          </Tooltip>
        </Box>
      ))}
    </>
  );
}
