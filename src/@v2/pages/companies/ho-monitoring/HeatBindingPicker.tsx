import { useQuery } from 'react-query';
import { api } from 'core/services/apiClient';
import {
  jobNames,
  editedHeatJobs,
  type JobEdit,
  type HeatJob,
  restorationOptions,
  type Withdrawal,
  type Transfer,
  planHeatAdoption,
  type Adoption,
  type HeatSource,
} from './ho-heat-records';
import { useState } from 'react';
import {
  Alert,
  Tooltip,
  Autocomplete,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal';
import { EntityCategoryPicker } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/components/RiskToolTopButtons/EntityCategoryPicker';
import { ViewsDataEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/utils/view-data-type.constant';
import { HomoTypeEnum } from 'core/enums/homo-type.enum';
import { useMutUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { characterizationDisplayName } from 'core/utils/risk-linkage-guards.util';

export function useHeatSources(companyId: string, workspaceId: string) {
  return useQuery<HeatSource[]>(
    ['ho-heat-assessments', companyId, workspaceId],
    async () =>
      (
        await api.get(
          `v2/companies/${companyId}/workspaces/${workspaceId}/ho-campaigns/heat-assessments`,
        )
      ).data,
    {
      enabled: !!companyId && !!workspaceId,
      refetchOnMount: 'always',
      staleTime: 0,
    },
  );
}
type Origin = { id: string; name: string; type: ViewsDataEnum };
type Props = {
  companyId: string;
  workspaceId: string;
  fallbackName?: string;
  value: string[];
  sheetId?: string;
  sheetName: string;
  jobEdits?: JobEdit[];
  onJobEdits?: (items: JobEdit[]) => void;
  withdrawals: Withdrawal[];
  onWithdrawals: (items: Withdrawal[]) => void;
  revision?: number;
  review?: boolean;
  eligible?: boolean;
  adoptions: Adoption[];
  onAdoptions: (items: Adoption[]) => void;
  onChange: (ids: string[], name: string) => void;
};
function originName(source: HeatSource) {
  const gse =
    source.homogeneousGroup &&
    !source.homogeneousGroup.type &&
    !source.hierarchyId &&
    !/^GSE\b/i.test(source.name);
  return (gse ? 'GSE ' : '') + '“' + source.name + '”';
}
export function HeatBindingName({ bindingLabel }: { bindingLabel: string }) {
  return (
    <Typography
      data-heat-binding-name
      aria-live="polite"
      sx={{
        fontSize: 16,
        overflowWrap: 'anywhere',
        fontWeight: bindingLabel === 'Sem vínculo' ? 400 : 700,
        color:
          bindingLabel === 'Sem vínculo' ? 'text.secondary' : 'primary.border',
      }}
    >
      {bindingLabel}
    </Typography>
  );
}
export function HeatBindingPicker({
  companyId,
  workspaceId,
  value,
  fallbackName,
  sheetId,
  sheetName,
  jobEdits = [],
  onJobEdits,
  withdrawals,
  onWithdrawals,
  revision,
  review,
  eligible,
  adoptions,
  onAdoptions,
  onChange,
}: Props) {
  const sources = useHeatSources(companyId, workspaceId);
  const [reviewId, setReviewId] = useState('');
  const [candidate, setCandidate] = useState<{
    job: HeatJob;
    include: boolean;
    updatedAt: string;
  } | null>(null);
  const [filter, setFilter] = useState('');
  const closeJobs = () => {
    setReviewId('');
    setCandidate(null);
    setFilter('');
  };
  const [partial, setPartial] = useState<ReturnType<
    typeof planHeatAdoption
  > | null>(null);
  const [all, setAll] = useState(false);
  const [pending, setPending] = useState<Origin | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const context = useQuery<{
    factor: { id: string; name: string } | null;
    groupId: string | null;
  }>(
    ['ho-heat-binding-context', companyId, workspaceId],
    async () =>
      (
        await api.get(
          `v2/companies/${companyId}/workspaces/${workspaceId}/ho-campaigns/heat-binding-context`,
        )
      ).data,
    { enabled: all && !!companyId && !!workspaceId, retry: 1 },
  );
  const heat = context.data?.factor;
  const riskFactorGroupDataId = context.data?.groupId;
  const ready = !!heat && !!riskFactorGroupDataId && !context.isError;
  const mutation = useMutUpsertRiskData();
  const options = sources.data || [];
  const lookup = (id: string) => options.find((row) => row.id === id);
  const [prompt, setPrompt] = useState<{
    source: HeatSource;
    unlink: boolean;
    steps: ReturnType<typeof restorationOptions>;
    transfers: Transfer[];
    target?: string;
  } | null>(null);
  const step = prompt?.steps[0];
  const withdrawn = (id: string) => withdrawals.some((w) => w.id === id);
  const transfers = withdrawals.flatMap((w) => w.transfers);
  const selectedRows = options
    .filter((row) => value.includes(row.id) && !withdrawn(row.id))
    .map((row) => {
      const additions = row.coverageJobs?.filter((job) =>
        transfers.some((t) => t.id === row.id && t.jobId === job.id),
      );
      if (!additions?.length && !jobEdits.some((edit) => edit.id === row.id))
        return row;
      const origin = row.json.fieldOrigin;
      return {
        ...row,
        json: {
          ...row.json,
          fieldOrigin: {
            ...origin,
            jobs: [...editedHeatJobs(row, jobEdits), ...(additions || [])],
          },
        },
      };
    });
  const reviewing = lookup(reviewId);
  const included = reviewing ? editedHeatJobs(reviewing, jobEdits) : [];
  const roster = new Map<string, HeatJob>();
  for (const job of reviewing?.json?.fieldOrigin?.jobs ?? [])
    roster.set(job.id, job);
  for (const job of reviewing?.coverageJobs ?? []) roster.set(job.id, job);
  const conflictFor = (job: HeatJob) =>
    selectedRows.find((other) => {
      if (other.id === reviewId) return false;
      const pending = adoptions.find((item) => item.id === other.id);
      const q = other.json;
      const saved =
        sheetId &&
        q?.fieldOrigin?.id === sheetId &&
        q.fieldOrigin.revision === revision &&
        q.heatAssessment?.reviewed;
      const ids: string[] =
        pending?.jobIds ??
        (saved
          ? (q.fieldOrigin.jobs ?? other.coverageJobs ?? []).map(
              (j: HeatJob) => j.id,
            )
          : []);
      return ids.some((id) => id === job.id || job.peers?.includes(id));
    });
  const blocked = (job: HeatJob) => conflictFor(job)?.name;
  const confirmJob = () => {
    if (!candidate || !reviewing || !onJobEdits) return;
    const { job, include, updatedAt } = candidate;
    onJobEdits([
      ...jobEdits,
      { id: reviewId, jobId: job.id, include, updatedAt, confirmed: true },
    ]);
    setCandidate(null);
  };
  const label = (id: string) =>
    lookup(id)?.name ||
    (value.length === 1 && fallbackName) ||
    'Vínculo indisponível';
  const finishWithdrawal = (
    source: HeatSource,
    unlink: boolean,
    items: Transfer[],
  ) => {
    if (unlink) {
      const ids = value.filter((key) => key !== source.id);
      onChange(ids, ids.map(label).join(' · '));
    }
    onWithdrawals([
      ...withdrawals,
      { id: source.id, updatedAt: source.updatedAt!, transfers: items },
    ]);
    onAdoptions([]);
    setPrompt(null);
  };
  const startWithdrawal = (source: HeatSource, unlink: boolean) => {
    const steps = restorationOptions(source, selectedRows, sheetId, revision);
    if (steps.length || !unlink)
      setPrompt({ source, unlink, steps, transfers: [] });
    else finishWithdrawal(source, unlink, []);
  };
  const answer = (keep: boolean) => {
    if (!prompt) return;
    const target =
      step?.targets.length === 1
        ? step.targets[0]
        : step?.targets.find((row) => row.id === prompt.target);
    if (keep && (!target || !step)) return;
    const items = [...prompt.transfers];
    if (keep && target && step)
      items.push({
        id: target.id,
        updatedAt: target.updatedAt!,
        jobId: step.job.id,
        confirmed: true,
      });
    if (prompt.steps.length > 1)
      setPrompt({
        ...prompt,
        steps: prompt.steps.slice(1),
        target: undefined,
        transfers: items,
      });
    else finishWithdrawal(prompt.source, prompt.unlink, items);
  };
  const undoWithdrawal = (id: string) => {
    onWithdrawals(withdrawals.filter((w) => w.id !== id));
    onAdoptions([]);
    if (!value.includes(id)) {
      const ids = [...value, id];
      onChange(ids, ids.map(label).join(' · '));
    }
  };
  const origin = (row: HeatSource) =>
    row.hierarchyId || row.homogeneousGroupId || row.id;
  const duplicate = (row: HeatSource) =>
    value.some(
      (id) =>
        id === row.id || (lookup(id) && origin(lookup(id)!) === origin(row)),
    );
  const change = (row: HeatSource | null) => {
    setPending(null);
    if (!row) return;
    if (withdrawn(row.id)) {
      undoWithdrawal(row.id);
      setAll(false);
      return;
    }
    if (duplicate(row)) {
      setError('Esta origem já está vinculada.');
      return;
    }
    const ids = [...value, row.id];
    onChange(ids, ids.map(label).join(' · '));
    setError('');
    setAll(false);
  };
  async function resolve(origin: Origin, confirmed = false) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const find = async () => {
        const result = await sources.refetch({ throwOnError: true });
        const matches =
          result.data?.filter(
            (item) =>
              item.homogeneousGroupId === origin.id ||
              item.hierarchyId === origin.id,
          ) || [];
        if (matches.length > 1)
          throw Error(
            'Há mais de um vínculo de calor nesta origem. Selecione o registro em Com calor vinculado.',
          );
        return matches[0];
      };
      const existing = await find();
      if (existing) return change(existing);
      if (!confirmed) {
        setPending(origin);
        return;
      }
      if (!riskFactorGroupDataId || !heat)
        throw Error(
          'Não foi possível identificar um único fator Calor e o levantamento da empresa. Confira o cadastro de riscos.',
        );
      await mutation.mutateAsync({
        companyId,
        workspaceId,
        homogeneousGroupId: origin.id,
        riskId: heat.id,
        riskFactorGroupDataId,
        keepEmpty: true,
        ...(origin.type === ViewsDataEnum.HIERARCHY
          ? { type: HomoTypeEnum.HIERARCHY }
          : {}),
      });
      const linked = await find();
      if (!linked)
        throw Error(
          'O vínculo ainda não aparece neste estabelecimento. Confira o cadastro antes de continuar.',
        );
      change(linked);
    } catch (err) {
      setPending(null);
      setError(
        err instanceof Error && !('response' in err)
          ? err.message
          : 'Não foi possível verificar ou vincular o calor. Confira a origem e tente novamente.',
      );
    } finally {
      setBusy(false);
    }
  }
  if (!companyId || !workspaceId)
    return (
      <Alert severity="warning">
        Reabra a ficha no estabelecimento selecionado para carregar as origens.
      </Alert>
    );
  return (
    <Stack spacing={5}>
      {withdrawals.map((w) => (
        <Stack key={w.id} spacing={2}>
          <Typography>
            Ao salvar, a medição “{sheetName}” deixará de valer em “
            {label(w.id)}”.
          </Typography>
          {w.transfers.map((t) => (
            <Typography key={t.jobId}>
              {jobNames(
                lookup(t.id)?.coverageJobs?.filter((j) => j.id === t.jobId) ||
                  [],
              )}{' '}
              continuará com a medição por “{label(t.id)}”.
            </Typography>
          ))}
          <Box>
            <SActionButton onClick={() => undoWithdrawal(w.id)}>
              Cancelar retirada
            </SActionButton>
          </Box>
        </Stack>
      ))}
      {options.some(
        (row) =>
          sheetId &&
          row.json?.fieldOrigin?.id === sheetId &&
          row.json.heatAssessment?.reviewed &&
          !value.includes(row.id) &&
          !withdrawn(row.id),
      ) && (
        <Alert severity="warning">
          Ao salvar, os resultados adotados nos vínculos removidos ficarão
          pendentes de revisão.
        </Alert>
      )}
      {!value.length && <HeatBindingName bindingLabel="Sem vínculo" />}
      {value.some((id) =>
        lookup(id)?.overlapIds?.some((other) => value.includes(other)),
      ) && (
        <Alert severity="warning">
          Há cargos em comum. Cada cargo pode receber esta medição uma única
          vez.
        </Alert>
      )}
      {value.map((id) => {
        const row = lookup(id);
        const current = row?.json;
        const own = !!sheetId && current?.fieldOrigin?.id === sheetId;
        const adopted =
          own &&
          current.fieldOrigin.revision === revision &&
          current.heatAssessment?.reviewed &&
          current.heatScenarioContext === row?.heatScenarioContextCurrent;
        const editingJobs = jobEdits.some((edit) => edit.id === id);
        const receiving = transfers.some((t) => t.id === id);
        const visibleJobs = selectedRows.find((source) => source.id === id)
          ?.json?.fieldOrigin?.jobs as HeatJob[] | undefined;
        const marked = adoptions.some((item) => item.id === id);
        const plan =
          row &&
          planHeatAdoption(row, selectedRows, sheetId, revision, adoptions);
        const undo = (removeLink = false) => {
          // Keep independent confirmations. Never widen a partial consent silently.
          const remaining = removeLink
            ? selectedRows.filter((source) => source.id !== id)
            : selectedRows;
          const retained: Adoption[] = [];
          for (const item of adoptions) {
            const source = lookup(item.id);
            if (item.id === id || !source) continue;
            const { decision } = planHeatAdoption(
              source,
              remaining,
              sheetId,
              revision,
              retained,
            );
            if (
              item.updatedAt === decision.updatedAt &&
              item.jobIds.length === decision.jobIds.length &&
              item.jobIds.every((key) => decision.jobIds.includes(key)) &&
              item.excludedIds.length === decision.excludedIds.length &&
              item.excludedIds.every((key) =>
                decision.excludedIds.includes(key),
              )
            )
              retained.push(item);
          }
          onAdoptions(retained);
        };
        return (
          <Stack key={id} spacing={2}>
            <HeatBindingName bindingLabel={label(id)} />
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                flexWrap: 'wrap',
              }}
            >
              <Typography variant="body2">
                {withdrawn(id)
                  ? 'Retirada ao salvar'
                  : marked
                    ? 'Adoção selecionada'
                    : adopted
                      ? 'Resultado adotado'
                      : own
                        ? 'Revisão necessária'
                        : 'Sem adoção desta ficha'}
              </Typography>
              {adopted && review && !withdrawn(id) && row?.updatedAt && (
                <SActionButton
                  disabled={busy || receiving || editingJobs}
                  onClick={() => startWithdrawal(row, false)}
                >
                  Desfazer adoção
                </SActionButton>
              )}
              {!withdrawn(id) && (
                <SActionButton
                  disabled={busy || receiving || editingJobs}
                  onClick={() => {
                    if (adopted && row?.updatedAt) {
                      startWithdrawal(row, true);
                      return;
                    }
                    const ids = value.filter((key) => key !== id);
                    onChange(ids, ids.map(label).join(' · '));
                    undo(true);
                  }}
                >
                  Remover vínculo
                </SActionButton>
              )}
            </Box>
            {review && !adopted && row?.activities?.realActivity && (
              <Typography variant="body2">
                {row.activities.realActivity}
              </Typography>
            )}
            {adopted && !withdrawn(id) && visibleJobs && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  flexWrap: 'wrap',
                }}
              >
                <Tooltip
                  title={
                    jobNames(visibleJobs.slice(0, 6)) +
                    (visibleJobs.length > 6 ? '…' : '')
                  }
                  arrow
                >
                  <Typography tabIndex={0} variant="body2">
                    {visibleJobs.length}{' '}
                    {visibleJobs.length === 1
                      ? 'cargo contemplado'
                      : 'cargos contemplados'}
                    {editingJobs ? ' · Alterações ao salvar' : ''}
                  </Typography>
                </Tooltip>
                {review && onJobEdits && row?.updatedAt && !receiving && (
                  <SActionButton
                    disabled={busy}
                    onClick={() => setReviewId(id)}
                  >
                    Revisar cargos contemplados
                  </SActionButton>
                )}
                {editingJobs && onJobEdits && (
                  <SActionButton
                    onClick={() =>
                      onJobEdits(jobEdits.filter((e) => e.id !== id))
                    }
                  >
                    Descartar revisão
                  </SActionButton>
                )}
              </Box>
            )}
            {review &&
              !adopted &&
              !withdrawn(id) &&
              plan &&
              eligible &&
              row?.updatedAt &&
              (marked ? (
                <Box>
                  <Typography variant="body2">
                    {plan.decision.partial
                      ? 'Adoção parcial'
                      : 'Adoção integral'}{' '}
                    ao salvar: {jobNames(plan.included)}
                  </Typography>
                  <SActionButton onClick={() => undo()}>
                    Desmarcar adoção
                  </SActionButton>
                </Box>
              ) : !plan.included.length ? (
                <Typography role="status" variant="body2">
                  {plan.excluded.length
                    ? 'Adoção bloqueada. Todos os cargos já estão contemplados por esta medição.'
                    : 'Nenhum cargo identificado para adoção.'}
                </Typography>
              ) : plan.excluded.length ? (
                <Box>
                  <SActionButton onClick={() => setPartial(plan)}>
                    Revisar adoção parcial
                  </SActionButton>
                </Box>
              ) : (
                <Box component="label" sx={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={false}
                    onChange={() => onAdoptions([...adoptions, plan.decision])}
                  />{' '}
                  Confirmo que a coleta representa estes cargos e quero adotar o
                  resultado ao salvar: {jobNames(plan.included)}.
                  {current?.heatMeasurementTimeline || current?.ibtug
                    ? ' O resultado atual ficará no histórico.'
                    : ''}
                </Box>
              ))}
          </Stack>
        );
      })}
      {review && !!value.length && !eligible && (
        <Typography variant="body2">
          Para adotar, complete a medição, a data e a revisão profissional.
        </Typography>
      )}
      <Box
        role="group"
        aria-label="Filtrar origens"
        sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}
      >
        {['Com calor vinculado', 'Todas as origens'].map((label, i) => (
          <SActionButton
            key={label}
            size="small"
            disabled={busy}
            aria-pressed={all === !!i}
            appearance={all === !!i ? 'brand-light' : 'glass'}
            onClick={() => {
              setAll(!!i);
              setError('');
            }}
          >
            {label}
          </SActionButton>
        ))}
      </Box>
      {all ? (
        <>
          <Box sx={{ pointerEvents: busy ? 'none' : 'auto' }}>
            <EntityCategoryPicker
              label="Escolher origem"
              companyId={companyId}
              standaloneWorkspaceId={workspaceId}
              active={pending?.type ?? ViewsDataEnum.CHARACTERIZATION}
              onChoose={(type, entity, applied) => {
                applied?.();
                const [id, scope] = entity.id.split('//');
                if (!id || (scope && scope !== workspaceId)) {
                  setError('Selecione uma origem deste estabelecimento.');
                  return;
                }
                const name =
                  type === ViewsDataEnum.CHARACTERIZATION
                    ? characterizationDisplayName(
                        entity.description,
                        entity.name,
                      )
                    : entity.name;
                void resolve({ id, type, name: name || entity.name });
              }}
            />
          </Box>
        </>
      ) : (
        <Autocomplete
          key={value.join(',')}
          disabled={busy}
          loading={sources.isFetching}
          openText="Abrir"
          closeText="Fechar"
          clearText="Limpar vínculo"
          loadingText="Carregando origens…"
          renderOption={(props, item) => (
            <li {...props} key={item.id}>
              {item.name}
            </li>
          )}
          options={options.filter((row) => !duplicate(row))}
          value={null}
          getOptionLabel={(item) => item.name}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          onChange={(_, item) => change(item)}
          noOptionsText="Nenhuma origem encontrada. Consulte Todas as origens."
          renderInput={(params) => (
            <TextField
              {...params}
              InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
              label="Pesquisar origem com calor"
              placeholder="Digite para pesquisar"
            />
          )}
        />
      )}
      {busy && (
        <Typography role="status" variant="caption">
          Verificando vínculo…
        </Typography>
      )}
      {(error || sources.isError) && (
        <Alert severity="error">
          {error || 'Não foi possível carregar os vínculos.'}
        </Alert>
      )}
      <Dialog
        open={!!reviewId}
        fullWidth
        maxWidth="sm"
        onClose={closeJobs}
        aria-labelledby="review-heat-jobs"
      >
        <DialogTitle id="review-heat-jobs">
          {candidate
            ? candidate.include
              ? 'Incluir cargo?'
              : 'Excluir cargo da medição?'
            : 'Revisar cargos contemplados'}
        </DialogTitle>
        <DialogContent>
          {reviewing && (
            <Stack spacing={4}>
              <Typography variant="body2">Medição “{sheetName}”</Typography>
              <HeatBindingName bindingLabel={originName(reviewing)} />
              {candidate ? (
                <>
                  <Typography fontWeight={700}>
                    {jobNames([candidate.job])}
                  </Typography>
                  <Typography>
                    {candidate.include
                      ? 'Confirma que a medição representa o trabalho desse cargo e pode ser usada para ele?'
                      : 'Confirma que a medição deve deixar de valer para esse cargo? O cargo permanece no grupo.'}
                  </Typography>
                  {candidate.updatedAt !== reviewing.updatedAt && (
                    <Alert severity="warning">
                      A avaliação mudou. Volte e confira os cargos.
                    </Alert>
                  )}
                </>
              ) : (
                <>
                  {roster.size > 6 && (
                    <TextField
                      size="small"
                      label="Pesquisar cargo ou setor"
                      value={filter}
                      onChange={(event) => setFilter(event.target.value)}
                    />
                  )}
                  {Array.from(roster.values())
                    .filter((job) =>
                      jobNames([job])
                        .toLocaleLowerCase('pt-BR')
                        .includes(filter.trim().toLocaleLowerCase('pt-BR')),
                    )
                    .map((job) => {
                      const has = included.some((j) => j.id === job.id);
                      const edit = jobEdits.find(
                        (e) => e.id === reviewId && e.jobId === job.id,
                      );
                      const conflict = !has && blocked(job);
                      const last = has && included.length === 1;
                      return (
                        <Box
                          key={job.id}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 3,
                            flexWrap: 'wrap',
                            py: 2,
                            borderBottom: 1,
                            borderColor: 'divider',
                          }}
                        >
                          <Box
                            sx={{
                              flex: '1 1 180px',
                              minWidth: 0,
                              overflowWrap: 'anywhere',
                            }}
                          >
                            <Typography fontWeight={600}>{job.name}</Typography>
                            <Typography variant="body2">
                              {job.sector ? job.sector + ' · ' : ''}
                              {edit
                                ? edit.include
                                  ? 'Inclusão ao salvar'
                                  : 'Exclusão ao salvar'
                                : has
                                  ? 'Contemplado'
                                  : conflict
                                    ? 'Já contemplado em ' + conflict
                                    : 'Disponível para inclusão'}
                            </Typography>
                          </Box>
                          {edit ? (
                            <SActionButton
                              disabled={!!conflict || (edit.include && last)}
                              onClick={() =>
                                onJobEdits?.(jobEdits.filter((e) => e !== edit))
                              }
                            >
                              Desfazer
                            </SActionButton>
                          ) : (
                            !conflict && (
                              <SActionButton
                                disabled={
                                  last &&
                                  jobEdits.some((e) => e.id === reviewId)
                                }
                                onClick={() => {
                                  if (last) {
                                    closeJobs();
                                    startWithdrawal(reviewing, false);
                                    return;
                                  }
                                  setCandidate({
                                    job,
                                    include: !has,
                                    updatedAt: reviewing.updatedAt!,
                                  });
                                }}
                              >
                                {last
                                  ? 'Desfazer adoção'
                                  : has
                                    ? 'Excluir'
                                    : 'Incluir'}
                              </SActionButton>
                            )
                          )}
                        </Box>
                      );
                    })}
                  <Typography variant="body2">
                    As alterações serão aplicadas ao salvar a avaliação
                    revisada.
                  </Typography>
                </>
              )}
            </Stack>
          )}
        </DialogContent>
        <SModalButtons
          sx={{ px: 8, pb: 8 }}
          onClose={closeJobs}
          buttons={
            candidate
              ? [
                  { text: 'Cancelar', onClick: () => setCandidate(null) },
                  {
                    text: candidate.include
                      ? 'Confirmar inclusão'
                      : 'Confirmar exclusão',
                    disabled:
                      !reviewing ||
                      candidate.updatedAt !== reviewing.updatedAt ||
                      (candidate.include && !!blocked(candidate.job)),
                    onClick: confirmJob,
                  },
                ]
              : [{ text: 'Fechar', appearance: 'glass', onClick: closeJobs }]
          }
        />
      </Dialog>
      <Dialog
        open={!!prompt}
        onClose={() => setPrompt(null)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="keep-heat-job"
      >
        <DialogTitle id="keep-heat-job">
          {step
            ? 'Manter a medição para o cargo de ' + step.job.name + '?'
            : 'Desfazer a adoção?'}
        </DialogTitle>
        {prompt && (
          <DialogContent>
            <Stack spacing={5}>
              {step ? (
                <>
                  <Typography>
                    A medição{' '}
                    <strong>
                      “{sheetName || prompt.source.json.measuredOn}”
                    </strong>{' '}
                    foi usada em{' '}
                    {[prompt.source, ...step.targets]
                      .map(originName)
                      .join(' e ')}
                    . Como o cargo de <strong>{jobNames([step.job])}</strong>{' '}
                    fazia parte de{' '}
                    {step.targets.length === 1 ? 'ambos' : 'mais de um grupo'},
                    ele foi incluído apenas em {originName(prompt.source)} para
                    evitar a contagem em dobro.
                  </Typography>
                  <Typography>
                    Você está retirando a medição de{' '}
                    <strong>{originName(prompt.source)}</strong>. Se escolher
                    “Não manter”, o cargo de {step.job.name} ficará sem essa
                    medição.
                  </Typography>
                  {step.targets.length === 1 ? (
                    <Typography>
                      Como {step.job.name} também faz parte de{' '}
                      <strong>{originName(step.targets[0])}</strong>, você pode
                      manter a medição por esse grupo. Confirma que “{sheetName}
                      ” representa o trabalho de {step.job.name} e quer
                      mantê-la?
                    </Typography>
                  ) : (
                    <>
                      <Typography>
                        Em qual dos grupos abaixo a medição “{sheetName}”
                        representa o trabalho de {step.job.name}? Escolha onde
                        deseja mantê-la.
                      </Typography>
                      {step.targets.map((t) => (
                        <label key={t.id}>
                          <input
                            type="radio"
                            name="keep-target"
                            checked={prompt.target === t.id}
                            onChange={() =>
                              setPrompt({ ...prompt, target: t.id })
                            }
                          />{' '}
                          {originName(t)}
                        </label>
                      ))}
                    </>
                  )}
                  <Typography variant="body2">
                    A decisão só será aplicada ao salvar. Os cargos dos grupos
                    permanecem os mesmos.
                  </Typography>
                </>
              ) : (
                <Typography>
                  Ao salvar, a medição “{sheetName}” deixará de valer em “
                  {prompt.source.name}”. A ficha continuará vinculada a essa
                  origem.
                </Typography>
              )}
              {!!adoptions.length && (
                <Alert severity="warning">
                  Depois da retirada, confirme novamente as adoções ainda não
                  salvas.
                </Alert>
              )}
            </Stack>
          </DialogContent>
        )}
        <SModalButtons
          sx={{ px: 8, pb: 8 }}
          onClose={() => setPrompt(null)}
          buttons={[
            { text: 'Cancelar', onClick: () => setPrompt(null) },
            ...(step
              ? [
                  {
                    text: 'Não manter',
                    appearance: 'glass' as const,
                    onClick: () => answer(false),
                  },
                ]
              : []),
            {
              text: step ? 'Sim, manter' : 'Desfazer adoção',
              appearance: 'brand-heavy',
              disabled: !!step && step.targets.length > 1 && !prompt?.target,
              onClick: () => answer(!!step),
            },
          ]}
        />
      </Dialog>
      <Dialog
        open={!!partial}
        onClose={() => setPartial(null)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="partial-confirm"
      >
        <DialogTitle id="partial-confirm">Confirmar adoção parcial</DialogTitle>
        {partial && (
          <DialogContent>
            <Stack spacing={5}>
              <HeatBindingName bindingLabel={label(partial.decision.id)} />
              <Typography>
                Já contemplados nesta medição: {jobNames(partial.excluded)}.
              </Typography>
              <Typography sx={{ fontWeight: 700 }}>
                Receberão o resultado: {jobNames(partial.included)}.
              </Typography>
              <Typography>
                Confirma que a coleta representa os cargos que receberão o
                resultado? A adoção será aplicada ao salvar a avaliação. O
                resultado anterior ficará no histórico.
              </Typography>
            </Stack>
          </DialogContent>
        )}
        <SModalButtons
          sx={{ px: 8, pb: 8 }}
          onClose={() => setPartial(null)}
          buttons={[
            { text: 'Cancelar', onClick: () => setPartial(null) },
            {
              text: 'Confirmar adoção parcial',
              appearance: 'brand-heavy',
              onClick: () => {
                if (partial) onAdoptions([...adoptions, partial.decision]);
                setPartial(null);
              },
            },
          ]}
        />
      </Dialog>
      <Dialog
        open={!!pending}
        onClose={() => !busy && setPending(null)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="confirm-heat-link"
      >
        <DialogTitle id="confirm-heat-link">
          Vincular o fator Calor?
        </DialogTitle>
        <DialogContent>
          <Typography>
            Esta origem ainda não tem o fator Calor vinculado.
          </Typography>
          <Typography sx={{ my: 5, fontWeight: 700, overflowWrap: 'anywhere' }}>
            {pending?.name}
          </Typography>
          {!context.isLoading &&
            !context.isFetching &&
            (!ready ? (
              <Alert severity="warning">
                Confira o fator Calor e o levantamento da empresa antes de
                vincular.
              </Alert>
            ) : (
              <Typography variant="body2" sx={{ mb: 4 }}>
                Fator de risco: {heat?.name}
              </Typography>
            ))}
          <Typography variant="body2">
            A confirmação inclui o fator na origem imediatamente. Salve a ficha
            para associar a coleta. O resultado não será adotado
            automaticamente.
          </Typography>
        </DialogContent>
        <SModalButtons
          sx={{ px: 8, pb: 8 }}
          loading={busy}
          onClose={() => !busy && setPending(null)}
          buttons={[
            {
              text: 'Cancelar',
              disabled: busy,
              onClick: () => setPending(null),
            },
            {
              text: 'Vincular fator de risco',
              disabled:
                busy || !ready || context.isLoading || context.isFetching,
              appearance: 'brand-heavy',
              onClick: () => pending && resolve(pending, true),
            },
          ]}
        />
      </Dialog>
    </Stack>
  );
}
