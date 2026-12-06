import { EsocialSetupTimeline } from './EsocialSetupTimeline';
import { useRouter } from 'next/router';
import { ESOCIAL_EVENT_PAGES } from 'core/constants/esocial-navigation.constants';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import { EsocialEventWorkspace } from './EsocialEventWorkspace';
import { esocialContentSx } from './esocial-presentation.styles';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { sstScopeAccessMessage } from './sst-query-state';
import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from 'react-query';
import { Alert, Box, Stack, TextField, Typography } from '@mui/material';
import { sstGet, sstPost, messageOf } from './api';
import { useSstAccess } from './access';
import { OperationalStatusSummary } from './OperationalStatusSummary';
import { SstDateField, useSstDateValidity } from './SstDateField';
import {
  policyDraftKey,
  policyImpactMessage,
  policyPreviewMatches,
  policyReviewError,
  type PolicyPreview,
  type SendingPolicyOverview,
} from './policy-review-model';

const dateLabel = (value: string | null) =>
  value ? value.slice(0, 10).split('-').reverse().join('/') : 'Não configurada';

export function EsocialOverview({
  companyId,
  initialEnvironment = 2,
}: {
  companyId: string;
  initialEnvironment?: 1 | 2;
}) {
  const router = useRouter();
  const eventPage = ESOCIAL_EVENT_PAGES.find(
    (item) => item.id === router.query.event,
  );
  const [declarationRequest, setDeclarationRequest] = useState<{
    companyId: string;
    id: string;
    sequence: number;
  }>();
  const openDeclaration = (id: string) =>
    setDeclarationRequest((current) => ({
      companyId,
      id,
      sequence: (current?.sequence || 0) + 1,
    }));
  const activeDeclarationRequest =
    declarationRequest?.companyId === companyId
      ? declarationRequest
      : undefined;
  const { datesValid, dateFieldValidity } = useSstDateValidity();
  const client = useQueryClient(),
    access = useSstAccess();
  const [from, setFrom] = useState(''),
    [reason, setReason] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [forceReview, setForceReview] = useState(false),
    [inFlightError, setInFlightError] = useState(false),
    [preview, setPreview] = useState<{
      data: PolicyPreview;
      draftKey: string;
    }>();
  const attempt = useRef<{ key: string; operationId: string } | null>(null);
  const policy = useQuery<SendingPolicyOverview>(
    ['sst-policy', companyId],
    () => sstGet(companyId, '/sst-operational/policy'),
    { enabled: access.canRead, retry: false },
  );
  const draft = {
    fromDate: from,
    reason: reason.trim(),
    expectedRevision: policy.data?.policy?.revision || 0,
  };
  const reviewRequired = forceReview || Boolean(policy.data?.reviewRequired);
  const inFlight =
    Boolean(policy.data?.deliverySummary?.inFlight) || inFlightError;
  const matchingPreview = policyPreviewMatches(preview, draft);
  const clearAnalysis = () => {
    setPreview(undefined);
    attempt.current = null;
    setError('');
  };
  const handleError = async (e: any) => {
    const code = e.response?.data?.code;
    setError(policyReviewError(code) || messageOf(e));
    if (policyReviewError(code)) {
      setPreview(undefined);
      attempt.current = null;
      if (code !== 'INITIAL_POLICY_IN_FLIGHT') setForceReview(true);
      if (code === 'INITIAL_POLICY_IN_FLIGHT') setInFlightError(true);
      await policy.refetch();
    }
  };
  const analyze = async () => {
    setBusy(true);
    setError('');
    setPreview(undefined);
    attempt.current = null;
    try {
      const data: PolicyPreview = await sstPost(
        companyId,
        '/sst-operational/policy/preview',
        draft,
      );
      setPreview({ data, draftKey: policyDraftKey(draft) });
    } catch (e) {
      await handleError(e);
    } finally {
      setBusy(false);
    }
  };
  const save = async () => {
    if (reviewRequired && !matchingPreview) return;
    setBusy(true);
    setError('');
    const key = JSON.stringify([
      policyDraftKey(draft),
      preview?.data.previewHash || null,
    ]);
    // A lost response may hide a committed change. Keep the operation identity
    // until the result is known, or the draft/analysis changes.
    if (attempt.current?.key !== key)
      attempt.current = { key, operationId: crypto.randomUUID() };
    try {
      await sstPost(companyId, '/sst-operational/policy', {
        ...draft,
        ...(reviewRequired && {
          operationId: attempt.current.operationId,
          expectedPreviewHash: preview!.data.previewHash,
        }),
      });
      await client.invalidateQueries(['sst-policy', companyId]);
      await client.invalidateQueries(['sst-declarations', companyId]);
      await client.invalidateQueries(['sst-declaration', companyId]);
      setFrom('');
      setReason('');
      setPreview(undefined);
      setForceReview(false);
      setInFlightError(false);
      attempt.current = null;
    } catch (e) {
      await handleError(e);
    } finally {
      setBusy(false);
    }
  };
  const lastScopeDenial = useRef<{ companyId: string; message: string } | null>(
    null,
  );
  const currentScopeDenial = sstScopeAccessMessage(policy.error);
  if (currentScopeDenial)
    lastScopeDenial.current = { companyId, message: currentScopeDenial };
  else if (!policy.isFetching) lastScopeDenial.current = null;
  const scopeAccessMessage =
    currentScopeDenial ||
    (policy.isFetching && lastScopeDenial.current?.companyId === companyId
      ? lastScopeDenial.current.message
      : null);
  if (scopeAccessMessage)
    return (
      <Box sx={{ p: { xs: 8, md: 12 } }}>
        <Stack spacing={8} useFlexGap>
          <Typography color="text.primary" variant="h5">
            Acompanhamento eSocial
          </Typography>
          <Alert severity="warning">{scopeAccessMessage}</Alert>
          <Typography color="text.secondary">
            Nenhuma configuração ou declaração foi alterada. Este bloqueio é de
            acesso à empresa, não de falta de preenchimento do fator de risco.
          </Typography>
          <SActionButton
            sx={{ alignSelf: 'flex-start' }}
            disabled={policy.isFetching}
            onClick={() => policy.refetch()}
          >
            {policy.isFetching
              ? 'Conferindo acesso…'
              : 'Conferir acesso novamente'}
          </SActionButton>
        </Stack>
      </Box>
    );
  if (!access.canRead && access.canReadDeclaration)
    return (
      <Box
        sx={{
          ...esocialContentSx,
          p: { xs: 8, md: 12 },
          color: 'text.primary',
          '& .MuiFormHelperText-root:not(.Mui-error)': {
            color: 'text.secondary',
          },
          '& .MuiFormControlLabel-label': { color: 'text.primary' },
        }}
      >
        <Stack spacing={12} useFlexGap>
          <OperationalStatusSummary companyId={companyId} />
          <EsocialEventWorkspace
            companyId={companyId}
            initialEnvironment={initialEnvironment}
            request={activeDeclarationRequest}
            onOpenDeclaration={openDeclaration}
          />
        </Stack>
      </Box>
    );
  if (!access.canRead)
    return (
      <Alert severity="warning">
        Sem permissão para consultar o acompanhamento eSocial.
      </Alert>
    );
  return (
    <Box
      sx={{
        ...esocialContentSx,
        p: { xs: 8, md: 12 },
        color: 'text.primary',
        '& .MuiFormHelperText-root:not(.Mui-error)': {
          color: 'text.secondary',
        },
        '& .MuiFormControlLabel-label': { color: 'text.primary' },
      }}
    >
      <Stack spacing={12} useFlexGap>
        <Typography color="text.primary" variant="h5">
          {eventPage?.label || 'Acompanhamento eSocial'}
        </Typography>
        {eventPage?.id === 'S-2240' && (
          <Accordion
            disableGutters
            elevation={0}
            sx={{ background: 'transparent', '&:before': { display: 'none' } }}
          >
            <AccordionSummary
              expandIcon={<ChevronRight />}
              sx={{
                flexDirection: 'row-reverse',
                gap: 4,
                '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
                  transform: 'rotate(90deg)',
                },
              }}
            >
              <Typography color="text.primary" fontWeight={600}>
                1. Configuração do início das condições ambientais
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box
                component="section"
                aria-label="Configuração inicial do eSocial"
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '24px',
                  p: { xs: 8, md: 12 },
                }}
              >
                <Stack spacing={8} useFlexGap>
                  <Typography color="text.primary" variant="h6">
                    Enviar condições a partir de
                  </Typography>
                  <Typography color="text.primary">
                    {policy.data?.policy
                      ? `Data configurada: ${dateLabel(policy.data.policy.fromDate)} · revisão ${policy.data.policy.revision}`
                      : 'Informe a data inicial antes de preparar o primeiro envio.'}
                  </Typography>
                  <Typography color="text.primary">
                    O histórico anterior continua disponível. Se já foi enviado
                    por outro software, escolha de quando este sistema deve
                    assumir os envios. Alterar esta data reavalia as pendências;
                    não cria comprovantes de aceitação de outro emissor.
                  </Typography>
                  {access.canConfigure && (
                    <Stack spacing={8} useFlexGap>
                      <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={8}
                        useFlexGap
                        sx={{ alignItems: { md: 'flex-start' } }}
                      >
                        <SstDateField
                          size="small"
                          label="Data inicial de envio"
                          value={from}
                          disabled={busy}
                          onValidityChange={dateFieldValidity('from')}
                          onChange={(value) => {
                            setFrom(value);
                            clearAnalysis();
                          }}
                          sx={{ width: { xs: '100%', md: 220 }, flexShrink: 0 }}
                        />
                        <TextField
                          size="small"
                          label="Motivo da configuração"
                          value={reason}
                          disabled={busy}
                          onChange={(e) => {
                            setReason(e.target.value);
                            clearAnalysis();
                          }}
                          sx={{
                            flex: 1,
                            minWidth: 0,
                            width: { xs: '100%', md: 'auto' },
                          }}
                        />
                        <SActionButton
                          appearance={reviewRequired ? 'glass' : 'brand-heavy'}
                          disabled={
                            busy ||
                            !policy.data ||
                            policy.isError ||
                            inFlight ||
                            !from ||
                            !datesValid ||
                            !reason.trim()
                          }
                          onClick={reviewRequired ? analyze : save}
                          sx={{
                            minHeight: 40,
                            whiteSpace: 'normal',
                            alignSelf: { md: 'center' },
                          }}
                        >
                          {reviewRequired
                            ? 'Consultar impacto'
                            : 'Salvar data inicial'}
                        </SActionButton>
                      </Stack>
                      {inFlight && (
                        <Alert severity="warning">
                          Conclua os envios pendentes antes de alterar a data
                          inicial. Tentativas bloqueadas podem ser retomadas ou
                          canceladas no painel abaixo; resultados incertos
                          precisam ser reconciliados.
                          <SActionButton
                            disabled={busy || policy.isFetching}
                            onClick={async () => {
                              const result = await policy.refetch();
                              if (result.data) setInFlightError(false);
                            }}
                            sx={{
                              display: 'block',
                              mt: 4,
                              whiteSpace: 'normal',
                            }}
                          >
                            Atualizar situação
                          </SActionButton>
                        </Alert>
                      )}
                      {matchingPreview && preview && (
                        <Box
                          role="region"
                          aria-label="Impacto da alteração da data inicial"
                          sx={{
                            p: 8,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: '24px',
                          }}
                        >
                          <Stack spacing={8} useFlexGap>
                            <Typography color="text.primary" variant="h6">
                              Confira a alteração da data inicial
                            </Typography>
                            <Typography color="text.primary">
                              De {dateLabel(preview.data.previousFromDate)} para{' '}
                              {dateLabel(preview.data.fromDate)}
                            </Typography>
                            <Typography color="text.primary">
                              {policyImpactMessage(preview.data.direction)}
                            </Typography>
                            <Alert severity="info">
                              {preview.data.acceptedDeclarations}{' '}
                              {preview.data.acceptedDeclarations === 1
                                ? 'evento aceito'
                                : 'eventos aceitos'}{' '}
                              de {preview.data.acceptedEmployments}{' '}
                              {preview.data.acceptedEmployments === 1
                                ? 'vínculo'
                                : 'vínculos'}{' '}
                              {preview.data.acceptedDeclarations === 1
                                ? 'será preservado'
                                : 'serão preservados'}
                              , incluindo XMLs e recibos. Salvar a data não
                              transmite eventos. Confira as condições na
                              preparação do envio.
                            </Alert>
                            <Stack
                              direction={{ xs: 'column', sm: 'row' }}
                              spacing={8}
                              useFlexGap
                            >
                              <SActionButton
                                appearance="brand-heavy"
                                disabled={busy || inFlight || !datesValid}
                                onClick={save}
                                sx={{
                                  minHeight: 40,
                                  height: 'auto',
                                  whiteSpace: 'normal',
                                }}
                              >
                                Confirmar alteração da data
                              </SActionButton>
                              <SActionButton
                                appearance="brand-light"
                                disabled={busy}
                                onClick={clearAnalysis}
                                sx={{ minHeight: 40 }}
                              >
                                Voltar à edição
                              </SActionButton>
                            </Stack>
                          </Stack>
                        </Box>
                      )}
                    </Stack>
                  )}
                </Stack>
              </Box>
            </AccordionDetails>
          </Accordion>
        )}
        {!eventPage && <EsocialSetupTimeline companyId={companyId} />}
        <EsocialEventWorkspace
          companyId={companyId}
          initialEnvironment={initialEnvironment}
          revision={policy.data?.policy?.revision}
          request={activeDeclarationRequest}
          onOpenDeclaration={openDeclaration}
        />
        {error && <Alert severity="error">{error}</Alert>}
        <Accordion
          disableGutters
          elevation={0}
          sx={{ background: 'transparent', '&:before': { display: 'none' } }}
        >
          <AccordionSummary
            expandIcon={<ChevronRight />}
            sx={{
              flexDirection: 'row-reverse',
              gap: 4,
              '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
                transform: 'rotate(90deg)',
              },
            }}
          >
            <Typography color="text.primary" fontWeight={600}>
              Acompanhamento geral e recibos
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <OperationalStatusSummary companyId={companyId} />
          </AccordionDetails>
        </Accordion>
        {policy.isError && (
          <Alert severity="error">
            Não foi possível consultar o acompanhamento. Recarregue para tentar
            novamente.
          </Alert>
        )}
      </Stack>
    </Box>
  );
}
