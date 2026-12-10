import { useEffect, useState } from 'react';

import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined';
import {
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import { QueryKeyCharacterizationEnum } from '@v2/constants/enums/characterization-query-key.enum';
import {
  DevelopmentPendency,
  DevelopmentPendenciesView,
  fetchDevelopmentPendencies,
  grantDevelopmentWaiver,
  reanalyzeDevelopmentWaivers,
  revokeDevelopmentWaiver,
} from './development-pendencies.api';

const queryKey = (
  scope: string,
  companyId: string,
  workspaceId: string,
  characterizationId: string,
) =>
  [scope, companyId, workspaceId, characterizationId] as const;

const formatWhen = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('pt-BR');
};

const riskNotice = (subject: string) =>
  `Esta dispensa produz efeito somente na etapa de desenvolvimento do ${subject}. Ela não representa aceitação técnica do risco, nem dispensa medidas de prevenção ou obrigações legais.`;

const directRiskNotice = (subject: string) =>
  `Esta dispensa produz efeito somente na etapa de desenvolvimento do ${subject}. Ela registra a decisão técnica de não cadastrar fatores de risco diretamente nesta origem e não declara inexistência de riscos ocupacionais.`;

type PendenciesOperations = {
  load: () => Promise<DevelopmentPendenciesView>;
  grant: (body: {
    target: string;
    riskFactorDataId?: string | null;
    justification?: string;
  }) => Promise<unknown>;
  revoke: (waiverId: string) => Promise<unknown>;
  reanalyze: () => Promise<unknown>;
};

const dialogPaperSx = {
  borderRadius: '24px',
  bgcolor: 'background.paper',
  backgroundImage: 'none',
  color: 'text.primary',
} as const;

const dialogTitleSx = {
  '&&': { color: 'text.primary' },
  fontSize: 18,
  fontWeight: 600,
  lineHeight: 1.4,
} as const;

const sectionTitleSx = {
  '&&': { color: 'text.primary' },
  fontSize: 16,
  fontWeight: 400,
  lineHeight: 1.4,
} as const;

const bodySx = {
  '&&': { color: 'text.primary' },
  fontSize: 14,
  fontWeight: 400,
  lineHeight: 1.45,
} as const;

const supportSx = {
  '&&': { color: 'text.secondary' },
  fontSize: 13,
  fontWeight: 400,
  lineHeight: 1.45,
} as const;

const cardSx = {
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '16px',
  bgcolor: 'background.box',
  color: 'text.primary',
  p: 8,
} as const;

const justificationFieldSx = {
  '& .MuiInputLabel-root': { color: 'text.secondary' },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiInputBase-input, & .MuiInputBase-inputMultiline': {
    color: 'text.primary',
  },
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    color: 'text.primary',
    bgcolor: 'background.paper',
  },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
  '& .MuiFormHelperText-root.Mui-error': {
    '&&': { color: 'error.main' },
  },
} as const;

