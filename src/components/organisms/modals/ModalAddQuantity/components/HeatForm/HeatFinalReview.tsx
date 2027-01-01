import { HeatDeclarations } from './HeatProfessionalReview';
import { heatChangeError, heatDate } from 'core/utils/heat-validity';
import { nextMeasurementDay } from 'core/utils/chemical-measurement-history';
import { hasHeatMeasurement } from 'core/utils/heat-measurement-history';
import { HeatComparison } from './HeatComparison';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { FormControlLabel, Alert, Box, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useHeatSources } from '@v2/pages/companies/ho-monitoring/HeatBindingPicker';
import { heatCoverage } from '@v2/pages/companies/ho-monitoring/heat-coverage';
import {
  correctionTargets,
  jobNames,
  type HeatJob,
} from '@v2/pages/companies/ho-monitoring/ho-heat-records';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';
import type { calculateHeat } from 'core/utils/heat-assessment';
import { HeatResultSummary, reviewStamp } from './HeatResultSummary';

const fmt = (n: number | null, unit: string) =>
  n == null
    ? 'Pendente'
    : n.toLocaleString('pt-BR', { maximumFractionDigits: 4 }) + ' ' + unit;
function Line({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <Box
      display="flex"
      justifyContent="space-between"
      gap={3}
      py={1}
      borderBottom={1}
      borderColor="divider"
    >
      <span>{label}</span>
      <Box
        component="strong"
        sx={{
          textAlign: 'right',
          color: highlight ? 'primary.main' : 'text.primary',
        }}
      >
        {value}
      </Box>
    </Box>
  );
}
function Heading({ children }: { children: string }) {
  return (
    <Box component="h3" sx={{ fontSize: '1rem', m: 0, color: 'primary.main' }}>
      {children}
    </Box>
  );
}
export function HeatFinalReview({
  setData,
  data,
  result: r,
  select,
  technical,
  legalPending,
  readOnly,
  measuredOn,
  reviewOnly,
  blocked,
  applyOnly,
  canSubmitReview,
  technicalAllowed, legalAllowed,
}: Pick<IUseModalQuantity, 'data' | 'setData'> & {
  result: ReturnType<typeof calculateHeat>;
  select: (step: number, id: string) => void;
  technical: boolean;
  legalPending: boolean;
  readOnly: boolean;
  measuredOn: string;
  reviewOnly: boolean;
  blocked: boolean;
  applyOnly: boolean;
  canSubmitReview: boolean;
  technicalAllowed: boolean;
  legalAllowed: boolean;
}) {
  const {
    heatBindingIds: ids,
    heatAdoptions: adoptions,
    heatWithdrawals: withdrawals,
    heatJobEdits: edits,
    heatOriginalMeasurement: original,
  } = data;
  const sources = useHeatSources(data.heatCompanyId, data.heatWorkspaceId);
  const rows = (sources.data ?? []).filter((row) => ids.includes(row.id));
  const revision =
    !data.heatDraft && !data.heatEngineChanged && JSON.stringify(data.heatAssessment) ===
      JSON.stringify(original?.heatAssessment) &&
    measuredOn === original?.measuredOn
      ? data.heatMeasurementTimeline?.revision
      : undefined;
  const saved = heatCoverage(rows, data.heatSheetId, revision, []);
  const recipients = new Set(adoptions.flatMap((a) => a.jobIds));
  const planned = heatCoverage(rows, data.heatSheetId, revision, adoptions);
  const ready =
    !sources.isFetching &&
    !sources.isError &&
    rows.length === ids.length &&
    saved.complete &&
    planned.complete &&
    adoptions.every((a) =>
      rows.some((row) => row.id === a.id && row.updatedAt === a.updatedAt),
    );
  const lookup = (id: string) => sources.data?.find((row) => row.id === id);
  const names = (id: string, keys: string[]) => {
    const row = lookup(id);
    const jobs: HeatJob[] = [
      ...(row?.coverageJobs ?? []),
      ...(row?.json?.fieldOrigin?.jobs ?? []),
    ];
    return keys
      .map((key) => {
        const job = jobs.find((j) => j.id === key);
        return job ? jobNames([job]) : 'Cargo a conferir em 4.3';
      })
      .join(' · ');
  };
  const audit = applyOnly ? original?.professionalReview?.audit : data.professionalReview?.audit;
  const legal = applyOnly || data.heatAssessment?.reviewed;
  const techPending = !applyOnly && data.heatTechnicalAction === 'CONFIRM';
  const removed =
    (!applyOnly && !technical && audit) || (!legal && original?.heatReviewAudit);
  const shortcut = (id: string, text: string) => (
    <SActionButton appearance="command" onClick={() => select(3, id)}>
      {text}
    </SActionButton>
  );
  const transfer =
    adoptions.length > 0 || edits.length > 0 || withdrawals.length > 0;
  const pending = blocked || (reviewOnly && !canSubmitReview);
  const targets = !readOnly && data.heatFieldOperation === 'CORRECTION' && legal &&
    r.valid && !r.nr15.scopeMissing.length && measuredOn
    ? correctionTargets(rows.filter(row => !withdrawals.some(w => w.id === row.id)),
        data.heatSheetId, data.heatMeasurementTimeline, revision === undefined)
    : [];
  const selected = (id: string) => adoptions.some(item => item.id === id);
  const choices = targets.flatMap(({decision}) => decision ? [decision] : []);
  const count = choices.filter(item => selected(item.id)).length;
  const toggle = (items: typeof choices, checked: boolean) => setData(old => ({
    ...old,
    heatAdoptions: checked
      ? [...old.heatAdoptions, ...items.filter(item => !old.heatAdoptions.some(a => a.id === item.id))]
      : old.heatAdoptions.filter(a => !items.some(item => item.id === a.id)),
  }));
  return (
    <Stack spacing={5} sx={{ overflowWrap: 'anywhere' }}>
      {!!targets.length && (
        <Stack spacing={1} sx={{ p: 4, border: 1, borderColor: 'divider', borderRadius: 2, color: 'text.primary' }}>
          <Typography fontWeight={700}>Quais elementos caracterizáveis devem receber a correção?</Typography>
          <Typography variant="body2">
            Estes elementos já usam esta medição. Ao salvar a avaliação revisada, os que ficarem desmarcados manterão o resultado vigente até a aplicação da revisão.
          </Typography>
          {choices.length > 1 && (
            <FormControlLabel label="Selecionar todos" control={
              <SCircularCheckbox checked={count === choices.length} indeterminate={count > 0 && count < choices.length}
                disabled={!ready} onChange={(_, checked) => toggle(choices, checked)} />
            } />
          )}
          {targets.map(({ row, decision }) => (
            <FormControlLabel key={row.id} label={row.name} control={
              <SCircularCheckbox checked={selected(row.id)} disabled={!ready || !decision}
                onChange={(_, checked) => decision && toggle([decision], checked)} />
            } />
          ))}
          {choices.length !== targets.length && shortcut('binding', 'Conferir abrangência em 4.3')}
          <Typography variant="body2" role="status">
            {count ? 'Atualizar resultados ao salvar · ' + count : 'Manter pendente a atualização de todos'}
          </Typography>
        </Stack>
      )}
      <Stack
        spacing={2}
        sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5 }}
        role="status"
      >
        <Typography fontWeight={700}>
          {readOnly
            ? 'Consulta da avaliação'
            : pending
              ? 'Confira as pendências antes de salvar'
              : reviewOnly || removed
                ? 'Alterações aguardando salvamento'
                : 'Conferência da ficha'}
        </Typography>
        <Typography>{data.heatFieldSourceName || 'Coleta de calor'}</Typography>
        {!!adoptions.length && (
          <Typography>
            {adoptions.length === 1
              ? '1 aplicação selecionada'
              : adoptions.length + ' aplicações selecionadas'}{' '}
            · aguardando salvamento em 4.4
          </Typography>
        )}
        {!technical && !audit && (
          <Typography variant="body2">
            Revisão técnica sem confirmação.
          </Typography>
        )}
        {(pending || !r.valid) && (
          <Box>{shortcut('pending', 'Consultar pendências em 4.1')}</Box>
        )}
      </Stack>
      <Box>
        <Heading>Resumo da avaliação</Heading>
        <Line
          label="Execução da coleta"
          value={
            data.heatCollectors.map((p) => p.name).join(' · ') ||
            'Não identificado'
          }
        />
        <Line
          label="Data da coleta"
          value={
            measuredOn ? measuredOn.split('-').reverse().join('/') : 'Sem data'
          }
        />
        <Line label="Tempo avaliado" value={fmt(r.minutes, 'min')} />
        <Line label="Taxa metabólica média" value={fmt(r.metabolism, 'W')} />
        <Line label="IBUTG sem ajuste" value={fmt(r.raw, '°C')} highlight />
        <Line label="IBUTG · NR-15 (NHO 06 de 2017)" value={r.nr15.outOfScope ? 'Fora do âmbito' : fmt(r.nr15.value, '°C')} highlight />
        <Line label="IBUTG · NR-9" value={fmt(r.nr9.value, '°C')} highlight />
        <Line label="IBUTG · NHO 06 (2025)" value={fmt(r.nho06.value, '°C')} highlight />
      </Box>
      <HeatResultSummary result={r} select={select} />
      {data.heatAssessment && (
        <HeatComparison data={data} measuredOn={measuredOn} a={data.heatAssessment} r={r} onOpen={() => select(2, 'comparison')} />
      )}
      <Box>
        <Heading>Revisão profissional</Heading>
        <Line
          label="Revisão técnica · NR-9 e NHO 06"
          value={
            technical || applyOnly
              ? techPending
                ? 'A confirmar ao salvar'
                : 'Confirmada'
              : audit
                ? 'Retirada ao salvar'
                : 'Sem confirmação'
          }
        />
        {(technical || applyOnly) && !techPending && audit && (
          <Typography variant="body2">{reviewStamp(data, audit)}</Typography>
        )}
        <Line
          label="Conclusão da NR-15"
          value={
            legal
              ? !applyOnly && legalPending
                ? 'A adotar ao salvar'
                : 'Adotada'
              : original?.heatReviewAudit
                ? 'Retirada ao salvar'
                : 'Sem adoção'
          }
        />
        {legal && !legalPending && original?.heatReviewAudit && (
          <Typography variant="body2">
            {reviewStamp(data, original.heatReviewAudit)}
          </Typography>
        )}
        {data.heatProfessionalNotes && (
          <Typography sx={{ whiteSpace: 'pre-wrap' }}>
            <strong>Observações do responsável técnico</strong>
            <br />
            {data.heatProfessionalNotes}
          </Typography>
        )}
        {!applyOnly && !readOnly && !!adoptions.length && (!technical || !legal) && (
          <Typography role="status" variant="body2">
            Para aplicar os resultados selecionados em 4.3, confirme as duas declarações abaixo.
          </Typography>
        )}
        {!applyOnly && !readOnly && data.heatAssessment && (
          <HeatDeclarations {...{ data, setData, technical, technicalAllowed, legalAllowed, readOnly }} />
        )}
        {shortcut(
          'consent',
          readOnly ? 'Consultar declarações' : 'Editar observações em 4.2',
        )}
      </Box>
      <Box>
        <Heading>Abrangência da coleta</Heading>
        {!ids.length ? (
          <Typography>Coleta independente, sem vínculos.</Typography>
        ) : !ready ? (
          <Typography>
            {sources.isFetching
              ? 'Conferindo vínculos…'
              : 'Confira a abrangência em 4.3. Não foi possível validar todos os vínculos.'}
          </Typography>
        ) : (
          <>
            <Line label="Elementos vinculados" value={ids.length} />
            <Line label="Cargos abrangidos" value={saved.total} />
            {recipients.size > 0 && recipients.size < saved.total && (
              <Line
                label="Cargos que receberão o resultado"
                value={recipients.size}
                highlight
              />
            )}
            {rows.map((row) => {
              const decision = adoptions.find((a) => a.id === row.id);
              return (
                <Box key={row.id} mt={3}>
                  <Typography fontWeight={700}>{row.name}</Typography>
                  {!decision && !!row.coverageJobs?.length && (
                    <Typography>{jobNames(row.coverageJobs)}</Typography>
                  )}
                  {decision && (
                    <Typography>
                      {decision.partial ? 'Aplicação parcial' : 'Aplicação integral'}{' '}
                      · {names(row.id, decision.jobIds)}
                    </Typography>
                  )}
                  {decision && hasHeatMeasurement(row.json) && (
                    <Typography fontWeight={700}>
                      {heatChangeError(decision,row.json.heatMeasurementTimeline?.effectiveFrom)
                        ? 'Revise a vigência no item 4.3. ' + heatChangeError(decision,row.json.heatMeasurementTimeline?.effectiveFrom)
                        : decision.intent === 'CORRECTION' ? 'Correção sem alteração de vigência'
                        : 'Atual até ' + heatDate(decision.previousEndOn) + ' · Nova medição a partir de ' + heatDate(nextMeasurementDay(decision.previousEndOn!))}
                    </Typography>
                  )}
                  {!!decision?.excludedIds.length && (
                    <Typography>
                      Fora desta aplicação · {names(row.id, decision.excludedIds)}
                    </Typography>
                  )}
                </Box>
              );
            })}
            {!!planned.replacements && (
              <Alert severity="info">
                {planned.replacements === 1
                  ? 'O resultado anterior será substituído e permanecerá disponível no histórico.'
                  : planned.replacements +
                    ' resultados anteriores serão substituídos e permanecerão disponíveis no histórico.'}
              </Alert>
            )}
          </>
        )}
        {edits.map((e) => (
          <Typography key={e.id + e.jobId}>
            {e.include ? 'Incluir' : 'Excluir'} em{' '}
            {lookup(e.id)?.name || 'vínculo a conferir'} ·{' '}
            {names(e.id, [e.jobId])}
          </Typography>
        ))}
        {withdrawals.map((w) => (
          <Box key={w.id}>
            <Typography>
              Desfazer aplicação dos resultados em {lookup(w.id)?.name || 'vínculo a conferir'}
            </Typography>
            {w.transfers.map((t) => (
              <Typography key={t.jobId}>
                Manter por {lookup(t.id)?.name || 'outro vínculo'} ·{' '}
                {names(t.id, [t.jobId])}
              </Typography>
            ))}
          </Box>
        ))}
        {shortcut(
          'binding',
          readOnly
            ? 'Consultar vínculos e abrangência'
            : 'Revisar vínculos e abrangência',
        )}
      </Box>
      {!readOnly && (
        <Stack
          spacing={2}
          sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5 }}
        >
          <Heading>O que acontecerá ao salvar</Heading>
          {pending ? (
            <Typography>
              Confira a ficha e as declarações antes de salvar a avaliação
              revisada.
            </Typography>
          ) : (
            <>
              <Typography>
                {applyOnly ? 'Use “Aplicar resultados à empresa” para enviar a revisão oficial aos vínculos selecionados.' : reviewOnly
                  ? 'Use “Salvar avaliação revisada” para aplicar as decisões acima.'
                  : 'Salvar rascunho mantém a ficha aberta. Salvar e fechar retorna à lista.'}
              </Typography>
              {!applyOnly && (techPending || legalPending) && (
                <Typography>
                  As declarações marcadas serão formalizadas.
                </Typography>
              )}
              {!!removed && (
                <Typography>
                  As confirmações indicadas para retirada perderão a validade.
                </Typography>
              )}
              {transfer ? (
                <Typography>
                  {!!adoptions.length &&
                    ready &&
                    (recipients.size === 1
                      ? 'A aplicação alcança 1 cargo por meio dos vínculos selecionados.'
                      : 'A aplicação pelos vínculos selecionados alcança ' +
                        recipients.size +
                        ' cargos.')}{' '}
                  {!!(withdrawals.length || edits.length) &&
                    'As retiradas e alterações de cargos indicadas acima serão aplicadas.'}
                </Typography>
              ) : (
                <Typography>
                  Nenhuma nova aplicação do resultado nas avaliações de risco foi
                  selecionada.
                </Typography>
              )}
            </>
          )}
        </Stack>
      )}
    </Stack>
  );
}
