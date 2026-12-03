import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  TextField,
  Typography,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { api } from 'core/services/apiClient';
import { QueryKeyActionPlanEnum } from '@v2/constants/enums/action-plan-query-key.enum';
export type PlanningApplicationId = {
  workspaceId: string;
  riskDataId: string;
  recommendationId: string;
};
export const planningIdentifier = (id: PlanningApplicationId) => ({
  workspaceId: id.workspaceId,
  riskDataId: id.riskDataId,
  recommendationId: id.recommendationId,
});
type Application = {
  uuid: PlanningApplicationId;
  key: string;
  id: number;
  origin: string;
  risk: string;
  canceled: boolean;
  planning: { monitoringMethod: string | null; resultCriteria: string | null };
};
type Proposal = {
  monitoringMethod: string;
  resultCriteria: string;
  version: string;
};
const errorMessage = (error: unknown) => {
  const value = (error as { response?: { data?: { message?: unknown } } })
    .response?.data?.message;
  return typeof value === 'string'
    ? value
    : 'Não foi possível concluir. Seus dados foram preservados.';
};
export function ActionPlanGroupPlanning({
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
  const [overwrite, setOverwrite] = useState<string[]>([]);
  const [guidance, setGuidance] = useState('');
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [applied, setApplied] = useState<number | null>(null);
  const alive = useRef(true);
  const base = `/v2/companies/${encodeURIComponent(companyId)}/action-plans/group-planning`;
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
            .filter((a: Application) => !a.canceled)
            .map((a: Application) => a.key),
        );
      })
      .catch((e) => {
        if (alive.current) setError(errorMessage(e));
      })
      .finally(() => {
        if (alive.current) setBusy(false);
      });
    return () => {
      alive.current = false;
    };
  }, [base, workspaceId, riskDataId, recommendationId]);
  const chosen = applications.filter((a) => selected.includes(a.key));
  const toggle = (keys: string[], key: string) =>
    keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key];
  const generate = async () => {
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post(`${base}/suggestion`, {
        source: planningIdentifier(source),
        selected: chosen.map((a) => planningIdentifier(a.uuid)),
        additionalGuidance: guidance.trim() || undefined,
      });
      if (alive.current) {
        if (
          !data ||
          typeof data.monitoringMethod !== 'string' ||
          typeof data.resultCriteria !== 'string' ||
          !/^[a-f0-9]{64}$/.test(data.version) ||
          !Array.isArray(data.applications)
        )
          throw Error('Invalid proposal');
        setApplications((previous) =>
          previous.map(
            (a) =>
              data.applications.find(
                (current: Application) => current.key === a.key,
              ) ?? a,
          ),
        );
        setProposal({
          monitoringMethod: data.monitoringMethod,
          resultCriteria: data.resultCriteria,
          version: data.version,
        });
        setOverwrite([]);
      }
    } catch (e) {
      if (alive.current) setError(errorMessage(e));
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  const save = async () => {
    if (!proposal) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post(`${base}/apply`, {
        source: planningIdentifier(source),
        selected: chosen.map((a) => planningIdentifier(a.uuid)),
        expectedVersion: proposal.version,
        monitoringMethod: proposal.monitoringMethod,
        resultCriteria: proposal.resultCriteria,
        overwriteKeys: overwrite,
      });
      await Promise.all(
        [
          QueryKeyActionPlanEnum.ACTION_PLAN,
          QueryKeyActionPlanEnum.ACTION_PLAN_COMMENT,
        ].map((key) => query.invalidateQueries({ queryKey: [key, companyId] })),
      );
      if (alive.current) setApplied(data.applied);
    } catch (e) {
      if (alive.current) setError(errorMessage(e));
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  return (
    <Dialog
      open
      onClose={busy ? undefined : onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '24px',
          m: '16px',
          width: 'calc(100% - 32px)',
          '& .MuiTypography-root': { color: 'text.primary' },
        },
      }}
    >
      <DialogTitle sx={{ color: 'text.primary' }}>
        {proposal
          ? 'Revisar planejamento do grupo'
          : 'Planejar em conjunto com IA'}
      </DialogTitle>
      <DialogContent
        dividers
        sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        {error && <Alert severity="error">{error}</Alert>}
        {applied !== null ? (
          <Alert severity="success">
            Planejamento salvo em {applied} aplicações. O histórico anterior foi
            preservado.
          </Alert>
        ) : (
          <>
            <Alert severity="info">
              {proposal
                ? 'Revise o planejamento comum abaixo. Ele será usado nos destinos selecionados. Campos já preenchidos serão preservados, a menos que você marque a substituição.'
                : 'Escolha as aplicações antes de gerar. A proposta considerará todas as origens e riscos selecionados. Aplicações separadas e de outras responsáveis ficam fora deste assistente. A eficácia continuará sendo avaliada por aplicação.'}
            </Alert>
            {!proposal && (
              <>
                <Alert severity="info" icon={<AutoAwesomeOutlinedIcon />}>
                  Gerar a proposta utiliza IA e consome tokens. Abrir este
                  assistente não inicia a geração. Revisar e salvar a proposta
                  não fazem uma nova chamada à IA.
                </Alert>
                <Typography>
                  {selected.length} de{' '}
                  {applications.filter((a) => !a.canceled).length} aplicações
                  disponíveis selecionadas
                </Typography>
                <Button
                  disabled={busy}
                  onClick={() =>
                    setSelected(
                      selected.length
                        ? []
                        : applications
                            .filter((a) => !a.canceled)
                            .map((a) => a.key),
                    )
                  }
                >
                  {selected.length ? 'Desmarcar todas' : 'Selecionar todas'}
                </Button>
                {applications.map((a) => (
                  <FormControlLabel
                    key={a.key}
                    control={
                      <Checkbox
                        disabled={busy || a.canceled}
                        checked={selected.includes(a.key)}
                        onChange={() => setSelected(toggle(selected, a.key))}
                      />
                    }
                    label={`Item ${a.id} · ${a.origin} · ${a.risk}${a.canceled ? ' (cancelado)' : ''}`}
                  />
                ))}
                <TextField
                  label="Orientações para o planejamento"
                  multiline
                  minRows={2}
                  value={guidance}
                  disabled={busy}
                  inputProps={{ maxLength: 2000 }}
                  onChange={(e) => setGuidance(e.target.value)}
                />
              </>
            )}
            {proposal && (
              <>
                <Typography
                  component="h3"
                  sx={{ fontSize: 16, fontWeight: 700 }}
                >
                  Planejamento comum
                </Typography>
                <TextField
                  label="Método de acompanhamento proposto"
                  multiline
                  minRows={3}
                  value={proposal.monitoringMethod}
                  disabled={busy}
                  inputProps={{ maxLength: 2000 }}
                  onChange={(e) =>
                    setProposal({
                      ...proposal,
                      monitoringMethod: e.target.value,
                    })
                  }
                />
                <TextField
                  label="Critérios de resultado propostos"
                  multiline
                  minRows={3}
                  value={proposal.resultCriteria}
                  disabled={busy}
                  inputProps={{ maxLength: 2000 }}
                  onChange={(e) =>
                    setProposal({ ...proposal, resultCriteria: e.target.value })
                  }
                />
                <Typography
                  component="h3"
                  sx={{ fontSize: 16, fontWeight: 700 }}
                >
                  Destinos · {chosen.length} aplicações
                </Typography>
                {chosen.map((a) => {
                  const complete = !!(
                    a.planning.monitoringMethod?.trim() &&
                    a.planning.resultCriteria?.trim()
                  );
                  const existing = !!(
                    a.planning.monitoringMethod?.trim() ||
                    a.planning.resultCriteria?.trim()
                  );
                  const replace = overwrite.includes(a.key);
                  return (
                    <Box
                      key={a.key}
                      sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '16px',
                        p: '10px 14px',
                      }}
                    >
                      <Typography sx={{ fontWeight: 700 }}>
                        Item {a.id} · {a.origin} · {a.risk}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 12,
                          mt: '4px',
                          color: 'text.secondary',
                        }}
                      >
                        {!existing
                          ? 'Receberá o planejamento comum.'
                          : replace
                            ? 'Os campos existentes serão substituídos pelo planejamento comum.'
                            : complete
                              ? 'Planejamento existente será mantido.'
                              : 'Campos preenchidos serão mantidos; os vazios receberão o planejamento comum.'}
                      </Typography>
                      {existing && (
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={replace}
                              disabled={busy}
                              onChange={() =>
                                setOverwrite(toggle(overwrite, a.key))
                              }
                            />
                          }
                          label="Substituir os campos já preenchidos nesta aplicação"
                        />
                      )}
                      {existing && (
                        <Box
                          component="details"
                          sx={{
                            mt: '6px',
                            '& > summary': {
                              cursor: 'pointer',
                              color: 'text.primary',
                              fontSize: 12,
                              '&:focus-visible': {
                                outline: '2px solid',
                                outlineColor: 'primary.main',
                                borderRadius: '4px',
                              },
                            },
                          }}
                        >
                          <Box component="summary">
                            Ver planejamento existente
                          </Box>
                          {(
                            ['monitoringMethod', 'resultCriteria'] as const
                          ).map((field) => (
                            <Box key={field} sx={{ mt: '10px' }}>
                              <Typography
                                sx={{ fontSize: 12, fontWeight: 600 }}
                              >
                                {field === 'monitoringMethod'
                                  ? 'Método de acompanhamento atual'
                                  : 'Critérios de resultado atuais'}
                              </Typography>
                              <Typography
                                sx={{
                                  whiteSpace: 'pre-wrap',
                                  overflowWrap: 'anywhere',
                                  fontSize: 12,
                                }}
                              >
                                {a.planning[field]?.trim()
                                  ? a.planning[field]
                                  : '(vazio)'}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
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
        <Button disabled={busy} onClick={onClose}>
          {applied !== null ? 'Fechar' : 'Cancelar'}
        </Button>
        {applied === null &&
          (proposal ? (
            <>
              <Button
                disabled={busy}
                onClick={() => {
                  setProposal(null);
                  setOverwrite([]);
                }}
              >
                Voltar à seleção
              </Button>
              <Button
                disabled={
                  busy ||
                  !proposal.monitoringMethod.trim() ||
                  !proposal.resultCriteria.trim()
                }
                onClick={save}
              >
                Confirmar e salvar em {selected.length} aplicações
              </Button>
            </>
          ) : (
            <Button
              startIcon={<AutoAwesomeOutlinedIcon />}
              disabled={busy || !selected.length}
              onClick={generate}
            >
              {busy ? 'Aguarde…' : 'Gerar proposta do grupo com IA'}
            </Button>
          ))}
      </DialogActions>
    </Dialog>
  );
}