export const CharacterizationDevelopmentPendenciesDialog = ({
  open,
  row,
  companyId,
  workspaceId,
  onClose,
  onResolve,
  subject = 'elemento',
  queryScope = 'characterization-development-pendencies',
  operations,
  onChanged,
}: {
  open: boolean;
  row: { id: string } | null;
  companyId: string;
  workspaceId: string;
  onClose: () => void;
  onResolve: (pendency: DevelopmentPendency) => void;
  subject?: string;
  queryScope?: string;
  operations?: PendenciesOperations;
  onChanged?: () => void;
}) => {
  const queryClient = useQueryClient();
  const characterizationId = row?.id || '';
  const api: PendenciesOperations = operations ?? {
    load: () => fetchDevelopmentPendencies(companyId, workspaceId, characterizationId),
    grant: (body) => grantDevelopmentWaiver(companyId, workspaceId, characterizationId, body),
    revoke: (waiverId) => revokeDevelopmentWaiver(companyId, workspaceId, characterizationId, waiverId),
    reanalyze: () => reanalyzeDevelopmentWaivers(companyId, workspaceId, characterizationId),
  };
  const enabled = open && !!companyId && !!workspaceId && !!characterizationId;
  const [draft, setDraft] = useState<{ key: string; justification: string } | null>(
    null,
  );
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(null);
    setError('');
    setShowHistory(false);
  }, [characterizationId, open]);

  const pendencies = useQuery({
    queryKey: queryKey(queryScope, companyId, workspaceId, characterizationId),
    queryFn: () => api.load(),
    enabled,
  });

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: [QueryKeyCharacterizationEnum.CHARACTERIZATIONS, companyId],
      }),
      queryClient.invalidateQueries({
        queryKey: queryKey(queryScope, companyId, workspaceId, characterizationId),
      }),
    ]);
    onChanged?.();
  };

  const grant = useMutation({
    mutationFn: (body: {
      target: string;
      riskFactorDataId?: string | null;
      justification?: string;
    }) => api.grant(body),
    onSuccess: async () => {
      setDraft(null);
      setError('');
      await refresh();
    },
    onError: () => setError('Não foi possível dispensar a pendência.'),
  });

  const revoke = useMutation({
    mutationFn: (waiverId: string) => api.revoke(waiverId),
    onSuccess: async () => {
      setError('');
      await refresh();
    },
    onError: () => setError('Não foi possível revogar a dispensa.'),
  });

  const view = pendencies.data;
  const busy = grant.isPending || revoke.isPending;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{ sx: dialogPaperSx }}
    >
      <DialogTitle sx={dialogTitleSx}>Pendências da etapa automática</DialogTitle>
      <DialogContent sx={{ color: 'text.primary' }}>
        {pendencies.isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={28} />
          </Box>
        ) : null}
        {pendencies.isError ? (
          <Typography sx={{ ...bodySx, '&&': { color: 'error.main' } }}>
            Não foi possível carregar as pendências deste {subject}.
          </Typography>
        ) : null}
        {view ? (
          <SFlex direction="column" gap={8}>
            <Typography sx={supportSx}>
              {view.manualStagePrevails
                ? `A etapa personalizada “${view.manualStageName || 'selecionada'}” prevalece. A etapa automática, se as dispensas vigentes forem consideradas, seria ${view.automaticStage.label}.`
                : `Etapa automática: ${view.automaticStage.label}${view.waiverCaveat ? ' — com ressalva' : ''}.`}
            </Typography>

            <Typography sx={sectionTitleSx}>Pendências identificadas</Typography>
            {view.openPendencies.length === 0 ? (
              <Typography sx={supportSx}>Nenhuma pendência em aberto.</Typography>
            ) : (
              view.openPendencies.map((pendency) => {
                const key = `${pendency.target}:${pendency.riskFactorDataId ?? ''}`;
                const editing = draft?.key === key;
                const justificationMissing =
                  editing &&
                  pendency.justificationRequired &&
                  !draft?.justification.trim();
                return (
                  <Box key={key} sx={cardSx}>
                    <SFlex justify="space-between" align="center" gap={6}>
                      <Box>
                        <Typography sx={bodySx}>{pendency.label}</Typography>
                        {pendency.target === 'DIRECT_RISK_REGISTRATION' ? (
                          <Typography sx={supportSx}>
                            Riscos já contemplados em outras origens continuam válidos.
                          </Typography>
                        ) : null}
                      </Box>
                      <SFlex gap={4}>
                        <SActionButton
                          appearance="brand-light"
                          size="small"
                          onClick={() => onResolve(pendency)}
                        >
                          Resolver
                        </SActionButton>
                        <SActionButton
                          appearance="glass"
                          size="small"
                          onClick={() =>
                            setDraft(editing ? null : { key, justification: '' })
                          }
                        >
                          Ignorar pendência
                        </SActionButton>
                      </SFlex>
                    </SFlex>
                    {editing ? (
                      <SFlex direction="column" gap={6} mt={8}>
                        {pendency.justificationRequired ? (
                          <Typography sx={supportSx}>
                            {pendency.target === 'DIRECT_RISK_REGISTRATION'
                              ? directRiskNotice(subject)
                              : riskNotice(subject)}
                          </Typography>
                        ) : null}
                        <TextField
                          label={
                            pendency.justificationRequired
                              ? 'Justificativa'
                              : 'Justificativa (opcional)'
                          }
                          value={draft.justification}
                          onChange={(event) =>
                            setDraft({ key, justification: event.target.value })
                          }
                          size="small"
                          multiline
                          minRows={2}
                          required={pendency.justificationRequired}
                          error={justificationMissing}
                          helperText={
                            justificationMissing
                              ? 'Informe a justificativa para dispensar esta pendência'
                              : ' '
                          }
                          sx={justificationFieldSx}
                        />
                        <SFlex gap={4} justify="flex-end">
                          <SActionButton
                            appearance="brand-light"
                            size="small"
                            onClick={() => setDraft(null)}
                          >
                            Cancelar
                          </SActionButton>
                          <SActionButton
                            appearance="brand-heavy"
                            size="small"
                            loading={grant.isPending}
                            disabled={justificationMissing}
                            onClick={() => {
                              if (justificationMissing) return;
                              grant.mutate({
                                target: pendency.target,
                                riskFactorDataId: pendency.riskFactorDataId,
                                justification: draft.justification,
                              });
                            }}
                          >
                            Confirmar dispensa
                          </SActionButton>
                        </SFlex>
                      </SFlex>
                    ) : null}
                  </Box>
                );
              })
            )}

            <Typography sx={sectionTitleSx}>Pendências dispensadas</Typography>
            {view.activeWaivers.length === 0 ? (
              <Typography sx={supportSx}>Nenhuma dispensa vigente.</Typography>
            ) : (
              view.activeWaivers.map((waiver) => (
                <Box key={waiver.id} sx={cardSx}>
                  <SFlex justify="space-between" align="flex-start" gap={6}>
                    <Box>
                      <Typography sx={bodySx}>{waiver.label}</Typography>
                      {waiver.justification ? (
                        <Typography sx={{ ...supportSx, mt: 2 }}>
                          {waiver.justification}
                        </Typography>
                      ) : null}
                      <Typography sx={{ ...supportSx, mt: 2 }}>
                        {waiver.grantedByName}
                        {waiver.grantedAt ? ` · ${formatWhen(waiver.grantedAt)}` : ''}
                      </Typography>
                    </Box>
                    <SActionButton
                      appearance="brand-light"
                      size="small"
                      disabled={busy}
                      onClick={() => revoke.mutate(waiver.id)}
                    >
                      Revogar dispensa
                    </SActionButton>
                  </SFlex>
                </Box>
              ))
            )}

            <SActionButton
              appearance="glass"
              size="small"
              onClick={() => setShowHistory((current) => !current)}
            >
              {showHistory ? 'Ocultar histórico' : 'Histórico de dispensas'}
            </SActionButton>
            {showHistory
              ? view.history.map((waiver) => (
                  <Typography key={waiver.id} sx={supportSx}>
                    <Box component="span" sx={{ '&&': { color: 'text.primary' } }}>
                      {waiver.label}
                    </Box>
                    {' — '}
                    {waiver.status === 'REVOKED' ? 'revogada' : 'invalidada'}
                    {waiver.revokedByName ? ` por ${waiver.revokedByName}` : ''}
                    {waiver.invalidatedAt
                      ? ` em ${formatWhen(waiver.invalidatedAt)}`
                      : waiver.revokedAt
                        ? ` em ${formatWhen(waiver.revokedAt)}`
                        : ''}
                    . Uma dispensa encerrada não volta a vigorar sozinha.
                  </Typography>
                ))
              : null}
            {view.history.length === 0 && showHistory ? (
              <Typography sx={supportSx}>
                Nenhuma dispensa revogada ou invalidada.
              </Typography>
            ) : null}
            {error ? (
              <Typography sx={{ ...bodySx, '&&': { color: 'error.main' } }}>
                {error}
              </Typography>
            ) : null}
          </SFlex>
        ) : null}
        <SModalButtons>
          <SActionButton appearance="glass" onClick={onClose} disabled={busy}>
            Fechar
          </SActionButton>
        </SModalButtons>
      </DialogContent>
    </Dialog>
  );
};

