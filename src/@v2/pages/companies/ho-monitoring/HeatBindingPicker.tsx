import { bindingMeasurementLabel } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-revision-labels';
import { heatTechnicalColor } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-technical-color';
import { bindingEvents } from './heat-binding-events';
import { HeatApplicationSummary } from './HeatApplicationSummary';
import {
  bindingParts,
  BindingTimeline,
  JobList,
  PolicyPreview,
  type BindingReview,
} from './HeatBindingReview';
import { Explain } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatResultComparison';
import type { ReactNode } from 'react';
import Add from '@mui/icons-material/Add';
import Close from '@mui/icons-material/Close';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { HeatValidity } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatValidity';
import { hasHeatMeasurement } from 'core/utils/heat-measurement-history';
import { heatDate, heatPeriod, heatScheduled } from 'core/utils/heat-validity';
import { heatCoverage } from './heat-coverage';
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
  heatApplicationChange,
  type Adoption,
  type HeatSource,
} from './ho-heat-records';
import { useState } from 'react';
import {
  Alert,
  Switch,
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
  collectionVersions?: number[];
  revision?: number;
  review?: boolean;
  context43?: BindingReview;
  directApplication?: boolean;
  confirmInSummary?: boolean;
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
  collectionVersions,
  revision,
  review,
  context43,
  directApplication,
  confirmInSummary,
  eligible,
  adoptions,
  onAdoptions,
  onChange,
}: Props) {
  const sources = useHeatSources(companyId, workspaceId);
  const switchLabel = confirmInSummary
    ? 'Aplicar resultados à empresa (confirmar em 4.4)'
    : 'Aplicar resultados à empresa';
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
  const [adding, setAdding] = useState(false);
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
      setAdding(false);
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
    setAdding(false);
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
  const coverage = heatCoverage(selectedRows, sheetId, revision, adoptions);
  // Read saved decisions from the original rows, before edits and transfers.
  const saved = heatCoverage(
    options.filter((row) => value.includes(row.id)),
    sheetId,
    revision,
    [],
  );
  const pendingJobs = new Set(adoptions.flatMap((item) => item.jobIds)).size;
  const readyCoverage =
    saved.complete &&
    coverage.complete &&
    !sources.isError &&
    !sources.isFetching &&
    value.every((id) => lookup(id));
  const count = (n: number) => (
    <Box component="strong" sx={{ color: heatTechnicalColor }}>
      {n}
    </Box>
  );
  const pendingRemoved = options.filter(
    (row) =>
      sheetId &&
      row.json?.fieldOrigin?.id === sheetId &&
      row.json.heatAssessment?.reviewed &&
      !value.includes(row.id) &&
      !withdrawn(row.id),
  );
  if (!companyId || !workspaceId)
    return (
      <Alert severity="warning">
        Reabra a ficha no estabelecimento selecionado para carregar as origens.
      </Alert>
    );
  const list = (part: number) =>
    part && !value.length ? (
      <Typography>Sem avaliações vinculadas.</Typography>
    ) : (
      value.map((id, index) => {
        const row = lookup(id);
        const current = row?.json;
        const own = !!sheetId && current?.fieldOrigin?.id === sheetId;
        const timelineStatus = own && row
          ? bindingEvents(row).find(event => event.origin === current.fieldOrigin)?.status
          : undefined;
        const appliedLabel = timelineStatus === 'Programada' ? 'Aplicação programada'
          : timelineStatus === 'Encerrada' ? 'Aplicação encerrada'
          : timelineStatus === 'Vigente' ? 'Resultado atualmente aplicado' : 'Aplicação a conferir';
        // The draft may have no revision. Only use the official scope for display.
        const originalGroup = context43 && row && own && timelineStatus === 'Vigente'
          ? heatCoverage([row], sheetId, current.fieldOrigin.revision, []).byId.get(id)
          : saved.byId.get(id);
        const sameCollection = own && collectionVersions?.includes(current.fieldOrigin.revision);
        const group = coverage.byId.get(id);
        const adopted = group?.adopted;
        const editingJobs = jobEdits.some((edit) => edit.id === id);
        const receiving = transfers.some((t) => t.id === id);
        const visibleJobs = selectedRows.find((source) => source.id === id)
          ?.json?.fieldOrigin?.jobs as HeatJob[] | undefined;
        const issue = part === 3 && context43?.applicationIssues?.find(item => item.id === id);
        const marked = adoptions.some((item) => item.id === id);
        const plan =
          row &&
          planHeatAdoption(
            row,
            selectedRows,
            sheetId,
            revision,
            adoptions,
            true,
          );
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
              item.entityScope,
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
        const removeDisabled = busy || receiving || editingJobs;
        const removeBinding = () => {
          if (adopted && row?.updatedAt) {
            startWithdrawal(row, true);
            return;
          }
          const ids = value.filter((key) => key !== id);
          onChange(ids, ids.map(label).join(' · '));
          undo(true);
        };
        const removeButton = !withdrawn(id) && (
          <SActionButton disabled={removeDisabled} onClick={removeBinding}>
            Remover vínculo
          </SActionButton>
        );
        if (!review) {
          return (
            <Box
              key={id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                '& > [data-heat-binding-name]': { minWidth: 0 },
                justifyContent: 'space-between',
              }}
            >
              <HeatBindingName bindingLabel={label(id)} />
              {!withdrawn(id) && (
                <Tooltip
                  title="Remover o vínculo deste elemento com a ficha de calor"
                  arrow
                  describeChild
                >
                  <SActionButton
                    type="button"
                    appearance="command"
                    aria-label={`Remover vínculo de ${label(id)}`}
                    disabled={removeDisabled}
                    onClick={removeBinding}
                    sx={{
                      flexShrink: 0,
                      minWidth: 32,
                      width: 32,
                      height: 32,
                      p: 0,
                    }}
                  >
                    <DeleteOutline fontSize="small" />
                  </SActionButton>
                </Tooltip>
              )}
            </Box>
          );
        }
        return (
          <Stack
            key={id}
            id={context43 && part === 3 ? 'heat-application-' + id : undefined}
            tabIndex={context43 && part === 3 ? -1 : undefined}
            spacing={2}
            sx={
              review
                ? {
                    borderBottom: 1,
                    borderColor: 'divider',
                    pb: 4,
                    overflowWrap: 'anywhere',
                  }
                : undefined
            }
          >
            {context43 ? (
              <Typography fontWeight={700}>
                {value.length > 1
                  ? '4.3.' + part + '.' + (index + 1) + ' '
                  : ''}
                {label(id)}
              </Typography>
            ) : (
              <HeatBindingName bindingLabel={label(id)} />
            )}
            {issue && (
              <Box sx={{ borderLeft: 3, borderColor: 'error.main', pl: 3, color: 'text.primary' }}>
                <Typography variant="body2"><strong>Aplicação pendente.</strong> {issue.message}</Typography>
                {(!row || sources.isError) && (
                  <SActionButton type="button" appearance="command" disabled={sources.isFetching}
                    onClick={() => void sources.refetch()}>Atualizar vínculos</SActionButton>
                )}
              </Box>
            )}
            {context43 &&
              part === 4 &&
              originalGroup &&
              originalGroup.adopted && (
                <Box>
                  <Typography fontWeight={700}>
                    Cargos da aplicação salva ·{' '}
                    {originalGroup.included.size}
                  </Typography>
                  {!!originalGroup.included.size && (
                    <JobList
                      jobs={originalGroup.jobs.filter((j) =>
                        originalGroup.included.has(j.id),
                      )}
                    />
                  )}
                  {originalGroup.jobs.filter((j) =>
                    originalGroup.included.has(j.id),
                  ).length < originalGroup.included.size && (
                    <Typography variant="body2">
                      Há cargos sem identificação disponível.
                    </Typography>
                  )}
                  <Typography variant="body2">
                    A vigência abaixo pertence a cada aplicação do vínculo. Os
                    cargos desta aplicação podem diferir dos anteriores.
                  </Typography>
                </Box>
              )}
            {part === 4 && row && (
              <BindingTimeline row={row} sheetId={sheetId} versions={collectionVersions} />
            )}
            {part === 1 && row && (
              <BindingTimeline row={row} sheetId={sheetId} versions={collectionVersions} compact />
            )}
            {part === 1 && group && row?.coverageJobs && (
              <Typography variant="body2">
                Cargos do vínculo · {group.jobs.length} · Na aplicação salva · {originalGroup?.included.size ?? 0}
              </Typography>
            )}
            {!!part && !row && (
              <Typography>Dados do vínculo indisponíveis.</Typography>
            )}
            {!part && review && current?.heatMeasurementTimeline && (
              <Typography variant="body2">
                {heatScheduled(current.heatMeasurementTimeline)
                  ? 'Programada'
                  : 'Última medição'}{' '}
                · {heatPeriod(current.heatMeasurementTimeline)}
              </Typography>
            )}
            {part === 2 && !row?.coverageJobs && (
              <Typography>
                Não foi possível conferir os cargos deste vínculo.
              </Typography>
            )}
            {(!part || part === 2) &&
              review &&
              group &&
              row?.coverageJobs &&
              (group.jobs.length ? (
                <Box
                  component="details"
                  open={
                    part === 2 && group.jobs.length === 1 ? true : undefined
                  }
                >
                  <Typography
                    component="summary"
                    sx={{ display: 'list-item', cursor: 'pointer' }}
                  >
                    Cargos abrangidos · {count(group.jobs.length)}
                    {adopted &&
                      !editingJobs &&
                      !receiving &&
                      group.included.size > 0 &&
                      (group.included.size === group.jobs.length
                        ? ' · Aplicação integral'
                        : ' · Aplicação parcial')}
                    {marked &&
                      (plan?.decision.partial
                        ? ' · Aplicação parcial prevista'
                        : ' · Aplicação integral prevista')}
                  </Typography>
                  {[...group.jobs]
                    .sort(
                      (a, b) =>
                        (a.sector || '').localeCompare(
                          b.sector || '',
                          'pt-BR',
                        ) || a.name.localeCompare(b.name, 'pt-BR'),
                    )
                    .map((job) => (
                      <Box
                        key={job.id}
                        display="flex"
                        justifyContent="space-between"
                        gap={3}
                        py={1}
                      >
                        <JobList jobs={[job]} />
                        <Typography variant="body2">
                          {context43 && !marked && !editingJobs && !receiving && !withdrawn(id) && originalGroup?.included.has(job.id)
                            ? appliedLabel
                            : group.included.has(job.id)
                            ? originalGroup?.included.has(job.id)
                              ? appliedLabel
                              : 'Aplicação ao salvar'
                            : originalGroup?.included.has(job.id)
                              ? 'Retirada solicitada · aguardando confirmação'
                              : plan?.excluded.some((j) => j.id === job.id)
                                ? 'Abrangido por outra aplicação'
                                : adopted || marked
                                  ? 'Fora desta aplicação'
                                  : 'Resultado ainda não aplicado'}
                        </Typography>
                      </Box>
                    ))}
                </Box>
              ) : (
                <Typography variant="body2">
                  Sem cargos identificados.
                </Typography>
              ))}
            {(!part || part === 1 || part === 3) && (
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
                    ? 'Retirada solicitada · aguardando confirmação'
                    : marked
                      ? directApplication
                        ? 'Nova aplicação selecionada · aguardando envio'
                        : confirmInSummary
                          ? 'Nova aplicação selecionada · aguardando confirmação no item 4.4'
                          : 'Nova aplicação selecionada · confirme ao salvar'
                      : adopted
                        ? appliedLabel
                        : own && timelineStatus !== 'Vigente'
                          ? appliedLabel
                          : own &&
                            current.fieldOrigin.pendingRevision &&
                            collectionVersions?.includes(
                              current.fieldOrigin.revision,
                            )
                          ? 'Resultado anterior vigente · revisão pendente de aplicação'
                          : sameCollection
                            ? 'Resultado da versão oficial em uso · nenhuma nova aplicação selecionada'
                          : own
                            ? directApplication
                              ? 'Outra medição está aplicada'
                              : confirmInSummary
                                ? context43
                                  ? 'Medição vinculada · ' +
                                    (heatDate(current.measuredOn) ||
                                      'Sem data') +
                                    ' · Revisão da ficha ' +
                                    current.fieldOrigin.revision
                                  : 'Outra versão está aplicada'
                                : 'Revisão necessária'
                            : review
                              ? 'Resultado ainda não aplicado'
                              : 'Sem aplicação desta ficha'}
                </Typography>
                {part !== 1 &&
                  adopted &&
                  review &&
                  !withdrawn(id) &&
                  row?.updatedAt && (
                    <SActionButton
                      disabled={busy || receiving || editingJobs}
                      onClick={() => startWithdrawal(row, false)}
                    >
                      Desfazer aplicação dos resultados
                    </SActionButton>
                  )}
                {part !== 3 && removeButton}
              </Box>
            )}
            {part !== 3 &&
              part !== 4 &&
              review &&
              !adopted &&
              row?.activities?.realActivity && (
                <Typography variant="body2">
                  {row.activities.realActivity}
                </Typography>
              )}
            {(!part || part === 2) &&
              adopted &&
              !withdrawn(id) &&
              visibleJobs && (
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
            {(!part || part === 3) &&
              review &&
              !adopted &&
              !withdrawn(id) &&
              plan &&
              (confirmInSummary || eligible) &&
              row?.updatedAt &&
              (!marked &&
              !plan.decision.entityScope &&
              !plan.included.length ? (
                <Typography role="status" variant="body2">
                  {plan.excluded.length
                    ? 'Aplicação bloqueada. Todos os cargos já estão contemplados por esta medição.'
                    : 'Nenhum cargo identificado para aplicação.'}
                </Typography>
              ) : (
                <Stack
                  spacing={1}
                  sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 3 }}
                >
                  <Box
                    display="flex"
                    alignItems="center"
                    gap={2}
                    flexWrap="wrap"
                  >
                    <Switch
                      sx={{
                        '& .MuiSwitch-thumb': {
                          boxSizing: 'border-box',
                          border: '2px solid',
                          borderColor: 'common.white',
                        },
                        '& .MuiSwitch-switchBase:not(.Mui-checked) .MuiSwitch-thumb':
                          {
                            bgcolor: 'grey.600',
                          },
                      }}
                      checked={marked}
                      disabled={busy}
                      color="primary"
                      inputProps={{
                        role: 'switch',
                        'aria-label': switchLabel + ' — ' + label(id),
                        'aria-describedby': 'heat-adoption-' + id,
                      }}
                      onChange={(_, checked) => {
                        if (!checked) undo();
                        else if (plan.excluded.length) setPartial(plan);
                        else onAdoptions([...adoptions, plan.decision]);
                      }}
                    />
                    <Typography fontWeight={700}>{switchLabel}</Typography>
                    <Typography
                      fontWeight={700}
                      color="text.secondary"
                    >
                      {marked
                        ? <Box component="span" sx={{ color: heatTechnicalColor }}>Nova aplicação selecionada</Box>
                        : 'Sem nova aplicação selecionada'}
                    </Typography>
                  </Box>
                  <Typography id={'heat-adoption-' + id} variant="body2">
                    {plan.excluded.length
                      ? 'A aplicação parcial exige a confirmação dos cargos na janela de revisão.'
                      : confirmInSummary
                        ? 'Ao ligar, seleciono este elemento e seus cargos para confirmação em 4.4.'
                        : 'Ao ligar, confirmo a aplicação para esta entidade e os cargos que ela abrange.'}{' '}
                    {current?.heatMeasurementTimeline || current?.ibtug
                      ? ' Confira a vigência antes de confirmar.'
                      : ''}
                  </Typography>
                  {context43 && !!plan.included.length && (
                    <Typography variant="body2" fontWeight={700}>
                      {marked
                        ? 'Cargos selecionados para aplicação'
                        : 'Cargos previstos se aplicar'}{' '}
                      · {plan.included.length}
                    </Typography>
                  )}
                  {!!plan.included.length && <JobList jobs={plan.included} />}
                  {marked && hasHeatMeasurement(current) && (
                    <HeatValidity
                      application
                      value={adoptions.find((a) => a.id === id)!}
                      start={current.heatMeasurementTimeline?.effectiveFrom}
                      disabled={busy}
                      onChange={(change) =>
                        onAdoptions(
                          adoptions.map((item) =>
                            item.id === id
                              ? heatApplicationChange(item, change)
                              : item,
                          ),
                        )
                      }
                    />
                  )}
                  <Typography variant="body2">
                    Desligar mantém o vínculo e cancela apenas a seleção de
                    aplicação.
                  </Typography>
                </Stack>
              ))}
          </Stack>
        );
      })
    );
  const shortcut = (step: number, id: string, text: string) => (
    <SActionButton
      appearance="command"
      sx={{ alignSelf: 'flex-start' }}
      onClick={() => context43?.navigate(step, id)}
    >
      {text} →
    </SActionButton>
  );
  const block = (part: number, children: ReactNode) =>
    context43?.route && context43.route !== part ? null : (
      <Stack data-heat-target={part} spacing={3}>
        <Typography component="h3" fontWeight={700}>
          {bindingParts[part - 1]}
        </Typography>
        {children}
      </Stack>
    );
  const initial = context43?.initialIds ?? value;
  const changes: [string, string[]][] = [
    ['Novos vínculos', value.filter((id) => !initial.includes(id)).map(label)],
    [
      'Vínculos removidos',
      initial.filter((id) => !value.includes(id)).map(label),
    ],
    [
      'Novas aplicações selecionadas',
      adoptions.map(
        (item) =>
          label(item.id) +
          ' · ' +
          (jobNames(
            (lookup(item.id)?.coverageJobs ?? []).filter((j) =>
              item.jobIds.includes(j.id),
            ),
          ) || 'Abrangência da entidade'),
      ),
    ],
    ['Retiradas solicitadas', withdrawals.map((item) => label(item.id))],
    [
      'Alterações de cargos',
      jobEdits.map(
        (item) =>
          label(item.id) +
          ' · ' +
          (item.include ? 'Incluir' : 'Excluir') +
          ' · ' +
          (saved.byId.get(item.id)?.jobs.find((j) => j.id === item.jobId)
            ?.name || 'Cargo indisponível'),
      ),
    ],
  ];
  const searchPanel =
    review || adding ? (
      <Stack spacing={5}>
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
                <Box>
                  <strong>{item.name}</strong>
                  {context43 && <JobList jobs={item.coverageJobs} />}
                </Box>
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
      </Stack>
    ) : null;
  return (
    <Stack spacing={context43 ? 6 : 5}>
      {review && !context43?.route && (
        <>
          <Stack
            spacing={2}
            sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5 }}
            data-heat-target={context43 ? 0 : undefined}
            role="status"
          >
            {context43 ? (
              <>
                <Typography fontWeight={700}>
                  {bindingMeasurementLabel(context43.measuredOn, context43.revision)}
                </Typography>
                <HeatApplicationSummary rows={options} sheetId={sheetId}
                  original={context43.officialIds ?? initial} selected={value}
                  applications={adoptions.length} withdrawals={withdrawals.length} edits={jobEdits.length}
                  loading={sources.isFetching} failed={sources.isError} />
              </>
            ) : (
              <Typography fontWeight={700}>Abrangência da coleta</Typography>
            )}
            {context43 && !value.length && context43.officialIds?.length ? null : !value.length ? (
              <Typography variant="body2">
                Coleta independente. É possível salvar a ficha sem vinculá-la a
                uma avaliação de risco.
              </Typography>
            ) : readyCoverage ? (
              <>
                <Box display="flex" justifyContent="space-between">
                  {context43 ? "Vínculos na seleção" : "Elementos vinculados"} {count(value.length)}
                </Box>
                <Box display="flex" justifyContent="space-between">
                  {context43 ? "Cargos na seleção" : "Cargos abrangidos"} {count(saved.total)}
                </Box>
                {pendingJobs > 0 && pendingJobs < saved.total && (
                  <Box display="flex" justifyContent="space-between">
                    Cargos que receberão o resultado {count(pendingJobs)}
                  </Box>
                )}
                <Typography variant="body2">
                  {!saved.total
                    ? 'Nenhum cargo identificado nos elementos vinculados.'
                    : withdrawals.length || jobEdits.length
                      ? 'Confira abaixo as alterações de cargos e vínculos antes de salvar.'
                      : pendingJobs
                        ? directApplication
                          ? 'Confira a seleção e clique em “Aplicar resultados à empresa”.'
                          : 'A seleção será aplicada ao salvar a avaliação revisada em 4.4.'
                        : context43 && (context43.officialIds ?? initial).some(id => {
                            const row = lookup(id);
                            return row && bindingEvents(row).some(e => e.origin?.id === sheetId && e.status === 'Vigente');
                          })
                          ? 'Confira a situação de cada vínculo e os períodos de vigência abaixo.'
                        : saved.covered === saved.total
                          ? 'O resultado foi aplicado para todos os cargos abrangidos.'
                          : saved.covered
                            ? 'O resultado foi aplicado para parte dos cargos abrangidos.'
                            : eligible
                              ? saved.total === 1
                                ? 'O cargo está vinculado à coleta. Para aplicar o resultado, confirme abaixo se a medição representa o trabalho desse cargo.'
                                : 'Para aplicar o resultado, confirme abaixo se a coleta representa o trabalho dos cargos abrangidos.'
                              : confirmInSummary
                                ? 'Selecione os resultados abaixo e confirme a revisão profissional em 4.4.'
                                : 'A aplicação depende da conclusão da medição e da revisão profissional.'}
                </Typography>
              </>
            ) : (
              <Typography>
                {sources.isFetching
                  ? 'Conferindo cargos…'
                  : 'Não foi possível confirmar a abrangência completa.'}
              </Typography>
            )}
          </Stack>
          <Typography variant="body2">
            <strong>Vincular</strong> associa a ficha à avaliação de risco.{' '}
            <strong>Aplicar resultados à empresa</strong> envia a medição à
            entidade vinculada e abrange seus cargos.
          </Typography>
          {!!value.length && (
            <Typography variant="body2">
              Antes de aplicar, confira se a coleta representa as atividades, os
              tempos de permanência e as condições térmicas de cada cargo.
            </Typography>
          )}
        </>
      )}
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
      {!!pendingRemoved.length && (
        <Alert severity="warning">
          Ao salvar, os resultados aplicados nos vínculos removidos ficarão
          pendentes de revisão.
        </Alert>
      )}
      {!review && (
        <SActionButton
          type="button"
          appearance="command"
          size="small"
          startIcon={adding ? <Close /> : <Add />}
          aria-label={adding ? 'Fechar pesquisa' : 'Adicionar vínculo'}
          sx={{ alignSelf: 'flex-start' }}
          disabled={busy}
          aria-expanded={adding}
          onClick={() => {
            setAdding(!adding);
            setAll(false);
            setError('');
          }}
        >
          {adding ? 'Fechar pesquisa' : 'Adicionar'}
        </SActionButton>
      )}
      {!review && searchPanel}
      {!review && !value.length && (
        <HeatBindingName bindingLabel="Sem vínculo" />
      )}
      {value.some((id) =>
        lookup(id)?.overlapIds?.some((other) => value.includes(other)),
      ) && (
        <Alert severity="warning">
          Há cargos em comum. Cada cargo pode receber esta medição uma única
          vez.
        </Alert>
      )}
      {!context43 ? (
        list(0)
      ) : (
        <>
          {block(
            1,
            <>
              {list(1)}
              <Explain title="O que significa vincular uma coleta?">
                <Typography>
                  O vínculo associa a ficha à avaliação de risco. Remover o
                  vínculo e desfazer uma aplicação são operações diferentes.
                  Confira o impacto sobre os resultados existentes em 4.3.6.
                </Typography>
              </Explain>
            </>,
          )}
          {block(
            2,
            <>
              {list(2)}
              <Explain title="Quando a coleta pode representar vários cargos?">
                <Typography>
                  Compare as tarefas, o esforço físico, as fontes de calor, os
                  tempos de permanência e a vestimenta de cada cargo. Um mesmo
                  setor pode reunir exposições diferentes. O total da ficha
                  conta cada cargo uma vez.
                </Typography>
                {shortcut(
                  0,
                  'activities',
                  '1.4 Atividades e taxas metabólicas',
                )}
                {shortcut(1, 'environment', '2.2 Condições do ambiente')}
                {shortcut(1, 'clothing', '2.3 Vestimenta e aclimatização')}
              </Explain>
            </>,
          )}
          {block(
            3,
            <>
              <Typography>
                Coleta · {heatDate(context43.measuredOn) || 'Sem data'}
              </Typography>
              <PolicyPreview companyId={companyId} context={context43} />
              {list(3)}
              <Explain title="Qual é a diferença entre vincular e aplicar?">
                <Typography>
                  O vínculo identifica o destino. O interruptor seleciona o
                  envio da medição aos cargos abrangidos. Desligá-lo cancela a
                  seleção e mantém o vínculo. Uma aplicação anterior tem
                  procedimento próprio de retirada.
                </Typography>
                {shortcut(2, 'comparison', '3.5 Comparação dos critérios')}
              </Explain>
            </>,
          )}
          {block(
            4,
            <>
              <Typography>
                {bindingMeasurementLabel(context43.measuredOn, context43.revision)}
              </Typography>
              {list(4)}
              <Explain title="Como interpretar as datas e a aplicação de uma coleta anterior?">
                <Typography>
                  A data da coleta indica quando a exposição foi medida. A
                  vigência indica o período em que o resultado produz efeitos no
                  destino. Uma revisão da ficha e uma nova medição podem ter
                  numerações diferentes. Confira o período do resultado
                  existente antes de selecionar outra coleta.
                </Typography>
                <Typography>
                  Ao corrigir, confira a justificativa da alteração. Ao incluir
                  uma nova medição sobre um resultado existente, confira o
                  último dia de vigência anterior. A linha do tempo mostra os
                  períodos disponíveis no destino. Selecionar uma aplicação
                  ainda não altera esse histórico.
                </Typography>
              </Explain>
            </>,
          )}
        </>
      )}
      {review && !!value.length && !eligible && !confirmInSummary && (
        <Typography variant="body2">
          Para aplicar, complete a medição, a data e a revisão profissional.
        </Typography>
      )}
      {review &&
        (context43 ? (
          block(
            5,
            <>
              {searchPanel}
              <Explain title="Por que algumas avaliações aparecem apenas em Todas as origens?">
                <Typography>
                  O primeiro filtro lista avaliações com o fator calor já
                  associado. Todas as origens permite procurar outras entidades
                  deste estabelecimento. Quando for necessário cadastrar o
                  fator, confira a solicitação antes de confirmar. A lista de
                  cargos depende dos dados disponíveis para a origem.
                </Typography>
              </Explain>
            </>,
          )
        ) : (
          <>
            <Typography component="h3" fontWeight={700}>
              Adicionar novos vínculos
            </Typography>
            {searchPanel}
          </>
        ))}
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
      {review && (!context43?.route || context43.route === 6) && (
        <Stack data-heat-target={context43 ? 6 : undefined} spacing={2}>
          {context43 && (
            <Typography component="h3" fontWeight={700}>
              {bindingParts[5]}
            </Typography>
          )}
          <Stack spacing={2}>
            {context43 ? (
              changes.map(([title, lines]) =>
                lines.length ? (
                  <Explain key={title} title={title + ' · ' + lines.length}>
                    {lines.map((line, i) => (
                      <Typography key={i}>{line}</Typography>
                    ))}
                  </Explain>
                ) : (
                  null
                ),
              )
            ) : (
              <Typography fontWeight={700}>
                <Box component="span" sx={{ color: heatTechnicalColor }}>Impacto das alterações</Box>
              </Typography>
            )}
            {!adoptions.length &&
            !withdrawals.length &&
            !jobEdits.length &&
            !pendingRemoved.length ? (
              <Typography>
                Nenhuma nova aplicação, retirada ou alteração de cargos solicitada.
              </Typography>
            ) : (
              <>
                {!!adoptions.length && (
                  <Typography>
                    Avaliações que receberão o resultado ·{' '}
                    {count(adoptions.length)}
                    {readyCoverage && (
                      <>
                        {' '}
                        · Resultados anteriores afetados ·{' '}
                        {count(coverage.replacements)}
                      </>
                    )}
                  </Typography>
                )}
                {!!jobEdits.length && (
                  <Typography>
                    Inclusões de cargos ·{' '}
                    {count(jobEdits.filter((e) => e.include).length)} ·
                    Exclusões ·{' '}
                    {count(jobEdits.filter((e) => !e.include).length)}
                  </Typography>
                )}
                <Typography>
                  Aplicações a desfazer · {count(withdrawals.length)} · Cargos
                  mantidos por outro vínculo ·{' '}
                  {count(new Set(transfers.map((t) => t.jobId)).size)}
                </Typography>
                {!!pendingRemoved.length && (
                  <Typography>
                    Resultados que ficarão pendentes de revisão ·{' '}
                    {pendingRemoved.map((row) => label(row.id)).join(' · ')}
                  </Typography>
                )}
              </>
            )}
            <Typography variant="body2">
              {directApplication
                ? 'O envio mantém a revisão oficial e preserva o rascunho.'
                : 'Confira as alterações em 4.4 antes de salvar a avaliação revisada.'}
            </Typography>
          </Stack>
        </Stack>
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
                                  ? 'Desfazer aplicação dos resultados'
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
            : 'Desfazer a aplicação dos resultados?'}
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
                  Depois da retirada, confirme novamente as aplicações ainda não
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
              text: step ? 'Sim, manter' : 'Desfazer aplicação dos resultados',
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
        <DialogTitle id="partial-confirm">
          Confirmar aplicação parcial
        </DialogTitle>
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
                resultado? Os resultados serão aplicados ao salvar a avaliação.
                O resultado anterior ficará no histórico.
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
              text: 'Confirmar aplicação parcial',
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
            para associar a coleta. O resultado não será aplicado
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
