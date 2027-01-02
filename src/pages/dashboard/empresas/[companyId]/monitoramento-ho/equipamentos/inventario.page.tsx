import {ImpactSpecs} from '@v2/pages/companies/ho-monitoring/ImpactSpecs';
import { api } from 'core/services/apiClient';
import {
  br,
  expires,
  Equipment,
  Item,
  loadEquipment,
  equipmentUrl,
} from '@v2/pages/companies/ho-monitoring/equipment';
import { STableSearch } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch';
import { outlinedMaterialTableSx } from '@v2/components/organisms/STable/common/outlined-table.styles';
import { Menu, Checkbox, TablePagination, TableSortLabel } from '@mui/material';
import Filter from '@mui/icons-material/FilterList';
import Columns from '@mui/icons-material/ViewColumnOutlined';
import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Stack,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  TableContainer,
  Table,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  TextField,
  MenuItem,
} from '@mui/material';
import Add from '@mui/icons-material/Add';
import Edit from '@mui/icons-material/EditOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
import { useRouter } from 'next/router';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import { useAuth } from 'core/contexts/AuthContext';
import { useEnsureCharacterizationTabWorkspace } from 'core/hooks/useEnsureCharacterizationTabWorkspace';

export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
const labels = {
  tipo: 'Tipo',
  descricao: 'Equipamento',
  marca: 'Marca',
  modelo: 'Modelo',
  serie: 'Nº de série',
  patrimonio: 'Patrimônio',
  estado: 'Estado',
  laboratorio: 'Empresa de calibração',
  certificado: 'Nº do certificado',
  data: 'Calibração',
  anos: 'Intervalo (anos)',
};

