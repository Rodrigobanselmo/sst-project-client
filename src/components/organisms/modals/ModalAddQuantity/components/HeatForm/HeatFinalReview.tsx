import { finalRevisionLabel, measurementLabel } from './heat-revision-labels';
import { heatTechnicalColor } from './heat-technical-color';
import { bindingEvents } from '@v2/pages/companies/ho-monitoring/heat-binding-events';
import { HeatApplicationSummary, applicationSelection } from '@v2/pages/companies/ho-monitoring/HeatApplicationSummary';
import ArrowForward from '@mui/icons-material/ArrowForward';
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
import { Explain } from './HeatResultComparison';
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
      flexWrap="wrap"
      gap={2}
      py={2}
      borderBottom={1}
      borderColor="divider"
    >
      <span>{label}</span>
      <Box
        component="strong"
        sx={{
          ml: 'auto',
          textAlign: 'right',
          color: highlight ? heatTechnicalColor : 'text.primary',
        }}
      >
        {value}
      </Box>
    </Box>
  );
}
function Heading({ children }: { children: string }) {
  return (
    <Box component="h3" sx={{ fontSize: '1rem', m: 0, color: heatTechnicalColor }}>
      {children}
    </Box>
  );
}
export function HeatFinalReview({
  setData,
  markHeatDecision,
  data,
  result: r,
  select,
  technical,
  legalPending,
  readOnly,
  measuredOn,
  route = 0,
  currentRevision,
  newRevision,
  applicationPanel,
  unchanged,
  blocked,
  applyOnly,

  technicalAllowed,
  legalAllowed,
}: Pick<IUseModalQuantity, 'data' | 'setData' | 'markHeatDecision'> & {
  result: ReturnType<typeof calculateHeat>;
  select: (step: number, id: string) => void;
  technical: boolean;
  legalPending: boolean;
  readOnly: boolean;
  measuredOn: string;
  route?: number;
  currentRevision?: number;
  newRevision?: number;
  applicationPanel?: React.ReactNode;
  unchanged: boolean;
  blocked: boolean;
  applyOnly: boolean;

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
    !data.heatDraft &&
    !data.heatEngineChanged &&
    JSON.stringify(data.heatAssessment) ===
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
  const audit = applyOnly || (currentRevision && newRevision)
    ? original?.professionalReview?.audit
    : data.professionalReview?.audit;
  const legal = applyOnly || data.heatAssessment?.reviewed;
  const techPending = !applyOnly && data.heatTechnicalAction === 'CONFIRM';
  const removed =
    (!applyOnly && !technical && audit) ||
    (!legal && original?.heatReviewAudit);
  const shortcut = (id: string, text: string) => (
    <SActionButton
      appearance="command"
      endIcon={<ArrowForward fontSize="small" />}
      onClick={() => select(3, id)}
    >
      {text}
    </SActionButton>
  );
  const transfer =
    adoptions.length > 0 || edits.length > 0 || withdrawals.length > 0;

  const targets =
    !readOnly &&
    data.heatFieldOperation === 'CORRECTION' &&
    legal &&
    r.valid &&
    !r.nr15.scopeMissing.length &&
    measuredOn
      ? correctionTargets(
          rows.filter((row) => !withdrawals.some((w) => w.id === row.id)),
          data.heatSheetId,
          data.heatMeasurementTimeline,
          revision === undefined,
        )
      : [];
  const selected = (id: string) => adoptions.some((item) => item.id === id);
  const choices = targets.flatMap(({ decision }) =>
    decision ? [decision] : [],
  );
  const count = choices.filter((item) => selected(item.id)).length;
  const toggle = (items: typeof choices, checked: boolean) =>
    setData((old) => ({
      ...old,
      heatAdoptions: checked
        ? [
            ...old.heatAdoptions,
            ...items.filter(
              (item) => !old.heatAdoptions.some((a) => a.id === item.id),
            ),
          ]
        : old.heatAdoptions.filter(
            (a) => !items.some((item) => item.id === a.id),
          ),
    }));
  const revisionLabel = finalRevisionLabel(currentRevision, newRevision, readOnly);
  const validity =
    !ready ||
    adoptions.some((a) => {
      const row = lookup(a.id);
      return (
        row &&
        hasHeatMeasurement(row.json) &&
        heatChangeError(a, row.json.heatMeasurementTimeline?.effectiveFrom)
      );
    })
      ? 'A conferir em 4.3'
      : adoptions.every(
            (a) =>
              a.intent === 'CORRECTION' &&
              hasHeatMeasurement(lookup(a.id)?.json),
          )
        ? 'Mantida'
        : adoptions.length === 1 &&
            adoptions[0].intent === 'NEW_MEASUREMENT' &&
            adoptions[0].previousEndOn
          ? 'A partir de ' +
            heatDate(nextMeasurementDay(adoptions[0].previousEndOn))
          : 'Conforme cada aplicação em 4.4.4';
  return (
    <Stack
      spacing={6}
      sx={{
        overflowWrap: 'anywhere',
        minWidth: 0,
        color: 'text.primary',
        '& summary, & summary::marker': { color: 'text.primary' },
      }}
    >
      {applicationPanel}
      {!route && (
        <Stack data-heat-target={0} spacing={2} role="status">
          <Typography fontWeight={700}>
            {measurementLabel(measuredOn)} ·{' '}
            {revisionLabel}
          </Typography>
          <Typography>
            {readOnly
              ? 'Consulta da avaliação'
              : unchanged
                ? 'Sem alterações pendentes'
                : blocked
                  ? 'Confirmação final pendente'
                  : applyOnly
                    ? 'Pronta para aplicar a revisão oficial'
                    : 'Pronta para salvar a avaliação revisada'}{' '}
            ·{' '}
            {applicationSelection(adoptions.length)}
          </Typography>
          <Box sx={{ bgcolor: 'action.hover', p: 3, borderRadius: 2 }}>
            <HeatResultSummary result={r} select={select} />
            <Line
              label="Revisão técnica"
              value={
                techPending
                  ? 'A confirmar ao salvar'
                  : technical || applyOnly
                    ? 'Confirmada'
                    : 'Sem confirmação'
              }
            />
            <Line
              label="Conclusão da NR-15"
              value={
                !applyOnly && r.nr15.reviewPending
                  ? 'Requer nova revisão'
                  : !legal
                    ? 'Sem adoção'
                    : !applyOnly && legalPending
                      ? 'A adotar ao salvar'
                      : 'Adotada'
              }
            />
            {!readOnly && !unchanged && (
              <Typography variant="body2" sx={{ mt: 2 }}>
                {blocked
                  ? 'Resolva as pendências antes de confirmar.'
                  : applyOnly
                    ? 'A aplicação mantém a revisão oficial.'
                    : newRevision != null
                      ? 'Ao confirmar, a avaliação passará à revisão ' +
                        newRevision +
                        '.'
                      : 'Confira os efeitos em 4.4.5.'}
                {!!adoptions.length && ' Vigência · ' + validity}
              </Typography>
            )}
          </Box>
          {!readOnly && !unchanged && blocked && (
            <Box>
              {!applyOnly &&
                (!technical || !legal) &&
                shortcut('consent', 'Conferir declarações em 4.2')}
              {shortcut('pending', 'Consultar pendências e alertas em 4.1')}
            </Box>
          )}
        </Stack>
      )}
      {(!route || route === 1) && (
        <Box data-heat-target={1}>
          <Heading>Síntese da coleta</Heading>
          <Line
            label="Responsável pela coleta"
            value={
              data.heatCollectors.map((p) => p.name).join(' · ') ||
              'Não identificado'
            }
          />
          <Line
            label="Data da coleta"
            value={
              measuredOn
                ? measuredOn.split('-').reverse().join('/')
                : 'Sem data'
            }
          />
          <Line label="Tempo avaliado" value={fmt(r.minutes, 'min')} />
          <Line label="Taxa metabólica média" value={fmt(r.metabolism, 'W')} />
          <Line label="IBUTG sem ajuste" value={fmt(r.raw, '°C')} highlight />
        </Box>
      )}
      {(!route || route === 2) && (
        <Stack data-heat-target={2} spacing={2}>
          {data.heatAssessment && (
            <HeatComparison
              data={data}
              measuredOn={measuredOn}
              a={data.heatAssessment}
              r={r}
              onOpen={() => select(2, 'comparison')}
            />
          )}
          <Explain title="Por que uma mesma coleta produz resultados diferentes conforme a finalidade?">
            <Typography>
              A política da empresa define o critério preventivo do PGR. A
              comparação com o limite da NR-15 orienta a análise de
              insalubridade. A conclusão profissional exige a avaliação das
              condições de exposição. Para o LTCAT, confira também o período
              analisado.
            </Typography>
            <Typography>
              Os ajustes de vestimenta e os limites podem variar entre
              critérios. Confira os valores de cada cálculo nos resultados.
            </Typography>
          </Explain>
          {route === 2 && <HeatResultSummary result={r} select={select} />}
        </Stack>
      )}
      {(!route || route === 3) && (
        <Stack data-heat-target={3} spacing={2}>
          <Heading>Confirmações profissionais</Heading>
          <Line
            label="Revisão técnica · NR-9 e NHO 06"
            value={
              technical || applyOnly
                ? techPending
                  ? 'A confirmar ao salvar'
                  : 'Confirmada'
                : audit && !readOnly
                  ? 'Sem confirmação técnica nesta edição'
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
                : original?.heatReviewAudit && !readOnly
                  ? 'Sem adoção da conclusão nesta edição'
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
          {!applyOnly &&
            !readOnly &&
            !!adoptions.length &&
            (!technical || !legal) && (
              <Typography role="status" variant="body2">
                Para aplicar os resultados selecionados em 4.3, confirme as duas
                declarações abaixo.
              </Typography>
            )}
          {!applyOnly && !readOnly && data.heatAssessment && (
            <HeatDeclarations
              {...{
                data,
                setData,
                markHeatDecision,
                technical,
                technicalAllowed,
                legalAllowed,
                readOnly,
              }}
            />
          )}
          {shortcut(
            'consent',
            readOnly ? 'Consultar declarações' : 'Editar observações em 4.2',
          )}
          <Explain title="O que estou confirmando e qual é a minha responsabilidade profissional?">
            <Typography>
              A primeira declaração confirma a revisão da coleta e dos
              resultados preventivos. A segunda expressa a adoção da conclusão
              de insalubridade. Confira a fundamentação de cada uma em 4.2. As
              marcações são compartilhadas entre 4.2 e 4.4.
            </Typography>
            <Typography>
              Para aplicar resultados, ambas as confirmações são necessárias.
              Salvar um rascunho não formaliza as declarações.
            </Typography>
          </Explain>
        </Stack>
      )}
      {(!route || route === 4) && (
        <Stack data-heat-target={4} spacing={2}>
          <Heading>Abrangência e aplicação dos resultados</Heading>
          {!!targets.length && (
            <Stack
              spacing={1}
              sx={{
                p: 4,
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
                color: 'text.primary',
              }}
            >
              <Typography fontWeight={700}>
                Quais elementos caracterizáveis devem receber a correção?
              </Typography>
              <Typography variant="body2">
                Estes elementos já usam esta medição. Ao salvar a avaliação
                revisada, os que ficarem desmarcados manterão o resultado
                vigente até a aplicação da revisão.
              </Typography>
              {choices.length > 1 && (
                <FormControlLabel
                  label="Selecionar todos"
                  control={
                    <SCircularCheckbox
                      checked={count === choices.length}
                      indeterminate={count > 0 && count < choices.length}
                      disabled={!ready}
                      onChange={(_, checked) => toggle(choices, checked)}
                    />
                  }
                />
              )}
              {targets.map(({ row, decision }) => (
                <FormControlLabel
                  key={row.id}
                  label={row.name}
                  control={
                    <SCircularCheckbox
                      checked={selected(row.id)}
                      disabled={!ready || !decision}
                      onChange={(_, checked) =>
                        decision && toggle([decision], checked)
                      }
                    />
                  }
                />
              ))}
              {choices.length !== targets.length &&
                shortcut('binding', 'Conferir abrangência em 4.3')}
              <Typography variant="body2" role="status">
                {count
                  ? 'Atualizar resultados ao salvar · ' + count
                  : 'Manter pendente a atualização de todos'}
              </Typography>
            </Stack>
          )}
          <HeatApplicationSummary rows={sources.data ?? []} sheetId={data.heatSheetId}
            original={data.heatOfficialBindings} selected={ids} applications={adoptions.length}
            withdrawals={withdrawals.length} edits={edits.length} loading={sources.isFetching}
            failed={sources.isError} readOnly={readOnly} />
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
              <Line label="Vínculos na seleção" value={ids.length} />
              <Line label="Cargos na seleção" value={saved.total} />
              {recipients.size > 0 && recipients.size < saved.total && (
                <Line
                  label="Cargos que receberão o resultado"
                  value={recipients.size}
                  highlight
                />
              )}
              {rows.map((row) => {
                const decision = adoptions.find((a) => a.id === row.id);
                const active = data.heatSheetId && bindingEvents(row).some(event =>
                  event.status === 'Vigente' && event.origin?.id === data.heatSheetId);
                const changedScope = edits.some(edit => edit.id === row.id) ||
                  withdrawals.some(w => w.id === row.id || w.transfers.some(t => t.id === row.id));
                return (
                  <Box key={row.id} mt={3}>
                    <Typography fontWeight={700}>{row.name}</Typography>
                    {active && !decision && !changedScope && !readOnly && transfer && (
                      <Typography variant="body2">Resultado em uso mantido neste vínculo.</Typography>
                    )}
                    {!decision && !!row.coverageJobs?.length && (
                      <Typography>{jobNames(row.coverageJobs)}</Typography>
                    )}
                    {decision && (
                      <Typography>
                        {decision.partial
                          ? 'Aplicação parcial'
                          : 'Aplicação integral'}{' '}
                        · {names(row.id, decision.jobIds)}
                      </Typography>
                    )}
                    {decision && hasHeatMeasurement(row.json) && (
                      <Typography fontWeight={700}>
                        {heatChangeError(
                          decision,
                          row.json.heatMeasurementTimeline?.effectiveFrom,
                        )
                          ? 'Revise a vigência no item 4.3. ' +
                            heatChangeError(
                              decision,
                              row.json.heatMeasurementTimeline?.effectiveFrom,
                            )
                          : decision.intent === 'CORRECTION'
                            ? 'Correção sem alteração de vigência'
                            : 'Atual até ' +
                              heatDate(decision.previousEndOn) +
                              ' · Nova medição a partir de ' +
                              heatDate(
                                nextMeasurementDay(decision.previousEndOn!),
                              )}
                      </Typography>
                    )}
                    {!!decision?.excludedIds.length && (
                      <Typography>
                        Fora desta aplicação ·{' '}
                        {names(row.id, decision.excludedIds)}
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
                Desfazer aplicação dos resultados em{' '}
                {lookup(w.id)?.name || 'vínculo a conferir'}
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
        </Stack>
      )}
      {!readOnly && (!route || route === 5) && (
        <Stack
          data-heat-target={5}
          spacing={2}
          sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 4 }}
        >
          <Heading>O que acontecerá ao salvar</Heading>
          <Typography role="status">
            {unchanged
              ? 'Sem alterações pendentes. A revisão atual será mantida.'
              : blocked
                ? 'Prévia condicionada à resolução das pendências.'
                : applyOnly
                  ? 'Aplicar resultados à empresa'
                  : 'Salvar avaliação revisada'}
          </Typography>
          <Line label="Medição" value={revisionLabel} />
          {currentRevision != null && newRevision != null && (
            <Line label="Revisão anterior" value="Preservada no histórico" />
          )}
          {applyOnly && data.heatDraft && (
            <Line label="Rascunho" value="Mantido" />
          )}
          <Typography variant="body2">{applicationSelection(adoptions.length)}</Typography>
          {!!adoptions.length && (
            <Line label="Vigência nos destinos" value={validity} />
          )}
          <Line
            label="Revisão profissional"
            value={
              applyOnly
                ? 'Confirmada na revisão oficial'
                : technical && legal
                  ? techPending || legalPending
                    ? 'Confirmações a formalizar'
                    : 'Confirmada'
                  : !technical && !legal
                    ? 'Sem as duas confirmações'
                    : !technical
                      ? 'Sem confirmação técnica'
                      : 'Sem adoção da conclusão da NR-15'
            }
          />
          {!unchanged && blocked && (
            <Box>
              {shortcut('pending', 'Conferir pendências em 4.1')}
              {!applyOnly &&
                (!technical || !legal) &&
                shortcut('consent', 'Revisar confirmações em 4.2')}
            </Box>
          )}
          {!unchanged && !blocked && (
            <>
              {!applyOnly && (techPending || legalPending) && (
                <Typography>
                  As declarações marcadas serão formalizadas.
                </Typography>
              )}
              {!!removed && (
                <Typography>
                  As declarações desmarcadas permanecem no histórico da revisão anterior.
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
                  Nenhuma nova aplicação do resultado nas avaliações de risco
                  foi selecionada.
                </Typography>
              )}
            </>
          )}
          <Explain title="Qual é a diferença entre salvar um rascunho, oficializar uma revisão e aplicar os resultados?">
            <Typography>
              Salvar rascunho mantém a ficha aberta. Salvar e fechar guarda o
              rascunho e volta à lista. Nenhuma dessas ações cria uma revisão
              oficial ou aplica resultados.
            </Typography>
            <Typography>
              Salvar avaliação revisada formaliza as declarações marcadas e as
              decisões selecionadas. A prévia indica se será criada outra
              revisão da medição.
            </Typography>
            <Typography>
              Aplicar resultados à empresa envia a revisão oficial aos destinos
              escolhidos em 4.3. Quando essa ação aparece separadamente, ela
              preserva o rascunho e não cria outra revisão.
            </Typography>
          </Explain>
        </Stack>
      )}
    </Stack>
  );
}
