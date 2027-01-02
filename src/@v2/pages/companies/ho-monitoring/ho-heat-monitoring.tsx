import { activeHeatDraft } from './ho-heat-records';
import { useRouter } from 'next/router';
import { HeatCollectionChoices } from './HeatCollectionChoices';
import { HeatSimulator } from './HeatSimulator';
import { HeatBindingPicker, useHeatSources } from './HeatBindingPicker';
import { ModalAutomateSubOffice } from 'components/organisms/modals/ModalAutomateSubOffice';
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { HeatListRow, HeatListFilters } from './HeatListRow';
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
  canEditCollection,
  collectionVersions,
  latestHeatCollection,
  compareHeatDays,
  linkedHeatCollection,
  latestHeatRevision,
  heatCollectionStatus,
  independentHeatSource,
  heatSheetWriter,
  nextHeatCollection,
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
  const [linkTarget, setLinkTarget] = useState<HeatCollection | null>(null);
  const [linkChoices, setLinkChoices] = useState<HeatCollection[]>([]);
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
  const { onStackOpenModal, onOpenOrReplaceModal } = useModal();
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
  const grouped = useMemo(() => {
    const groups = new Map<HeatSource, HeatCollection[]>();
    for (const item of records) {
      if (!groups.has(item.source)) groups.set(item.source, []);
      groups.get(item.source)!.push(item);
    }
    return groups;
  }, [records]);
  const [view, setView] = useState('Atuais');
  const [status, setStatus] = useState('');
  const sources = useMemo(
    () => new Map(query.data?.map((row) => [row.id, row])),
    [query.data],
  );
  const indexed = useMemo(
    () =>
      records.map((record) => ({
        record,
        state: heatCollectionStatus(record),
      })),
    [records],
  );
  const matches = indexed.filter(({ record, state }) =>
    [
      record.source.name,
      bindingName(record.source),
      date(record.quantity.measuredOn),
      state,
      ...(record.quantity.heatCollectors ?? []).map(
        (p: { name: string }) => p.name,
      ),
    ]
      .join(' ')
      .toLocaleLowerCase('pt-BR')
      .includes(search.trim().toLocaleLowerCase('pt-BR')),
  );
  const scoped = matches.filter(
    ({ record }) => view === 'Todas' || latestHeatCollection(record) === (view === 'Atuais'),
  );
  const visible = scoped.filter((row) => !status || row.state === status);
  // Paginate sheets after filtering measurements. Keep the newest matching row as the summary.
  const shown = new Map<HeatSource, typeof visible[number]>();
  for (const row of visible) {
    if (!shown.has(row.record.source)) shown.set(row.record.source, row);
  }
  const filtered = Array.from(shown.values()).sort((a, b) => compareHeatDays(a.record, b.record));
  const currentPage = Math.min(
    page,
    Math.max(0, Math.ceil(filtered.length / limit) - 1),
  );
  const open = (
    source: HeatSource,
    operation: 'NEW_MEASUREMENT' | 'CORRECTION' | 'VIEW',
    record?: HeatCollection,
    history = false,
    replace = false,
  ) => {
    const choices = grouped.get(source) ?? heatCollections([source]);
    if (operation === 'NEW_MEASUREMENT' && !replace && !source.json?.heatDrafts?.new) {
      const edits = choices.filter(item => canEditCollection(item) &&
        activeHeatDraft(item));
      if (edits.length) {
        onStackOpenModal(ModalEnum.QUANTITY_ADD, {
          type: 'HEAT', heatFieldOperation: 'VIEW', heatFieldSourceName: source.name,
          heatSelection: () => <Stack spacing={4} my={5}>
            <Typography component="h2" color="text.primary" fontWeight={600}>
              Há uma edição em andamento nesta ficha
            </Typography>
            {edits.map(item => (
              <SActionButton key={item.id} appearance="brand-light"
                onClick={() => open(source, 'CORRECTION', item, false, true)}>
                Retomar edição de {date(item.quantity.measuredOn)} · Rev. {item.corrections.length + 1}
              </SActionButton>
            ))}
            <SActionButton appearance="glass"
              onClick={() => open(source, 'NEW_MEASUREMENT', undefined, false, true)}>
              Iniciar outra medição e manter o rascunho
            </SActionButton>
          </Stack>,
        });
        return;
      }
    }
    if (!record && choices.length > 1 && operation !== 'NEW_MEASUREMENT' && !history) {
      onStackOpenModal(ModalEnum.QUANTITY_ADD, {
        type: 'HEAT', heatFieldOperation: 'VIEW', heatFieldSourceName: source.name,
        heatSelection: () => <Stack spacing={4} my={5}>
          <Typography component="h2" color="text.primary" fontWeight={600}>
            {operation === 'CORRECTION' ? 'Selecione a medição para corrigir' : 'Selecione a medição para consultar'}
          </Typography>
          {operation === 'CORRECTION' && choices.some(item => !canEditCollection(item)) && <Typography color="text.secondary">Registros antigos sem ficha estruturada estão disponíveis apenas para consulta.</Typography>}
          <HeatCollectionChoices records={choices} correcting={operation === 'CORRECTION'}
            choose={item => open(source, canEditCollection(item) ? operation : 'VIEW', item, false, true)} />
        </Stack>,
      });
      return;
    }
    if (!record && operation !== 'NEW_MEASUREMENT') record = choices[0];
    if (record && !canEditCollection(record)) operation = 'VIEW';
    const slot = operation === 'NEW_MEASUREMENT' ? 'new' : String(record?.collectionRevision ?? 'current');
    const draft = operation === 'VIEW' ? undefined : slot !== 'new' && record ? activeHeatDraft(record) : source.json?.heatDrafts?.[slot];
    const base = record?.quantity ?? source.json;
    const quantity = draft ?? (
      operation === 'NEW_MEASUREMENT' && source.fieldSheet?.revision
        ? nextHeatCollection(source.json)
        : operation === 'NEW_MEASUREMENT'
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
        : record?.quantity || source.json || {});
    let lastSheet = source.fieldSheet;
    const saveSheet =
      source.fieldSheet &&
      heatSheetWriter(
        source.fieldSheet,
        fieldEndpoint,
        async (url, body) =>
          (await api.post<IndependentHeatSheet>(url, body)).data,
        record?.collectionRevision,
      );
    const latest = choices[0]?.quantity.measuredOn;
    const head = record && latestHeatRevision(choices, record);
    (replace ? onOpenOrReplaceModal : onStackOpenModal)(ModalEnum.QUANTITY_ADD, {
      ...quantity,
      heatDraft: !!quantity.draftOnly,
      heatOfficialName: source.fieldSheet?.name ?? source.name,
      heatOfficialBindings: bindingIds(source.fieldSheet),
      heatDiscardDraft: source.fieldSheet && operation !== 'VIEW' ? async (newMeasurement: boolean) => {
        if (!lastSheet || lastSheet.quantity.draftOnly) return;
        const sheet = (await api.post<IndependentHeatSheet>(fieldEndpoint + '/' + lastSheet.id + '/discard-draft', {
          revision: lastSheet.revision, newMeasurement, collectionRevision: record?.collectionRevision,
        })).data;
        const restored = independentHeatSource(sheet);
        const official = heatCollections([restored]).find(item =>
          record?.collectionRevision == null ? item.current : item.collectionRevision === record.collectionRevision);
        void sheetsQuery.refetch();
        if (!official) throw Error('Medição indisponível');
        open(restored, 'VIEW', official, false, true);
      } : undefined,
      heatMeasurementTimeline: draft && slot !== 'new' ? base.heatMeasurementTimeline : quantity.heatMeasurementTimeline,
      heatOpenRevision: head ? (id: number) => {
        const selected = linkedHeatCollection(choices, source.fieldSheet!.id, String(id));
        if (selected) open(source, selected.snapshotOnly ? 'VIEW' : 'CORRECTION', selected, false, true);
      } : undefined,
      heatRevisionIds: head ? collectionVersions(head.quantity.heatMeasurementTimeline).reverse() : [],
      heatOtherDays: choices.filter(item => item !== record).map(item => item.quantity.measuredOn).filter(Boolean),
      heatOlderNotice: record && (record.latestByDate === false || !choices.includes(record))
        ? (latest && latest > quantity.measuredOn
          ? 'Há medições mais recentes nesta ficha. A última coleta é de ' + date(latest) + '.'
          : record.snapshotOnly ? '' : 'Você está consultando uma coleta anterior desta ficha.') : '',
      id: source.id,
      homogeneousGroupId: source.homogeneousGroupId,
      heatFieldOperation: operation,
      heatOpenHistory: history,
      heatFieldSourceName: draft?.draftName ?? source.name,
      heatBindingLabel: bindingName(source),
      heatIndependent: !!source.fieldSheet,
      heatNewFieldSheet: source.fieldSheet?.revision === 0,
      heatRevisions: source.fieldSheet?.revisions ?? [],
      heatActors: Object.fromEntries(
        (source.fieldSheet?.revisions || []).map((r) => [
          r.actor?.id,
          r.actor?.name,
        ]),
      ),
      heatBindingIds: quantity.draftBindingIds ?? bindingIds(source.fieldSheet),
      heatSheetId: source.fieldSheet?.id,
      heatAdoptions:
        (operation === 'CORRECTION' || !!draft) &&
        source.fieldSheet &&
        user?.id &&
        String(quantity.adoptionDraft?.actorId) === String(user.id)
          ? quantity.adoptionDraft.items
          : [],
      heatWithdrawals: [],
      heatJobEdits: [],
      heatCompanyId: companyId,
      heatWorkspaceId: workspaceId,
      heatOriginalMeasurement: record?.current === false ? base : source.json,
      heatScenarioContextCurrent: source.heatScenarioContextCurrent,
      risk: source.riskFactor,
      type: 'HEAT',
      onCreate: async (
        value: any,
        metadata?: {
          saveMode: 'DRAFT' | 'REVIEW';
          name: string;
          riskDataIds: string[];
          pendingAdoptions?: Adoption[];
          adoptions: Adoption[];
          withdrawals: Withdrawal[];
          jobEdits: JobEdit[];
        },
      ) => {
        if (operation === 'VIEW')
          throw new Error('A consulta não permite salvar alterações.');
        if (saveSheet) {
          const sheet = await saveSheet(value, metadata);
          lastSheet = sheet;
          await Promise.all([sheetsQuery.refetch(), query.refetch()]);
          const selected = metadata?.saveMode === 'DRAFT' && sheet.quantity.heatDrafts?.[value.heatMeasurementChange?.intent === 'NEW_MEASUREMENT' ? 'new' : String(record?.collectionRevision ?? 'current')] || (record?.collectionRevision == null
            ? sheet.quantity : sheet.quantity.fieldUpdates?.[record.collectionRevision]);
          if (!selected) throw Error('Não foi possível conferir a medição salva. Reabra a ficha.');
          return { quantity: selected, sheet };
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

  const { query: route } = useRouter();
  const requested = typeof route.editarFicha === 'string' ? route.editarFicha : '';
  const opened = useRef('');
  const revision = route.revisaoMedicao;
  const linked = requested && (revision === undefined
    ? records.find(record => record.current && record.source.fieldSheet?.id === requested)
    : linkedHeatCollection(records, requested, String(revision)));
  const newest = route.ultimaRevisao === '1';
  const target = linked && newest ? latestHeatRevision(records, linked) : linked;
  const ready = requested && route.tabWorkspaceId === workspaceId && sheetsQuery.isSuccess && query.isSuccess &&
    !query.isFetching && !sheetsQuery.isFetching;
  useEffect(() => {
    const key = requested + '/' + revision + '/' + newest;
    if (!ready || !target || opened.current === key) return;
    opened.current = key;
    open(target.source, revision !== undefined && !newest ? 'VIEW' : canEditCollection(target) ? 'CORRECTION' : 'VIEW', revision === undefined ? undefined : target);
  }, [ready, requested, revision, newest, target, open]);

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
    const options = records.filter(item => item.source.fieldSheet === sheet && canEditCollection(item));
    setLinkChoices(options);
    setLinkTarget(options.length === 1 ? options[0] : null);
    setEditingLink(sheet);
    setSelected(bindingIds(sheet));
    setAdoptions([]);
    setWithdrawals([]);
    setSheetName(sheet.name);
    setLinkError('');
  };
  const saveLink = async () => {
    if (!editingLink || !linkTarget) return;
    setLinkSaving(true);
    setLinkError('');
    try {
      await api.post(`${fieldEndpoint}/${editingLink.id}/link`, {
        revision: editingLink.revision,
        collectionRevision: linkTarget.collectionRevision,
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
        <HeatSimulator companyId={companyId} toolbar />
        <SActionButton
          appearance="command"
          startIcon={<RefreshOutlined />}
          loading={query.isFetching || sheetsQuery.isFetching}
          onClick={() => Promise.all([query.refetch(), sheetsQuery.refetch()])}
        >
          Atualizar
        </SActionButton>
      </STableSearch>
      {ready && !target && (
        <Alert severity="warning">A ficha ou a revisão vinculada não está disponível neste estabelecimento.</Alert>
      )}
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
            <HeatListFilters
              view={view}
              status={status}
              matches={matches}
              scoped={scoped}
              change={(next, filter) => {
                setView(next);
                setStatus(filter);
                setPage(0);
              }}
            />
            <TableContainer sx={outlinedMaterialTableSx}>
              <Table
                aria-label="Avaliações de campo de calor"
                sx={{ minWidth: 940 }}
              >
                <TableHead>
                  <TableRow>
                    {[
                      'Identificação da avaliação',
                      'Data da coleta',
                      'IBTG considerado',
                      'Metabolismo',
                      'Situação',
                      'Ações',
                    ].map((label) => (
                      <TableCell key={label}>{label}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered
                    .slice(currentPage * limit, (currentPage + 1) * limit)
                    .map(({ record, state }) => (
                      <HeatListRow
                        key={record.id}
                        record={record}
                        collections={grouped.get(record.source)!}
                        status={state}
                        sources={sources}
                        user={user}
                        binding={bindingName(record.source)}
                        open={(mode, history, selected) =>
                          open(record.source, mode, selected ?? (history ? record : undefined), history)
                        }
                        editLink={editLink}
                      />
                    ))}
                  {!filtered.length && (
                    <TableRow>
                      <TableCell colSpan={6}>
                        {!records.length
                          ? 'Nenhuma avaliação de campo lançada. Use Adicionar avaliação de campo para iniciar.'
                          : 'Nenhuma avaliação corresponde aos filtros atuais.'}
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
          {!linkTarget ? <Stack spacing={4} my={5}>
            <Typography component="h2" color="text.primary" fontWeight={600}>Selecione a medição para revisar os vínculos e aplicar o resultado</Typography>
            <HeatCollectionChoices records={linkChoices} choose={setLinkTarget} linking />
          </Stack> : <Stack spacing={10}>
            <Box>
              <Typography fontWeight={600}>Medição {linkChoices.length - linkChoices.indexOf(linkTarget)} · {date(linkTarget.quantity.measuredOn)} · Rev. {linkTarget.corrections.length + 1}</Typography>
              {linkTarget.latestByDate === false && <Alert severity="warning" sx={{mt:2}}>Há outra medição nesta ficha. A aplicação usará a coleta selecionada acima.</Alert>}
            </Box>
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
                collectionVersions={collectionVersions(linkTarget.quantity.heatMeasurementTimeline)}
                revision={linkTarget.quantity.heatMeasurementTimeline?.revision}
                review
                eligible={!!(
                  linkTarget.quantity.heatAssessment?.reviewed &&
                  linkTarget.quantity.heatReviewAudit?.actorId &&
                  linkTarget.quantity.measuredOn &&
                  linkTarget.quantity.heatResult?.valid &&
                  !linkTarget.quantity.heatResult.nr15.scopeMissing?.length
                )}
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
                        ' · Aplicação desfeita em ' + (bindingNames.get(id) || id),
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
                      ? ' · Aplicação em ' +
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
          </Stack>}
          <SModalButtons
            loading={linkSaving}
            onClose={() => {
              setEditingLink(null);
            }}
            buttons={!linkTarget ? [{text:'Fechar', onClick: () => setEditingLink(null)}] : [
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
