import { formatEffectivenessReport } from '../helpers/format-effectiveness-report';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  LinearProgress,
  TextField,
  Typography,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { api } from 'core/services/apiClient';
import { QueryKeyActionPlanEnum } from '@v2/constants/enums/action-plan-query-key.enum';
import { EffectivenessStatusEnum } from '@v2/models/security/enums/effectiveness-status.enum';
import { EffectivenessStatusTranslate } from '@v2/models/security/translations/effectiveness-status.translation';
import {
  PlanningApplicationId,
  planningIdentifier,
} from './ActionPlanGroupPlanning';
type Current = { status: EffectivenessStatusEnum; comment: string | null };
type Application = {
  uuid: PlanningApplicationId;
  key: string;
  id: number;
  origin: string;
  risk: string;
  unavailable: string | null;
  effectiveness: Current;
};
type Result = {
  effectivenessStatus: EffectivenessStatusEnum;
  effectivenessComment: string;
  evidenceIds: string[];
  version: string;
  reportId?: string | null;
  reportCreatedAt?: string | null;
  evidence: { id: string; label: string }[];
  current: Current;
};
const message = (error: unknown) => {
  const value = (error as { response?: { data?: { message?: unknown } } })
    .response?.data?.message;
  return typeof value === 'string'
    ? value
    : 'Não foi possível concluir a análise desta aplicação. Tente novamente quando desejar.';
};
export function ActionPlanGroupEffectiveness({
  companyId,
  source,
  onClose,
}: {
  companyId: string;
  source: PlanningApplicationId;
  onClose: () => void;
}) {
  const query = useQueryClient();
  const [applications, setApplications] = useState<Application[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [results, setResults] = useState<Record<string, Result>>({});
  const [failures, setFailures] = useState<Record<string, string>>({});
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [overwrite, setOverwrite] = useState<string[]>([]);
  const [guidance, setGuidance] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [review, setReview] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [applied, setApplied] = useState<number | null>(null);
  const alive = useRef(true);
  const stop = useRef(false);
  const running = useRef(false);
  const base = `/v2/companies/${encodeURIComponent(companyId)}/action-plans/group-effectiveness`;
  const { workspaceId, riskDataId, recommendationId } = source;
  useEffect(() => {
    alive.current = true;
    api
      .post(`${base}/applications`, {
        source: { workspaceId, riskDataId, recommendationId },
      })
      .then(({ data }) => {
        if (!alive.current) return;
        setApplications(data.applications);
        setSelected(
          data.applications
            .filter((a: Application) => !a.unavailable)
            .map((a: Application) => a.key),
        );
      })
      .catch((e) => {
        if (alive.current) setError(message(e));
      })
      .finally(() => {
        if (alive.current) setLoading(false);
      });
    return () => {
      alive.current = false;
      stop.current = true;
    };
  }, [base, workspaceId, riskDataId, recommendationId]);
  const toggle = (list: string[], key: string) =>
    list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
  const chosen = applications.filter((a) => selected.includes(a.key));
  const run = async (items: Application[]) => {
    if (running.current) return;
    running.current = true;
    stop.current = false;
    setProcessing(true);
    setReview(true);
    setError('');
    try {
      for (const a of items) {
        if (stop.current || !alive.current) break;
        setActive(a.key);
        setFailures((previous) => {
          const next = { ...previous };
          delete next[a.key];
          return next;
        });
        setReviewed((keys) => keys.filter((key) => key !== a.key));
        setOverwrite((keys) => keys.filter((key) => key !== a.key));
        try {
          const { data } = await api.post(
            `${base}/suggestion`,
            {
              source: planningIdentifier(source),
              application: planningIdentifier(a.uuid),
              additionalGuidance: guidance.trim() || undefined,
            },
            { timeout: 120000 },
          );
          if (!alive.current) break;
          if (
            !data ||
            !Object.values(EffectivenessStatusEnum).includes(
              data.effectivenessStatus,
            ) ||
            typeof data.effectivenessComment !== 'string' ||
            !data.effectivenessComment.trim() ||
            data.effectivenessComment.length > 4000 ||
            !/^[a-f0-9]{64}$/.test(data.version) ||
            !Array.isArray(data.evidenceIds) ||
            !Array.isArray(data.evidence) ||
            !data.current
          )
            throw Error('Invalid result');
          setResults((previous) => ({ ...previous, [a.key]: data }));
        } catch (e) {
          if (alive.current) {
            setResults((previous) => {
              const next = { ...previous };
              delete next[a.key];
              return next;
            });
            setFailures((previous) => ({ ...previous, [a.key]: message(e) }));
          }
        }
      }
    } finally {
      running.current = false;
      if (alive.current) {
        setProcessing(false);
        setActive(null);
      }
    }
  };
  const saveReports = async () => {
    setSaving(true);
    setError('');
    try {
      for (const a of chosen.filter(
        (item) => results[item.key] && !results[item.key].reportId,
      )) {
        const r = results[a.key];
        const { data } = await api.post(`${base}/reports/save`, {
          source: planningIdentifier(source),
          application: planningIdentifier(a.uuid),
          expectedVersion: r.version,
          effectivenessStatus: r.effectivenessStatus,
          effectivenessComment: r.effectivenessComment,
          evidenceIds: r.evidenceIds,
        });
        if (alive.current)
          setResults((previous) => ({
            ...previous,
            [a.key]: { ...previous[a.key], ...data },
          }));
      }
    } catch (e) {
      if (alive.current)
        setError(`Não foi possível salvar todos os relatórios: ${message(e)}`);
    } finally {
      if (alive.current) setSaving(false);
    }
  };
  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const { data } = await api.post(`${base}/apply`, {
        source: planningIdentifier(source),
        results: chosen
          .filter((a) => reviewed.includes(a.key))
          .map((a) => ({
            application: planningIdentifier(a.uuid),
            expectedVersion: results[a.key].version,
            effectivenessStatus: results[a.key].effectivenessStatus,
            effectivenessComment: results[a.key].effectivenessComment,
            evidenceIds: results[a.key].evidenceIds,
            overwrite: overwrite.includes(a.key),
          })),
      });
      await Promise.all(
        [
          QueryKeyActionPlanEnum.ACTION_PLAN,
          QueryKeyActionPlanEnum.ACTION_PLAN_COMMENT,
        ].map((key) => query.invalidateQueries({ queryKey: [key, companyId] })),
      );
      if (alive.current) setApplied(data.applied);
    } catch (e) {
      if (alive.current) setError(message(e));
    } finally {
      if (alive.current) setSaving(false);
    }
  };
  const completed = chosen.filter(
    (a) => results[a.key] || failures[a.key],
  ).length;
  const successful = chosen.filter(
    (a) => results[a.key] && !failures[a.key],
  ).length;
  const savedReportCount = chosen.filter(
    (a) => results[a.key]?.reportId,
  ).length;
  const insufficientCount = chosen.filter(
    (a) =>
      results[a.key]?.effectivenessStatus ===
      EffectivenessStatusEnum.NOT_EVALUATED,
  ).length;
  const failedCount = chosen.filter((a) => failures[a.key]).length;
  const pendingCount = chosen.length - completed;
  const invalidReviewed = chosen.some(
    (a) =>
      reviewed.includes(a.key) &&
      ((results[a.key]?.effectivenessComment.trim().length ?? 0) < 10 ||
        ((results[a.key]?.current.status !==
          EffectivenessStatusEnum.NOT_EVALUATED ||
          results[a.key]?.current.comment?.trim()) &&
          !overwrite.includes(a.key))),
  );
  return (
    <Dialog
      open
      onClose={processing || saving ? undefined : onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: {
          borderRadius: '24px',
          m: '16px',
          width: 'calc(100% - 32px)',
          '& .MuiTypography-root': { color: 'text.primary' },
          '& .MuiOutlinedInput-root': { borderRadius: '16px' },
        },
      }}
    >
      <DialogTitle sx={{ color: 'text.primary' }}>
        {review
          ? 'Revisar eficácia por aplicação'
          : 'Analisar eficácia do grupo com IA'}
      </DialogTitle>
      <DialogContent
        dividers
        sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        {error && <Alert severity="error">{error}</Alert>}
        {applied !== null ? (
          <Alert severity="success">
            {applied} avaliações individuais salvas. As demais avaliações foram
            preservadas.
          </Alert>
        ) : (
          <>
            {!review && (
              <Alert severity="info">
                Cada aplicação será analisada separadamente com seu planejamento
                e suas evidências. Nenhuma conclusão será copiada entre setores.
                Resultados insuficientes ficarão como pendências, sem substituir
                avaliações existentes.
              </Alert>
            )}
            {!review ? (
              <>
                <Alert severity="info" icon={<AutoAwesomeOutlinedIcon />}>
                  Cada aplicação gera uma análise independente com IA e consome
                  tokens. A geração só começa ao clicar em Analisar. Novas
                  tentativas também consomem recursos; revisar e salvar não
                  geram nova chamada à IA.
                </Alert>
                <Typography>
                  {selected.length} aplicações selecionadas
                </Typography>
                <Button
                  disabled={loading}
                  onClick={() =>
                    setSelected(
                      selected.length
                        ? []
                        : applications
                            .filter((a) => !a.unavailable)
                            .map((a) => a.key),
                    )
                  }
                >
                  {selected.length
                    ? 'Desmarcar todas'
                    : 'Selecionar disponíveis'}
                </Button>
                {applications.map((a) => (
                  <Box key={a.key}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={selected.includes(a.key)}
                          disabled={loading || !!a.unavailable}
                          onChange={() => setSelected(toggle(selected, a.key))}
                        />
                      }
                      label={`Item ${a.id} · ${a.origin} · ${a.risk}`}
                    />
                    {a.unavailable && (
                      <Typography sx={{ fontSize: 12, pl: '32px' }}>
                        {a.unavailable}
                      </Typography>
                    )}
                  </Box>
                ))}
                <TextField
                  label="Orientação para as análises"
                  multiline
                  minRows={2}
                  value={guidance}
                  disabled={loading}
                  inputProps={{ maxLength: 2000 }}
                  onChange={(e) => setGuidance(e.target.value)}
                  helperText="A orientação será considerada em cada análise, sem compartilhar evidências entre aplicações."
                />
              </>
            ) : (
              <>
                <Box role="status" aria-live="polite">
                  {processing ? (
                    <>
                      <Typography>
                        Análise em andamento · {completed} de {chosen.length}{' '}
                        aplicações processadas
                        {active
                          ? ` · analisando item ${chosen.find((a) => a.key === active)?.id}`
                          : ''}
                      </Typography>
                      <LinearProgress
                        sx={{ mt: '8px', borderRadius: '999px' }}
                      />
                    </>
                  ) : (
                    <Alert
                      severity={
                        pendingCount || failedCount ? 'warning' : 'success'
                      }
                    >
                      <AlertTitle>
                        {pendingCount
                          ? 'Análise interrompida'
                          : failedCount
                            ? 'Processamento do grupo encerrado com falhas'
                            : 'Análise do grupo concluída'}
                      </AlertTitle>
                      {successful} de {chosen.length} aplicações analisadas.{' '}
                      {insufficientCount} com evidências insuficientes para
                      avaliar a eficácia.
                      {failedCount > 0 &&
                        ` ${failedCount} com falha na análise.`}
                      {pendingCount > 0 &&
                        ` ${pendingCount} ainda não analisadas.`}
                      <Box sx={{ mt: '8px' }}>
                        Nenhuma avaliação salva foi alterada. Resultados com
                        evidências insuficientes preservam a avaliação anterior;
                        os demais dependem da sua revisão e confirmação.
                      </Box>
                    </Alert>
                  )}
                </Box>
                {successful > 0 && (
                  <Box
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '16px',
                      p: '12px 16px',
                    }}
                  >
                    <Typography sx={{ fontSize: 13 }}>
                      {savedReportCount} de {successful} relatórios salvos no
                      histórico das aplicações. Salvar o relatório não altera o
                      status de eficácia.
                    </Typography>
                    {savedReportCount < successful && (
                      <Button
                        disabled={processing || saving}
                        onClick={saveReports}
                      >
                        Salvar relatórios pendentes sem gerar nova análise
                      </Button>
                    )}
                  </Box>
                )}
                {chosen.map((a) => {
                  const result = results[a.key];
                  const failure = failures[a.key];
                  const report = result
                    ? formatEffectivenessReport(
                        result.effectivenessComment,
                        result.evidence,
                      )
                    : null;
                  const insufficient =
                    result?.effectivenessStatus ===
                    EffectivenessStatusEnum.NOT_EVALUATED;
                  const existing =
                    result &&
                    (result.current.status !==
                      EffectivenessStatusEnum.NOT_EVALUATED ||
                      !!result.current.comment?.trim());
                  return (
                    <Box
                      component="details"
                      key={a.key}
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '16px',
                        p: '12px 16px',
                        '& > summary': {
                          cursor: 'pointer',
                          color: 'text.primary',
                          '&:focus-visible': {
                            outline: '2px solid',
                            outlineColor: 'primary.main',
                          },
                        },
                      }}
                    >
                      <Box component="summary">
                        <Box
                          component="span"
                          sx={{
                            fontSize: 16,
                            lineHeight: 1.5,
                            fontWeight: 700,
                          }}
                        >
                          Item {a.id} · {a.origin}
                        </Box>
                        <Box
                          component="ul"
                          sx={{
                            m: '8px 0 0',
                            pl: '20px',
                            fontSize: 13,
                            lineHeight: 1.6,
                            fontWeight: 400,
                            listStyleType: 'disc',
                            '& > li': {
                              display: 'list-item',
                              listStyleType: 'disc',
                            },
                            '& > li + li': { mt: '4px' },
                            '& strong': { fontWeight: 700 },
                          }}
                        >
                          <li>
                            {active === a.key ? (
                              'Analisando…'
                            ) : failure ? (
                              'Falha na análise · tente novamente'
                            ) : result ? (
                              <>
                                <strong>Análise concluída</strong> —{' '}
                                {insufficient
                                  ? 'evidências insuficientes para avaliar a eficácia'
                                  : 'resultado disponível para revisão'}
                              </>
                            ) : (
                              'Ainda não analisada'
                            )}
                          </li>
                          {result && active !== a.key && !failure && (
                            <>
                              <li>
                                <strong>
                                  {insufficient
                                    ? 'Status de eficácia da análise:'
                                    : 'Status de eficácia proposto:'}
                                </strong>{' '}
                                {
                                  EffectivenessStatusTranslate[
                                    result.effectivenessStatus
                                  ]
                                }
                              </li>
                              <li>
                                <strong>Avaliação salva anteriormente:</strong>{' '}
                                {
                                  EffectivenessStatusTranslate[
                                    result.current.status
                                  ]
                                }{' '}
                                — preservada.
                              </li>
                            </>
                          )}
                        </Box>
                      </Box>
                      <Typography sx={{ fontSize: 13, mt: '16px' }}>
                        <Box component="strong" sx={{ fontWeight: 700 }}>
                          Fator de risco:
                        </Box>{' '}
                        {a.risk}
                      </Typography>
                      {failure && (
                        <Alert severity="error" sx={{ mt: '12px' }}>
                          {failure}
                        </Alert>
                      )}
                      {result && (
                        <>
                          <Typography
                            component="h3"
                            sx={{
                              fontSize: 14,
                              fontWeight: 700,
                              mt: '16px',
                              pt: '16px',
                              borderTop: '1px solid',
                              borderColor: 'divider',
                            }}
                          >
                            Relatório da análise com IA
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: 12,
                              mt: '8px',
                              color: 'text.secondary',
                            }}
                          >
                            {result.reportId
                              ? `Relatório salvo no histórico desta aplicação${result.reportCreatedAt ? ` em ${new Date(result.reportCreatedAt).toLocaleString('pt-BR')}` : ''}. Pode ser consultado depois sem usar IA.`
                              : 'Relatório ainda não salvo. Use Salvar relatórios pendentes antes de fechar.'}
                          </Typography>
                          {insufficient ? (
                            <>
                              <Typography
                                sx={{
                                  fontSize: 13,
                                  lineHeight: 1.6,
                                  mt: '8px',
                                }}
                              >
                                As evidências disponíveis não permitem concluir
                                se a medida foi eficaz. Isso não comprova que
                                ela não foi executada ou que foi ineficaz.
                              </Typography>
                              <Typography
                                component="h4"
                                sx={{
                                  fontSize: 13,
                                  fontWeight: 700,
                                  mt: '16px',
                                }}
                              >
                                Pendências identificadas
                              </Typography>
                              <Box
                                component="ul"
                                sx={{
                                  m: '8px 0 0',
                                  pl: '20px',
                                  fontSize: 13,
                                  lineHeight: 1.7,
                                  color: 'text.primary',
                                  overflowWrap: 'anywhere',
                                  listStyleType: 'disc',
                                  '& > li': {
                                    display: 'list-item',
                                    listStyleType: 'disc',
                                  },
                                  '& > li + li': { mt: '8px' },
                                }}
                              >
                                {report!.text
                                  .split(/\r?\n/)
                                  .filter((line) => line.trim())
                                  .map((line, index) => (
                                    <li key={index}>
                                      {line
                                        .trim()
                                        .replace(/^(?:[•*-]|\d+[.)])\s+/, '')}
                                    </li>
                                  ))}
                              </Box>
                            </>
                          ) : (
                            <TextField
                              fullWidth
                              label="Justificativa individual"
                              multiline
                              minRows={3}
                              value={report!.text}
                              disabled={processing || saving}
                              inputProps={{ maxLength: 4000 }}
                              sx={{ mt: '16px' }}
                              helperText={
                                !insufficient
                                  ? 'Justificativa com pelo menos 10 caracteres.'
                                  : undefined
                              }
                              onChange={(e) => {
                                setReviewed((keys) =>
                                  keys.filter((key) => key !== a.key),
                                );
                                setResults((previous) => ({
                                  ...previous,
                                  [a.key]: {
                                    ...previous[a.key],
                                    effectivenessComment: e.target.value,
                                  },
                                }));
                              }}
                            />
                          )}
                          <Typography sx={{ fontWeight: 600, mt: '12px' }}>
                            Evidências citadas nesta aplicação
                          </Typography>
                          {result.evidenceIds.length ? (
                            <Box
                              component="ul"
                              sx={{ pl: '20px', mt: '4px', fontSize: 12 }}
                            >
                              {result.evidenceIds.map((id) => (
                                <li key={id}>{report!.evidenceLabel(id)}</li>
                              ))}
                            </Box>
                          ) : (
                            <Typography sx={{ fontSize: 12 }}>
                              Nenhuma evidência citada.
                            </Typography>
                          )}
                          {existing && (
                            <Box
                              component="details"
                              sx={{ mt: '12px', color: 'text.primary' }}
                            >
                              <Box
                                component="summary"
                                sx={{ cursor: 'pointer' }}
                              >
                                Ver avaliação existente
                              </Box>
                              <Typography
                                sx={{ mt: '8px', whiteSpace: 'pre-wrap' }}
                              >
                                {
                                  EffectivenessStatusTranslate[
                                    result.current.status
                                  ]
                                }
                                {result.current.comment
                                  ? ` — ${result.current.comment}`
                                  : ''}
                              </Typography>
                            </Box>
                          )}
                          {!insufficient && (
                            <>
                              {existing && (
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={overwrite.includes(a.key)}
                                      disabled={processing || saving}
                                      onChange={() => {
                                        setOverwrite(toggle(overwrite, a.key));
                                        setReviewed((keys) =>
                                          keys.filter((key) => key !== a.key),
                                        );
                                      }}
                                    />
                                  }
                                  label="Autorizar substituição da avaliação existente"
                                />
                              )}
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={reviewed.includes(a.key)}
                                    disabled={
                                      processing ||
                                      saving ||
                                      (existing && !overwrite.includes(a.key))
                                    }
                                    onChange={() =>
                                      setReviewed(toggle(reviewed, a.key))
                                    }
                                  />
                                }
                                label="Revisei este resultado e quero salvá-lo"
                              />
                            </>
                          )}
                        </>
                      )}
                      {!processing && (
                        <>
                          {insufficient && (
                            <Typography sx={{ fontSize: 12, mt: '12px' }}>
                              Para uma nova análise, acrescente ou corrija as
                              evidências primeiro. Analisar novamente é opcional
                              e consome recursos de IA.
                            </Typography>
                          )}
                          <Button
                            size="small"
                            startIcon={<AutoAwesomeOutlinedIcon />}
                            disabled={saving}
                            sx={{ mt: '8px' }}
                            onClick={() => void run([a])}
                          >
                            {result
                              ? 'Analisar novamente com IA (opcional)'
                              : 'Analisar esta aplicação com IA'}
                          </Button>
                        </>
                      )}
                    </Box>
                  );
                })}
              </>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: '16px', flexWrap: 'wrap', gap: '8px' }}>
        {processing ? (
          <Button
            onClick={() => {
              stop.current = true;
            }}
          >
            Interromper após esta aplicação
          </Button>
        ) : (
          <Button disabled={saving} onClick={onClose}>
            {applied !== null || (review && !processing)
              ? 'Fechar'
              : 'Cancelar'}
          </Button>
        )}
        {applied === null && !review && (
          <Button
            startIcon={<AutoAwesomeOutlinedIcon />}
            disabled={loading || !selected.length}
            onClick={() => void run(chosen)}
          >
            {loading
              ? 'Carregando…'
              : `Analisar ${selected.length} aplicações com IA`}
          </Button>
        )}
        {applied === null && review && (
          <Button
            disabled={
              processing || saving || !reviewed.length || invalidReviewed
            }
            onClick={save}
          >
            Confirmar e salvar {reviewed.length} resultados revisados
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
