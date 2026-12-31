import { HeatBindingPicker, useHeatSources } from './HeatBindingPicker';
import { ModalAutomateSubOffice } from 'components/organisms/modals/ModalAutomateSubOffice';
import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useQuery } from 'react-query';
import {
  Alert,
  Box,
  Dialog,
  DialogContent,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import RefreshOutlined from '@mui/icons-material/RefreshOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { STableSearch } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch';
import { outlinedMaterialTableSx } from '@v2/components/organisms/STable/common/outlined-table.styles';
import { SModalHeader } from '@v2/components/organisms/SModal/components/SModalHeader/SModalHeader';
import { SModalButtons } from 'components/molecules/SModal';
import { api } from 'core/services/apiClient';
import { useAuth } from 'core/contexts/AuthContext';
import { useModal } from 'core/hooks/useModal';
import { ModalEnum } from 'core/enums/modal.enums';
import { useMutUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { emptyHeatAssessment } from 'core/utils/heat-assessment';
import {
  jobNames,
  HeatCollection,
  Adoption,
  JobEdit,
  Withdrawal,
  bindingIds,
  HeatSource,
  heatCollections,
  heatCollectionStatus,
  independentHeatSource,
  heatNameHistory,
  heatSheetWriter,
  IndependentHeatSheet,
  heatBindingName,
} from './ho-heat-records';

const ModalAddQuantity = dynamic(
  () =>
    import('components/organisms/modals/ModalAddQuantity').then(
      (m) => m.ModalAddQuantity,
    ),
  { ssr: false },
);
const date = (value?: string) =>
  value ? value.split('-').reverse().join('/') : 'Não informada';
const number = (value: unknown) =>
  value === '' || value == null
    ? '—'
    : Number(value).toLocaleString('pt-BR', { maximumFractionDigits: 4 });

export function HoHeatMonitoring({
  companyId,
  workspaceId,
}: {
  companyId: string;
  workspaceId: string;
}) {
  const { user } = useAuth();
  const [sheetName, setSheetName] = useState('Coleta de calor');
  const [editingLink, setEditingLink] = useState<IndependentHeatSheet | null>(
    null,
  );
  const [linkSaving, setLinkSaving] = useState(false);
  const [linkError, setLinkError] = useState('');
  const fieldEndpoint = `v2/companies/${companyId}/workspaces/${workspaceId}/ho-field-assessments`;
  const sheetsQuery = useQuery<IndependentHeatSheet[]>(
    ['ho-independent-heat', companyId, workspaceId],
    async () => (await api.get(fieldEndpoint)).data,
    {
      enabled: !!companyId && !!workspaceId,
      refetchOnMount: 'always',
      staleTime: 0,
    },
  );

  const [selected, setSelected] = useState<string[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [adoptions, setAdoptions] = useState<Adoption[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const { onStackOpenModal } = useModal();
  const mutation = useMutUpsertRiskData();
  const query = useHeatSources(companyId, workspaceId);
  const bindingNames = useMemo(
    () => new Map(query.data?.map((row) => [row.id, row.name])),
    [query.data],
  );
  const bindingName = (source: HeatSource) =>
    bindingIds(source.fieldSheet)
      .map(
        (id) =>
          bindingNames.get(id) ||
          (id === source.fieldSheet?.riskDataId
            ? heatBindingName(source)
            : 'Vínculo indisponível'),
      )
      .join(' · ') || heatBindingName(source);
  const records = useMemo(
    () =>
      heatCollections([
        ...(query.data || []),
        ...(sheetsQuery.data || []).map(independentHeatSource),
      ]),
    [query.data, sheetsQuery.data],
  );
  const filtered = records.filter((record) =>
    `${record.source.name} ${bindingName(record.source)} ${date(record.quantity.measuredOn)} ${heatCollectionStatus(record)}`
      .toLocaleLowerCase('pt-BR')
      .includes(search.toLocaleLowerCase('pt-BR')),
  );
  const currentPage = Math.min(
    page,
    Math.max(0, Math.ceil(filtered.length / limit) - 1),
  );
  const open = (
    source: HeatSource,
    operation: 'NEW_MEASUREMENT' | 'CORRECTION' | 'VIEW',
    record?: HeatCollection,
  ) => {
    const quantity =
      operation === 'NEW_MEASUREMENT'
        ? {
            type: 'HEAT',
            ibtug: '',
            mw: '',
            clothesType: 0,
            isAcclimatized: false,
            measuredOn: '',
            selectionReason: '',
            selectedMeasurement: '',
            heatAssessment: emptyHeatAssessment(true, 'DIRECT'),
          }
        : record?.quantity || source.json || {};
    const saveSheet =
      source.fieldSheet &&
      heatSheetWriter(
        source.fieldSheet,
        fieldEndpoint,
        async (url, body) =>
          (await api.post<IndependentHeatSheet>(url, body)).data,
      );
    onStackOpenModal(ModalEnum.QUANTITY_ADD, {
      ...quantity,
      id: source.id,
      homogeneousGroupId: source.homogeneousGroupId,
      heatFieldOperation: operation,
      heatFieldSourceName: source.name,
      heatBindingLabel: bindingName(source),
      heatIndependent: !!source.fieldSheet,
      heatNewFieldSheet: source.fieldSheet?.revision === 0,
      heatNameHistory: heatNameHistory(source.fieldSheet),
      heatActors: Object.fromEntries(
        (source.fieldSheet?.revisions || []).map((r) => [
          r.actor?.id,
          r.actor?.name,
        ]),
      ),
      heatBindingIds: bindingIds(source.fieldSheet),
      heatSheetId: source.fieldSheet?.id,
      heatAdoptions: [],
      heatWithdrawals: [],
      heatJobEdits: [],
      heatCompanyId: companyId,
      heatWorkspaceId: workspaceId,
      heatOriginalMeasurement: source.json,
      heatScenarioContextCurrent: source.heatScenarioContextCurrent,
      risk: source.riskFactor,
      type: 'HEAT',
      onCreate: async (
        value: any,
        metadata?: {
          name: string;
          riskDataIds: string[];
          adoptions: Adoption[];
          withdrawals: Withdrawal[];
          jobEdits: JobEdit[];
        },
      ) => {
        if (operation === 'VIEW')
          throw new Error('A consulta não permite salvar alterações.');
        if (saveSheet) {
          const sheet = await saveSheet(value, metadata);
          await Promise.all([sheetsQuery.refetch(), query.refetch()]);
          return { quantity: sheet.quantity, sheet };
        }
        await mutation.mutateAsync({
          id: source.id,
          companyId,
          workspaceId,
          homogeneousGroupId: source.homogeneousGroupId,
          riskFactorGroupDataId: source.riskFactorGroupDataId,
          riskId: source.riskId,
          json: value,
        });
        const refreshed = await query.refetch();
        return {
          quantity: refreshed.data?.find((row) => row.id === source.id)?.json,
        };
      },
    });
  };

  const openNew = () =>
    open(
      independentHeatSource({
        id: crypto.randomUUID(),
        name: '',
        simulation: false,
        riskDataId: null,
        revision: 0,
        quantity: {},
        revisions: [],
      }),
      'NEW_MEASUREMENT',
    );
  const editLink = (sheet: IndependentHeatSheet) => {
    setEditingLink(sheet);
    setSelected(bindingIds(sheet));
    setAdoptions([]);
    setWithdrawals([]);
    setSheetName(sheet.name);
    setLinkError('');
  };
  const saveLink = async () => {
    if (!editingLink) return;
    setLinkSaving(true);
    setLinkError('');
    try {
      await api.post(`${fieldEndpoint}/${editingLink.id}/link`, {
        revision: editingLink.revision,
        name: sheetName.trim(),
        simulation: editingLink.simulation,
        riskDataIds: selected,
        adoptions,
        withdrawals,
      });
      await Promise.all([sheetsQuery.refetch(), query.refetch()]);
      setEditingLink(null);
    } catch (error: any) {
      setLinkError(
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : 'Não foi possível salvar. Atualize a tabela e tente novamente.',
      );
    } finally {
      setLinkSaving(false);
    }
  };
  return (
    <>
      <ModalAddQuantity />
      <ModalAutomateSubOffice />
      <STableSearch
        glass
        autoFocus={false}
        search={search}
        onSearch={(value) => {
          setSearch(value);
          setPage(0);
        }}
        inputProps={{
          placeholder: 'Pesquisar avaliações de campo',
          inputProps: { 'aria-label': 'Pesquisar avaliações de campo' },
        }}
      >
        <SActionButton
          appearance="command"
          startIcon={<AddOutlined />}
          disabled={
            query.isLoading || sheetsQuery.isLoading || sheetsQuery.isError
          }
          onClick={openNew}
        >
          Adicionar avaliação de campo
        </SActionButton>
        <SActionButton
          appearance="command"
          startIcon={<RefreshOutlined />}
          loading={query.isFetching || sheetsQuery.isFetching}
          onClick={() => Promise.all([query.refetch(), sheetsQuery.refetch()])}
        >
          Atualizar
        </SActionButton>
      </STableSearch>
      {(query.isError || sheetsQuery.isError) && (
        <Alert severity="error">
          Não foi possível consultar as fichas. Use Atualizar para tentar
          novamente.
        </Alert>
      )}
      {(query.isLoading || sheetsQuery.isLoading) && (
        <Alert severity="info">Carregando fichas de campo…</Alert>
      )}
      {!query.isLoading &&
        !sheetsQuery.isLoading &&
        !query.isError &&
        !sheetsQuery.isError && (
          <>
            <TableContainer sx={outlinedMaterialTableSx}>
              <Table
                aria-label="Avaliações de campo de calor"
                sx={{ minWidth: 1000 }}
              >
                <TableHead>
                  <TableRow>
                    {[
                      'Identificação da ficha',
                      'Vínculos',
                      'Data da coleta',
                      'IBUTG sem ajuste (°C)',
                      'Metabolismo (W)',
                      'Situação',
                      'Última edição por',
                      'Correções',
                      'Ações',
                    ].map((label) => (
                      <TableCell key={label}>{label}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered
                    .slice(currentPage * limit, (currentPage + 1) * limit)
                    .map((record) => (
                      <TableRow key={record.id}>
                        <TableCell sx={{ minWidth: 240 }}>
                          {record.source.name}
                        </TableCell>
                        <TableCell sx={{ minWidth: 180 }}>
                          {bindingName(record.source)}
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          {date(record.quantity.measuredOn)}
                        </TableCell>
                        <TableCell>{number(record.quantity.ibtug)}</TableCell>
                        <TableCell>{number(record.quantity.mw)}</TableCell>
                        <TableCell>{heatCollectionStatus(record)}</TableCell>
                        <TableCell>
                          {record.source.fieldSheet?.revisions.at(-1)?.actor
                            .name ||
                            (record.actorId == null
                              ? 'Não identificado'
                              : String(record.actorId) === String(user?.id)
                                ? user?.name || `Usuário ${record.actorId}`
                                : `Usuário ${record.actorId}`)}
                        </TableCell>
                        <TableCell>{record.corrections.length}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={3}>
                            <SActionButton
                              appearance="command"
                              startIcon={<VisibilityOutlined />}
                              onClick={() =>
                                open(record.source, 'VIEW', record)
                              }
                            >
                              Abrir ficha
                            </SActionButton>
                            {record.source.fieldSheet && (
                              <SActionButton
                                appearance="command"
                                startIcon={<LinkOutlined />}
                                onClick={() =>
                                  editLink(record.source.fieldSheet!)
                                }
                              >
                                {record.source.fieldSheet.riskDataId
                                  ? 'Revisar vínculos'
                                  : 'Vincular'}
                              </SActionButton>
                            )}
                            {record.current && (
                              <SActionButton
                                appearance="command"
                                startIcon={<EditOutlined />}
                                onClick={() =>
                                  open(record.source, 'CORRECTION', record)
                                }
                              >
                                Corrigir
                              </SActionButton>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  {!filtered.length && (
                    <TableRow>
                      <TableCell colSpan={9}>
                        {search
                          ? 'Nenhuma ficha corresponde à pesquisa.'
                          : 'Nenhuma avaliação de campo lançada. Use Adicionar avaliação de campo para iniciar.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              sx={{
                '&& .MuiTablePagination-selectLabel, && .MuiTablePagination-displayedRows':
                  { color: 'text.primary' },
              }}
              component="div"
              count={filtered.length}
              page={currentPage}
              rowsPerPage={limit}
              rowsPerPageOptions={[10, 25, 50]}
              onPageChange={(_, value) => setPage(value)}
              onRowsPerPageChange={(event) => {
                setLimit(Number(event.target.value));
                setPage(0);
              }}
              labelRowsPerPage="Linhas por página:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}–${to} de ${count}`
              }
              getItemAriaLabel={(type) =>
                type === 'next' ? 'Próxima página' : 'Página anterior'
              }
            />
          </>
        )}
      <Dialog
        open={!!editingLink}
        onClose={() => {
          if (!linkSaving) {
            setEditingLink(null);
          }
        }}
        fullWidth
        maxWidth="sm"
        aria-labelledby="heat-add-title"
        PaperProps={{ sx: { borderRadius: '24px', color: 'text.primary' } }}
      >
        <DialogContent
          sx={{
            p: 10,
            '&& .MuiTypography-root:not([data-heat-binding-name]):not(h3 span)':
              { color: 'text.primary' },
            '& .MuiInputLabel-root': { color: 'text.secondary' },
          }}
        >
          <SModalHeader
            onClose={() => {
              if (!linkSaving) {
                setEditingLink(null);
              }
            }}
            title={
              <Typography
                id="heat-add-title"
                component="h2"
                sx={{ fontSize: 20, fontWeight: 400 }}
              >
                Vínculos e identificação da ficha
              </Typography>
            }
          />
          <Stack spacing={10}>
            <TextField
              label="Identificação da ficha"
              fullWidth
              value={sheetName}
              inputProps={{ maxLength: 160 }}
              onChange={(event) => setSheetName(event.target.value)}
            />
            <Stack spacing={4}>
              <Typography
                component="h3"
                sx={{ fontSize: 16, fontWeight: 700, lineHeight: 1.4 }}
              >
                Vínculos{' '}
                <Typography
                  component="span"
                  sx={{
                    fontSize: 13,
                    fontWeight: 400,
                    color: 'text.secondary',
                  }}
                >
                  (opcionais)
                </Typography>
              </Typography>
              <HeatBindingPicker
                companyId={companyId}
                workspaceId={workspaceId}
                value={selected}
                onChange={setSelected}
                sheetId={editingLink?.id}
                sheetName={sheetName}
                withdrawals={withdrawals}
                onWithdrawals={setWithdrawals}
                revision={
                  editingLink?.quantity?.heatMeasurementTimeline?.revision
                }
                review
                eligible={
                  !!(
                    editingLink?.quantity?.heatAssessment?.reviewed &&
                    editingLink.quantity.measuredOn &&
                    editingLink.quantity.heatResult?.valid &&
                    !editingLink.quantity.heatResult.nr15.scopeMissing.length
                  )
                }
                adoptions={adoptions}
                onAdoptions={setAdoptions}
              />
            </Stack>
            <Alert severity="info">
              Vincular a ficha não transfere automaticamente seus resultados
              para a avaliação de risco.
            </Alert>
            {linkError && <Alert severity="error">{linkError}</Alert>}
            {editingLink && (
              <Box component="details">
                <Box component="summary">Histórico da ficha e dos vínculos</Box>
                {editingLink.revisions.map((entry) => (
                  <Typography
                    key={entry.revision}
                    variant="body2"
                    sx={{ mt: 4 }}
                  >
                    Revisão {entry.revision} ·{' '}
                    {entry.action === 'CREATE'
                      ? 'Criação'
                      : entry.action === 'LINK'
                        ? 'Vínculo / identificação'
                        : 'Correção'}{' '}
                    · {entry.actor.name} ·{' '}
                    {new Date(entry.createdAt).toLocaleString('pt-BR')} ·{' '}
                    {bindingIds(entry.snapshot)
                      .map((id) => bindingNames.get(id) || id)
                      .join(' · ') || 'Sem vínculo'}
                    {entry.snapshot.jobChanges?.map(
                      (event: any) =>
                        ' · ' +
                        (bindingNames.get(event.id) || event.id) +
                        (event.include
                          ? ' · Inclusão de '
                          : ' · Exclusão de ') +
                        jobNames([event.job]),
                    )}
                    {entry.snapshot.withdrawn?.map(
                      (id: string) =>
                        ' · Adoção desfeita em ' + (bindingNames.get(id) || id),
                    )}
                    {entry.snapshot.restored?.map(
                      (item: any) =>
                        ' · ' +
                        jobNames([item.job]) +
                        ' mantido em ' +
                        (bindingNames.get(item.to) || item.to) +
                        ' após retirada de ' +
                        (bindingNames.get(item.from) || item.from),
                    )}
                    {entry.snapshot.adoptions?.length
                      ? ' · Adoção em ' +
                        entry.snapshot.adoptions
                          .map((id: string) => {
                            const scope = entry.snapshot.adoptionScopes?.find(
                              (item: { id: string }) => item.id === id,
                            );
                            return (
                              (bindingNames.get(id) || id) +
                              (scope
                                ? ' — ' +
                                  jobNames(scope.jobs) +
                                  (scope.excluded.length
                                    ? ' · Já contemplados: ' +
                                      jobNames(scope.excluded)
                                    : '')
                                : '')
                            );
                          })
                          .join(', ')
                      : ''}
                  </Typography>
                ))}
              </Box>
            )}
          </Stack>
          <SModalButtons
            loading={linkSaving}
            onClose={() => {
              setEditingLink(null);
            }}
            buttons={[
              { text: 'Cancelar', disabled: linkSaving },
              {
                text: 'Salvar',
                disabled: !sheetName.trim(),
                onClick: saveLink,
              },
            ]}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
