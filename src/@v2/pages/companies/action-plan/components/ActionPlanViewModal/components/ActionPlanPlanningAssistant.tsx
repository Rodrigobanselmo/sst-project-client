import {
  ActionPlanGroupPlanning,
  planningIdentifier,
} from './ActionPlanGroupPlanning';
import { DescriptionTextActions } from '@v2/components/molecules/DescriptionTextActions/DescriptionTextActions';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import MicNoneIcon from '@mui/icons-material/MicNone';
import { AudioWaveform } from '@v2/features/ai-chat/components/audio-waveform';
import { useAudioRecorder } from '@v2/features/ai-chat/hooks/use-audio-recorder';
import { ActionPlanReadModel } from '@v2/models/security/models/action-plan/action-plan-read.model';
import { ActionPlanStatusEnum } from '@v2/models/security/enums/action-plan-status.enum';
import { api } from 'core/services/apiClient';

type Planning = {
  monitoringMethod: string;
  resultCriteria: string;
  effectivenessComment?: string;
  effectivenessStatus?: string;
  evidenceIds?: string[];
};
export function ActionPlanPlanningAssistant({
  actionPlan,
  companyId,
  current,
  disabled,
  onApply,
  purpose = 'planning',
  onOpenPlanning,
  openRequest = 0,
}: {
  actionPlan: ActionPlanReadModel;
  companyId: string;
  onOpenPlanning?: () => void;
  openRequest?: number;
  purpose?: 'planning' | 'effectiveness';
  current: Planning;
  disabled: boolean;
  onApply: (value: Planning) => void;
}) {
  const isEffectiveness = purpose === 'effectiveness';
  const subject = isEffectiveness ? 'verificação de eficácia' : 'planejamento';
  const recorder = useAudioRecorder();
  const [scopeChoice, setScopeChoice] = useState(false);
  const [groupOpen, setGroupOpen] = useState(false);
  const [scopeCount, setScopeCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [planningRequired, setPlanningRequired] = useState(false);
  const missingPlanning =
    isEffectiveness &&
    (!actionPlan.planning.monitoringMethod?.trim() ||
      !actionPlan.planning.resultCriteria?.trim());
  const [busy, setBusy] = useState(false);
  const [guidance, setGuidance] = useState('');
  const [error, setError] = useState('');
  const [suggestion, setSuggestion] = useState<Planning | null>(null);
  const [replacementFor, setReplacementFor] = useState<string | null>(null);
  const sequence = useRef(0);
  const handledOpenRequest = useRef(0);
  const signature = JSON.stringify([
    companyId,
    actionPlan.uuid,
    purpose,
    actionPlan.status,
    current.effectivenessStatus,
  ]);
  const audioBusy = recorder.state !== 'idle';
  const recordingTime = `${Math.floor(recorder.duration / 60)
    .toString()
    .padStart(2, '0')}:${(recorder.duration % 60).toString().padStart(2, '0')}`;
  const cancelRecording = recorder.cancelRecording;
  const close = useCallback(() => {
    sequence.current++;
    cancelRecording();
    setOpen(false);
    setScopeChoice(false);
    setGroupOpen(false);
    setPlanningRequired(false);
    setBusy(false);
    setGuidance('');
    setSuggestion(null);
    setError('');
    setReplacementFor(null);
  }, [cancelRecording]);
  useEffect(() => {
    close();
    const requests = sequence;
    return () => {
      requests.current++;
      cancelRecording();
    };
  }, [signature, close, cancelRecording]);
  const openAssistant = useCallback(async () => {
    const request = ++sequence.current;
    if (missingPlanning) {
      setPlanningRequired(true);
      return;
    }
    if (!isEffectiveness && !actionPlan.groupingExcluded) {
      try {
        const { data } = await api.post(
          `/v2/companies/${encodeURIComponent(companyId)}/action-plans/group-planning/applications`,
          { source: planningIdentifier(actionPlan.uuid) },
        );
        if (request !== sequence.current) return;
        const available = data.applications.filter(
          (a: { canceled: boolean }) => !a.canceled,
        ).length;
        if (available > 1) {
          setScopeCount(available);
          setScopeChoice(true);
          return;
        }
      } catch {
        /* Existing individual planning remains available when group access is unavailable. */
      }
    }
    if (request === sequence.current) setOpen(true);
  }, [
    missingPlanning,
    isEffectiveness,
    actionPlan.groupingExcluded,
    actionPlan.uuid,
    companyId,
  ]);
  useEffect(() => {
    if (openRequest > handledOpenRequest.current && !disabled) {
      handledOpenRequest.current = openRequest;
      void openAssistant();
    }
  }, [openRequest, disabled, openAssistant]);
  const generate = async () => {
    if (missingPlanning) {
      setOpen(false);
      setPlanningRequired(true);
      return;
    }
    if (busy || audioBusy || disabled || guidance.length > 2000) return;
    const request = ++sequence.current;
    setBusy(true);
    setError('');
    setSuggestion(null);
    setReplacementFor(null);
    try {
      const { data } = await api.post(
        `/v2/companies/${encodeURIComponent(companyId)}/action-plans/${isEffectiveness ? 'effectiveness-suggestion' : 'planning-suggestion'}`,
        {
          workspaceId: actionPlan.uuid.workspaceId,
          riskDataId: actionPlan.uuid.riskDataId,
          recommendationId: actionPlan.uuid.recommendationId,
          ...current,
          additionalGuidance: guidance.trim() || undefined,
        },
      );
      if (request !== sequence.current) return;
      if (
        !data ||
        Object.keys(data).length !== (isEffectiveness ? 3 : 2) ||
        (isEffectiveness &&
          (![
            'NOT_EVALUATED',
            'EFFECTIVE',
            'PARTIALLY_EFFECTIVE',
            'INEFFECTIVE',
            'NOT_APPLICABLE',
          ].includes(data.effectivenessStatus) ||
            !Array.isArray(data.evidenceIds) ||
            !data.evidenceIds.every(
              (id: unknown) => typeof id === 'string',
            ))) ||
        !(
          isEffectiveness
            ? ['effectivenessComment']
            : ['monitoringMethod', 'resultCriteria']
        ).every(
          (key) =>
            typeof data[key] === 'string' &&
            data[key].trim() &&
            data[key].length <= (isEffectiveness ? 4000 : 2000),
        )
      )
        throw Error('Invalid response');
      setSuggestion({
        ...data,
        monitoringMethod: data.monitoringMethod ?? '',
        resultCriteria: data.resultCriteria ?? '',
      });
    } catch (error: unknown) {
      if (request !== sequence.current) return;
      if (
        (error as { response?: { data?: { code?: string } } }).response?.data
          ?.code === 'PLANNING_REQUIRED'
      ) {
        setOpen(false);
        setPlanningRequired(true);
        return;
      }
      const status = (error as { response?: { status?: number } }).response
        ?.status;
      const serverMessage = (
        error as { response?: { data?: { message?: unknown } } }
      ).response?.data?.message;
      const contextMessages = [
        'A estrutura excede o limite desta análise. Nenhum contexto parcial foi enviado.',
        'O contexto excede o limite desta análise. Reduza as descrições antes de tentar novamente.',
        'O planejamento de uma medida cancelada está bloqueado.',
        'Conclua ou cancele a execução antes de verificar a eficácia.',
        'Selecione um status de eficácia compatível com a execução antes de usar a IA.',
        'Medida ou estabelecimento não encontrado nesta empresa.',
        'Medida não encontrada.',
      ];
      setError(
        status === 403
          ? 'Você não tem permissão para gerar esta sugestão.'
          : typeof serverMessage === 'string' &&
              contextMessages.includes(serverMessage)
            ? serverMessage
            : status === 409
              ? 'Já existe uma sugestão em andamento para esta medida. Aguarde a conclusão.'
              : 'Não foi possível gerar uma proposta válida. Os campos atuais foram preservados. Confira o contexto ou tente novamente.',
      );
    } finally {
      if (request === sequence.current) setBusy(false);
    }
  };
  const transcribe = async () => {
    const request = sequence.current;
    const text = await recorder.stopRecording();
    if (request === sequence.current && text?.trim())
      setGuidance((value) =>
        [value.trim(), text.trim()].filter(Boolean).join(' '),
      );
  };
  const apply = () => {
    if (
      !suggestion ||
      busy ||
      audioBusy ||
      disabled ||
      (isEffectiveness && suggestion.effectivenessStatus === 'NOT_EVALUATED')
    )
      return;
    const version = JSON.stringify(current);
    if (
      (isEffectiveness
        ? current.effectivenessComment?.trim()
        : current.monitoringMethod.trim() || current.resultCriteria.trim()) &&
      replacementFor !== version
    ) {
      setReplacementFor(version);
      return;
    }
    onApply(suggestion);
    close();
  };
  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: '8px' }}>
      {groupOpen && (
        <ActionPlanGroupPlanning
          companyId={companyId}
          source={actionPlan.uuid}
          onClose={() => setGroupOpen(false)}
        />
      )}
      <Dialog
        open={scopeChoice}
        onClose={() => setScopeChoice(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '24px',
            m: '16px',
            '& .MuiTypography-root': { color: 'text.primary' },
          },
        }}
      >
        <DialogTitle sx={{ color: 'text.primary' }}>
          Planejar esta aplicação ou o grupo?
        </DialogTitle>
        <DialogContent>
          Esta recomendação possui {scopeCount} aplicações disponíveis para
          planejamento conjunto. Você poderá escolher quais incluir antes de
          gerar.
        </DialogContent>
        <DialogActions sx={{ p: '16px', flexWrap: 'wrap' }}>
          <Button onClick={() => setScopeChoice(false)}>Cancelar</Button>
          <Button
            onClick={() => {
              setScopeChoice(false);
              setOpen(true);
            }}
          >
            Somente esta aplicação
          </Button>
          <Button
            onClick={() => {
              setScopeChoice(false);
              setGroupOpen(true);
            }}
          >
            Planejar em conjunto
          </Button>
        </DialogActions>
      </Dialog>
      <Button
        size="small"
        startIcon={<AutoAwesomeOutlinedIcon />}
        disabled={disabled || busy}
        onClick={openAssistant}
      >
        Sugerir {subject} com IA
      </Button>
      <Dialog
        open={planningRequired}
        onClose={() => setPlanningRequired(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: '24px',
            color: 'text.primary',
            '& .MuiTypography-root': { color: 'text.primary' },
          },
        }}
      >
        <DialogTitle>Planejamento necessário</DialogTitle>
        <DialogContent>
          <Typography>
            Não é possível iniciar a análise de eficácia com IA porque o
            planejamento ainda não foi preenchido e salvo por completo.
          </Typography>
          <Typography sx={{ mt: '12px' }}>
            Defina o método de acompanhamento e os critérios de resultado no
            Planejamento NR-01. Depois, reúna as evidências e retorne à
            verificação de eficácia.
          </Typography>
          {actionPlan.status === ActionPlanStatusEnum.CANCELED && (
            <Alert severity="info" sx={{ mt: '12px' }}>
              O planejamento está bloqueado para medidas canceladas. Revise a
              situação da medida antes de prosseguir.
            </Alert>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            p: '16px',
            gap: '8px',
            '& button': { borderRadius: '999px', textTransform: 'none' },
          }}
        >
          <Button onClick={() => setPlanningRequired(false)}>Voltar</Button>
          {onOpenPlanning &&
            actionPlan.status !== ActionPlanStatusEnum.CANCELED && (
              <Button
                variant="contained"
                onClick={() => {
                  setPlanningRequired(false);
                  onOpenPlanning();
                }}
              >
                Abrir assistente de planejamento
              </Button>
            )}
        </DialogActions>
      </Dialog>
      <Dialog
        open={open}
        onClose={close}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: '24px',
            color: 'text.primary',
            '& .MuiTypography-root': { color: 'text.primary' },
            '& .MuiOutlinedInput-root': {
              borderRadius: '16px',
              color: 'text.primary',
            },
            '& .MuiInputLabel-root, & .MuiFormHelperText-root': {
              color: 'text.secondary',
            },
            '& .MuiButton-root': {
              borderRadius: '999px',
              textTransform: 'none',
            },
          },
        }}
      >
        <DialogTitle>Sugestão de {subject} com IA</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: '12px' }}>
            {isEffectiveness
              ? 'A IA compara os critérios planejados com comentários, fotos da implementação e anexos da seção Evidências. Ela propõe um status e um checklist para sua revisão. Se faltar comprovação, indicará Não avaliada e as pendências.'
              : 'A proposta considera a origem, o risco, a recomendação, as fontes geradoras e a estrutura organizacional salva neste estabelecimento. Revise os textos e valide frequências e metas antes de usar.'}
          </Alert>
          <TextField
            label={
              isEffectiveness
                ? 'Relato e orientações para a verificação'
                : 'Orientações para o planejamento'
            }
            placeholder={
              isEffectiveness
                ? 'Descreva o que foi observado, os registros consultados e os pontos ainda não confirmados.'
                : 'Ex.: priorizar inspeção visual semanal e registro em checklist.'
            }
            value={guidance}
            onChange={(event) => setGuidance(event.target.value)}
            disabled={busy || audioBusy}
            inputProps={{ maxLength: 2000 }}
            multiline
            minRows={2}
            fullWidth
            margin="normal"
            error={guidance.length > 2000}
            helperText={
              guidance.length > 2000
                ? 'Reduza a orientação para até 2000 caracteres.'
                : 'Opcional. Escreva ou grave uma orientação complementar; a transcrição pode ser revisada antes de gerar.'
            }
          />
          {recorder.error && <Alert severity="error">{recorder.error}</Alert>}
          {recorder.state === 'idle' && (
            <Button
              startIcon={<MicNoneIcon />}
              disabled={busy}
              onClick={() => void recorder.startRecording()}
            >
              Gravar orientação por voz
            </Button>
          )}
          {recorder.state === 'recording' && (
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '16px',
                p: '12px',
                mt: '8px',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <Typography
                  component="span"
                  role="status"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: 13,
                  }}
                >
                  <Box
                    component="span"
                    aria-hidden
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: 'error.main',
                      flexShrink: 0,
                    }}
                  />
                  Gravando orientação
                </Typography>
                <Typography
                  component="span"
                  role="timer"
                  aria-label="Tempo de gravação"
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {recordingTime}
                </Typography>
              </Box>
              <Box
                aria-hidden="true"
                sx={(theme) => ({
                  '--color-primary': theme.palette.text.primary,
                  '--color-text-tertiary': theme.palette.text.secondary,
                  minWidth: 0,
                  my: '8px',
                })}
              >
                <AudioWaveform data={recorder.waveformData} isRecording />
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap',
                  justifyContent: 'flex-end',
                }}
              >
                <Button onClick={recorder.cancelRecording}>
                  Cancelar gravação
                </Button>
                <Button variant="outlined" onClick={() => void transcribe()}>
                  Parar e transcrever
                </Button>
              </Box>
            </Box>
          )}
          {recorder.state === 'transcribing' && (
            <Alert severity="info" role="status">
              Transcrevendo orientação…
            </Alert>
          )}
          {busy && (
            <Alert severity="info" role="status">
              Gerando proposta de {subject}…
            </Alert>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          {suggestion && (
            <>
              <Alert severity="info" sx={{ my: '12px' }}>
                {isEffectiveness
                  ? 'Revise o status proposto e as evidências citadas. Aplicar preenche status e comentário; use Salvar Eficácia para gravar. Sem evidências suficientes, a proposta fica Não avaliada e não substitui a avaliação atual.'
                  : 'Revise os itens do checklist. Aplicar preenche apenas os dois campos. Use Salvar Planejamento no formulário para gravar.'}
              </Alert>
              {isEffectiveness ? (
                <>
                  <Alert
                    severity={
                      suggestion.effectivenessStatus === 'NOT_EVALUATED'
                        ? 'warning'
                        : 'info'
                    }
                  >
                    Status sugerido:{' '}
                    {
                      {
                        NOT_EVALUATED:
                          'Não avaliada — evidências insuficientes',
                        EFFECTIVE: 'Eficaz',
                        PARTIALLY_EFFECTIVE: 'Parcialmente eficaz',
                        INEFFECTIVE: 'Ineficaz',
                        NOT_APPLICABLE: 'Não aplicável',
                      }[suggestion.effectivenessStatus || 'NOT_EVALUATED']
                    }
                  </Alert>
                  <TextField
                    label="Resultado/comentário sugerido"
                    value={suggestion.effectivenessComment}
                    multiline
                    minRows={4}
                    fullWidth
                    margin="normal"
                    InputProps={{ readOnly: true }}
                  />
                  <DescriptionTextActions
                    text={suggestion.effectivenessComment || ''}
                    label="resultado da verificação sugerido"
                    contextKey={signature}
                    active={open && !busy && !audioBusy}
                  />
                </>
              ) : (
                <>
                  <TextField
                    label="Forma de acompanhamento sugerida"
                    value={suggestion.monitoringMethod}
                    multiline
                    minRows={3}
                    fullWidth
                    margin="normal"
                    InputProps={{ readOnly: true }}
                  />
                  <DescriptionTextActions
                    text={suggestion.monitoringMethod}
                    label="forma de acompanhamento sugerida"
                    contextKey={signature}
                    active={open && !busy && !audioBusy}
                  />
                  <TextField
                    label="Critério de aferição sugerido"
                    value={suggestion.resultCriteria}
                    multiline
                    minRows={3}
                    fullWidth
                    margin="normal"
                    InputProps={{ readOnly: true }}
                  />
                  <DescriptionTextActions
                    text={suggestion.resultCriteria}
                    label="critério de aferição sugerido"
                    contextKey={signature}
                    active={open && !busy && !audioBusy}
                  />
                </>
              )}
            </>
          )}
          {replacementFor !== null && (
            <Alert severity="warning">
              {isEffectiveness
                ? 'Já existe um comentário de aferição. Confirme sua substituição.'
                : 'Já existe conteúdo no planejamento. Confirme a substituição dos dois campos.'}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ flexWrap: 'wrap', gap: '8px' }}>
          <Button onClick={close}>Cancelar</Button>
          <Button
            onClick={() => void generate()}
            disabled={busy || audioBusy || disabled || guidance.length > 2000}
          >
            {suggestion
              ? 'Gerar nova proposta'
              : error
                ? 'Tentar novamente'
                : 'Gerar proposta'}
          </Button>
          <Button
            variant="contained"
            onClick={apply}
            disabled={
              !suggestion ||
              busy ||
              audioBusy ||
              disabled ||
              (isEffectiveness &&
                suggestion.effectivenessStatus === 'NOT_EVALUATED')
            }
          >
            {replacementFor !== null
              ? 'Confirmar substituição'
              : isEffectiveness
                ? 'Aplicar avaliação'
                : 'Aplicar planejamento'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