const types = [
  'Bomba',
  'Dosímetro',
  'Medidor de nível sonoro',
  'Calibrador de vazão',
  'Calibrador acústico',
  'Medidor de vibração',
  'Termômetro e multifunção',
];
const blank: Item = {
  tipo: types[0],
  descricao: '',
  marca: '',
  modelo: '',
  serie: '',
  patrimonio: '',
  estado: 'Não informado',
  laboratorio: 'Simple Equipamentos (fictícia)',
  certificado: '',
  data: '',
  anos: '3',
};
export default function InventoryPage() {
  const companyId = String(useRouter().query.companyId || '');
  const { user } = useAuth();
  const { workspaceId, isWorkspaceFilterReady } =
    useEnsureCharacterizationTabWorkspace({ companyId });
  const scope = companyId + ':' + workspaceId + ':' + user?.id;
  return (
    <>
      <SHeaderTag title="Inventário de equipamentos — Monitoramento de HO" />
      <SContainer sx={{ color: 'text.primary' }}>
        <CompanyWorkspaceContextualNavBar companyId={companyId} />
        {workspaceId && isWorkspaceFilterReady && user?.id ? (
          <Inventory key={scope} url={equipmentUrl(companyId, workspaceId)} />
        ) : (
          <Alert severity="info">Selecione um estabelecimento.</Alert>
        )}
      </SContainer>
    </>
  );
}
function Inventory({ url }: { url: string }) {
  const [records, setRecords] = useState<Equipment[] | null>(null);
  const items = records?.map((row) => row.details);
  const [saving, busy] = useState(false);
  const [error, setError] = useState('');
  const [query, search] = useState('');
  const [type, filter] = useState('');
  const [draft, edit] = useState<Item | null>(null);
  const [original, select] = useState('');
  useEffect(() => {
    loadEquipment(url)
      .then(setRecords)
      .catch(() =>
        setError(
          'Não foi possível carregar o inventário. Recarregue a página.',
        ),
      );
  }, [url]);
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(15);
  const [hidden, hide] = useState<string[]>(['anos', 'tipo']);
  const [menu, show] = useState<{
    anchor: HTMLElement;
    columns: boolean;
  } | null>(null);
  const [sort, order] = useState({ key: '', desc: false });
  const [status, setStatus] = useState('');
  if (!items)
    return (
      <Alert severity={error ? 'error' : 'info'}>
        {error || 'Carregando inventário…'}
      </Alert>
    );
  const normalize = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  const headers = { ...labels, vencimento: 'Vencimento' };
  type Key = keyof typeof headers;
  const keys = Object.keys(headers) as Key[];
  const cols = keys.filter((k) => !hidden.includes(k));
  const value = (x: Item, k: Key) =>
    k === 'vencimento' ? expires(x).split('/').reverse().join('-') : x[k];
  const visible = items.filter(
    (x) =>
      (!status || status === x.estado) &&
      (!type || x.tipo === type) &&
      normalize(Object.values(x).join(' ')).includes(normalize(query)),
  );
  if (sort.key) {
    const k = sort.key as Key;
    visible.sort(
      (a, b) =>
        value(a, k).localeCompare(value(b, k), 'pt-BR', { numeric: true }) *
        (sort.desc ? -1 : 1),
    );
  }
  const current = Math.min(
    page,
    Math.max(0, Math.ceil(visible.length / limit) - 1),
  );
  const conflict =
    draft &&
    items.some(
      (x) =>
        x.serie !== original &&
        (normalize(x.serie) === normalize(draft.serie) ||
          normalize(x.certificado) === normalize(draft.certificado)),
    );
  function open(x?: Item) {
    edit(x || blank);
    select(x?.serie || '');
    setError('');
  }
  async function save() {
    if (!draft || !records || conflict || saving) return;
    const previous = records.find((r) => r.details.serie === original);
    busy(true);
    try {
      const result = await api.post<Equipment[]>(url, {
        item: draft,
        id: previous?.id,
        revision: previous?.revision,
      });
      setRecords(result.data);
      edit(null);
    } catch {
      setError(
        'Não foi possível salvar. Confira a série e o certificado ou atualize a página se houve outra edição.',
      );
    } finally {
      busy(false);
    }
  }
  return (
    <Stack
      spacing={6}
      sx={{
        mt: 8,
        '&& .MuiTypography-root, && .MuiTablePagination-root, && .MuiTablePagination-root p':
          { color: 'text.primary' },
      }}
    >
      <Typography variant="h5" component="h1">
        Inventário de equipamentos
      </Typography>
      <Alert severity="info">
        Ambiente de teste · Calibrações e certificados fictícios, sem validade
        técnica. Cadastro compartilhado pelo estabelecimento.
      </Alert>
      <STableSearch
        glass
        autoFocus={false}
        search={query}
        onSearch={(v) => {
          search(v);
          setPage(0);
        }}
        inputProps={{
          placeholder: 'Pesquisar equipamentos, séries ou certificados',
          inputProps: { 'aria-label': 'Pesquisar equipamentos' },
        }}
      >
        <SActionButton
          appearance="command"
          startIcon={<Filter />}
          onClick={(e) => show({ anchor: e.currentTarget, columns: false })}
        >
          Filtros
          {type || status
            ? ' (' + [type, status].filter(Boolean).length + ')'
            : ''}
        </SActionButton>
        <SActionButton
          appearance="command"
          startIcon={<Columns />}
          onClick={(e) => show({ anchor: e.currentTarget, columns: true })}
        >
          Colunas
        </SActionButton>
        <SActionButton
          appearance="command"
          startIcon={<Add />}
          onClick={() => open()}
        >
          Adicionar equipamento
        </SActionButton>
      </STableSearch>
      <Menu anchorEl={menu?.anchor} open={!!menu} onClose={() => show(null)}>
        {menu?.columns ? (
          keys.map((k) => (
            <MenuItem
              key={k}
              disabled={k === 'serie'}
              onClick={() =>
                hide(
                  hidden.includes(k)
                    ? hidden.filter((a) => a !== k)
                    : [...hidden, k],
                )
              }
            >
              <Checkbox checked={!hidden.includes(k)} />
              {headers[k]}
            </MenuItem>
          ))
        ) : (
          <Stack sx={{ p: 5, minWidth: 285 }} spacing={5}>
            {[types, Array.from(new Set(items.map((x) => x.estado)))].map(
              (values, i) => (
                <TextField
                  key={i}
                  select
                  label={i ? 'Estado' : 'Tipo'}
                  value={(i ? status : type) || 'Todos'}
                  onChange={(e) => {
                    (i ? setStatus : filter)(
                      e.target.value === 'Todos' ? '' : e.target.value,
                    );
                    setPage(0);
                  }}
                >
                  {['Todos', ...values].map((v) => (
                    <MenuItem key={v} value={v}>
                      {v}
                    </MenuItem>
                  ))}
                </TextField>
              ),
            )}
            <SActionButton
              onClick={() => {
                filter('');
                setStatus('');
                setPage(0);
                show(null);
              }}
            >
              Limpar filtros
            </SActionButton>
          </Stack>
        )}
      </Menu>
      <TableContainer
        sx={{
          ...outlinedMaterialTableSx,
          maxHeight: '55vh',
          '&&&& thead.MuiTableHead-root tr th.MuiTableCell-head': {
            background: 'white !important',
            color: 'black !important',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            '& *': { color: 'inherit !important' },
          },
        }}
      >
        <Table
          stickyHeader
          size="small"
          aria-label="Inventário de equipamentos"
        >
          <TableHead>
            <TableRow>
              {cols.map((k) => (
                <TableCell key={k}>
                  <TableSortLabel
                    active={sort.key === k}
                    direction={sort.key === k && sort.desc ? 'desc' : 'asc'}
                    onClick={() => {
                      order({ key: k, desc: sort.key === k && !sort.desc });
                      setPage(0);
                    }}
                  >
                    {headers[k]}
                  </TableSortLabel>
                </TableCell>
              ))}
              <TableCell>Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.slice(current * limit, (current + 1) * limit).map((x) => (
              <TableRow key={x.serie}>
                {cols.map((k) => (
                  <TableCell
                    key={k}
                    sx={{ fontWeight: k === 'serie' ? 700 : 400 }}
                  >
                    {k === 'data'
                      ? br(x.data)
                      : k === 'vencimento'
                        ? expires(x)
                        : x[k] || '—'}
                  </TableCell>
                ))}
                <TableCell>
                  <SActionButton startIcon={<Edit />} onClick={() => open(x)}>
                    Editar
                  </SActionButton>
                </TableCell>
              </TableRow>
            ))}
            {!visible.length && (
              <TableRow>
                <TableCell colSpan={cols.length + 1}>
                  Nenhum equipamento encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={visible.length}
        page={current}
        rowsPerPage={limit}
        rowsPerPageOptions={[15, 25, 50, 100]}
        onPageChange={(_, v) => setPage(v)}
        onRowsPerPageChange={(e) => {
          setLimit(Number(e.target.value));
          setPage(0);
        }}
        getItemAriaLabel={(type) =>
          type === 'next' ? 'Próxima página' : 'Página anterior'
        }
        labelRowsPerPage="Linhas por página:"
        labelDisplayedRows={({ from, to, count }) =>
          from + '–' + to + ' de ' + count
        }
      />
      {draft && (
        <Dialog open fullWidth maxWidth="md" onClose={() => edit(null)}>
          <DialogTitle>
            {original ? 'Editar equipamento' : 'Adicionar equipamento'} · Teste
          </DialogTitle>
          <DialogContent>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 6,
                pt: 4,
              }}
            >
              {(Object.keys(labels) as (keyof Item)[]).map((k) => {
                const options =
                  k === 'tipo' ? types : k === 'anos' ? ['1', '2', '3'] : null;
                return (
                  <TextField
                    key={k}
                    label={labels[k]}
                    required={[
                      'descricao',
                      'serie',
                      'data',
                      'certificado',
                      'laboratorio',
                    ].includes(k)}
                    select={!!options}
                    type={k === 'data' ? 'date' : 'text'}
                    InputLabelProps={{ shrink: true }}
                    value={draft[k]}
                    onChange={(e) => {
                      const v = e.target.value;
                      edit({
                        ...draft,
                        [k]: v,
                        ...(k === 'tipo'
                          ? { anos: types.slice(0, 2).includes(v) ? '3' : '1' }
                          : {}),
                      });
                    }}
                  >
                    {options?.map((t) => (
                      <MenuItem key={t} value={t}>
                        {t}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              })}
               {['Dosímetro','Medidor de nível sonoro'].includes(draft.tipo)&&<ImpactSpecs value={draft} change={patch=>edit({...draft,...patch})}/>}
              <Typography>Vencimento em {expires(draft)}</Typography>
            </Box>
            {(error || conflict) && (
              <Alert severity="error">
                {error || 'Série ou certificado já cadastrado.'}
              </Alert>
            )}
          </DialogContent>
          <SModalButtons
            loading={saving}
            onClose={() => edit(null)}
            buttons={[
              { text: 'Cancelar' },
              {
                text: 'Salvar',
                disabled:
                  !!conflict ||
                  ![
                    draft.descricao,
                    draft.data,
                    draft.serie,
                    draft.certificado,
                    draft.laboratorio,
                  ].every((v) => v.trim()),
                onClick: save,
              },
            ]}
          />
        </Dialog>
      )}
    </Stack>
  );
}