export const CharacterizationReanalyzeDialog = ({
  open,
  row,
  companyId,
  workspaceId,
  onClose,
  subject = 'elemento',
  reanalyzeRequest,
  onChanged,
}: {
  open: boolean;
  row: { id: string; stageSource?: 'MANUAL' | 'AUTOMATIC' } | null;
  companyId: string;
  workspaceId: string;
  onClose: () => void;
  subject?: string;
  reanalyzeRequest?: () => Promise<unknown>;
  onChanged?: () => void;
}) => {
  const queryClient = useQueryClient();
  const [error, setError] = useState('');
  const manual = row?.stageSource === 'MANUAL';
  const reanalyze = useMutation({
    mutationFn: () =>
      reanalyzeRequest
        ? reanalyzeRequest()
        : reanalyzeDevelopmentWaivers(companyId, workspaceId, row?.id || ''),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [QueryKeyCharacterizationEnum.CHARACTERIZATIONS, companyId],
      });
      onChanged?.();
      setError('');
      onClose();
    },
    onError: () => setError(`Não foi possível reanalisar o ${subject}.`),
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: dialogPaperSx }}
    >
      <DialogTitle sx={dialogTitleSx}>Reanalisar etapa automática</DialogTitle>
      <DialogContent sx={{ color: 'text.primary' }}>
        <SFlex direction="column" gap={8}>
          <Typography sx={bodySx}>
            As dispensas vigentes deste {subject} serão revogadas e a etapa
            automática voltará a usar somente os dados reais. O conteúdo, os
            riscos e as recomendações não serão alterados.
          </Typography>
          {manual ? (
            <Typography sx={bodySx}>
              <WarningAmberOutlined
                sx={{
                  fontSize: 16,
                  verticalAlign: 'text-bottom',
                  mr: 2,
                  color: (theme) =>
                    theme.palette.mode === 'dark'
                      ? theme.palette.warning.light
                      : theme.palette.warning.dark,
                }}
              />
              A etapa personalizada continuará prevalecendo até que a opção
              Etapa automática seja selecionada.
            </Typography>
          ) : null}
          {error ? (
            <Typography sx={{ ...bodySx, '&&': { color: 'error.main' } }}>
              {error}
            </Typography>
          ) : null}
        </SFlex>
        <SModalButtons>
          <SActionButton
            appearance="brand-light"
            onClick={onClose}
            disabled={reanalyze.isPending}
          >
            Cancelar
          </SActionButton>
          <SActionButton
            appearance="brand-heavy"
            loading={reanalyze.isPending}
            onClick={() => reanalyze.mutate()}
          >
            Confirmar reanálise
          </SActionButton>
        </SModalButtons>
      </DialogContent>
    </Dialog>
  );
};
