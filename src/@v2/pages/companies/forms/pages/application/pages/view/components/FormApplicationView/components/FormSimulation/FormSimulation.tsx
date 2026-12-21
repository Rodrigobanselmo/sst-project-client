import {
  Alert,
  Box,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarAccordion } from '@v2/components/organisms/SToolbarAccordion/SToolbarAccordion';
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFetch } from '@v2/hooks/api/useFetch';
import { api } from 'core/services/apiClient';
import {
  FormApplicationReadPublicModel,
  IFormApplicationReadPublicModel,
} from '@v2/models/form/models/form-application/form-application-read-public.model';
import { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';
import { PublicFormAnswerPage } from '../../../../../public/answer/form-public-answer.page';
import { PublicFormLoginPage } from '../../../../../public/login/form-public-login.page';
import type { FormSimulationExperience } from '../../../../../public/answer/form-simulation.types';
import {
  bannerPrivacyText,
  resolvedCampaignBannerTexts,
} from '../FormCampaignBanner/campaignBannerContent';

function formatDuration(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}min ${String(seconds % 60).padStart(2, '0')}s`;
}
type SimulationData = {
  data: IFormApplicationReadPublicModel;
  options: FormSimulationExperience['options'];
  requiresIdentification: boolean;
};

export function FormSimulation({
  application,
  companyId,
  scopeCommands,
}: {
  application: FormApplicationReadModel;
  companyId: string;
  scopeCommands?: ReactNode;
}) {
  const query = useFetch<SimulationData>({
    queryKey: ['form-simulation', companyId, application.id],
    queryFn: async () =>
      (
        await api.get<SimulationData>(
          `/v2/companies/${companyId}/forms/applications/${application.id}/simulation`,
        )
      ).data,
    refetchOnMount: true,
  });
  const [phase, setPhase] = useState<
    'idle' | 'intro' | 'login' | 'answer' | 'done'
  >('idle');
  const [run, setRun] = useState(0);
  const startedAt = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [activeSeconds, setActiveSeconds] = useState<number>();
  const complete = useCallback((seconds: number) => {
    setElapsed(
      startedAt.current == null ? 0 : performance.now() - startedAt.current,
    );
    setActiveSeconds(seconds);
    setPhase('done');
  }, []);
  useEffect(() => {
    if (phase === 'idle' || phase === 'done') return;
    const interval = window.setInterval(
      () =>
        setElapsed(
          startedAt.current == null ? 0 : performance.now() - startedAt.current,
        ),
      1000,
    );
    return () => window.clearInterval(interval);
  }, [phase]);
  const experience = useMemo<FormSimulationExperience | undefined>(
    () =>
      query.data
        ? {
            data: new FormApplicationReadPublicModel(query.data.data),
            options: query.data.options,
            onComplete: complete,
          }
        : undefined,
    [query.data, complete],
  );
  const banner = resolvedCampaignBannerTexts(application);
  const restart = () => {
    setPhase('idle');
    setRun((n) => n + 1);
    startedAt.current = null;
    setElapsed(0);
    setActiveSeconds(undefined);
  };
  if (query.isLoading)
    return (
      <CircularProgress aria-label="Carregando questionário do simulado" />
    );
  if (query.isError || !experience)
    return (
      <Alert
        severity="error"
        action={
          <SActionButton onClick={() => void query.refetch()}>Tentar novamente</SActionButton>
        }
      >
        Não foi possível carregar o questionário para o simulado.
      </Alert>
    );
  return (
    <SToolbarAccordion
      title="Simulado do participante"
      icon={<PlayCircleOutlineIcon sx={{ fontSize: 24 }} />}
      commands={
        <Stack direction="row" spacing={4} alignItems="center">
          {scopeCommands}
          {scopeCommands && <Box role="separator" aria-orientation="vertical" sx={{ height: 24, borderLeft: 1, borderColor: 'text.secondary', mx: 3, flexShrink: 0 }} />}
          <Typography
            role="timer"
            aria-label="Tempo total do simulado"
            sx={{ fontVariantNumeric: 'tabular-nums', color: 'text.primary', whiteSpace: 'nowrap' }}
          >
            {formatDuration(elapsed)}
          </Typography>
          <Box role="separator" aria-orientation="vertical" sx={{ height: 24, borderLeft: 1, borderColor: 'text.secondary', mx: 3, flexShrink: 0 }} />
          {phase === 'idle' ? (
            <SActionButton appearance="command" size="small" startIcon={<PlayCircleOutlineIcon sx={{ fontSize: 18 }} />}
              onClick={() => {
                startedAt.current = performance.now();
                setPhase('intro');
              }}>
              Iniciar simulado
            </SActionButton>
          ) : (
            <SActionButton appearance="command" size="small" startIcon={<RestartAltIcon sx={{ fontSize: 18 }} />} onClick={restart}>
              Reiniciar simulado
            </SActionButton>
          )}
        </Stack>
      }
    >
    <Stack spacing={6} sx={{ px: 6, pt: 6, pb: 8, minWidth: 0 }}>
      <Typography color="text.secondary">
        Experimente todas as etapas do questionário desta campanha.
      </Typography>
      <Alert severity="info">
        Ambiente simulado: suas escolhas ficam apenas nesta tela. Não criam
        participação, respostas ou estatísticas na campanha. A contagem começa
        ao iniciar o simulado.
      </Alert>
      {phase === 'idle' && (
        <Box
          sx={{
            p: 8,
            border: 1,
            borderColor: 'divider',
            borderRadius: '24px',
            '& .MuiTypography-root': { color: 'inherit' },
          }}
        >
          <Typography fontWeight={600} color="inherit" sx={{ mb: 4 }}>
            {application.name}
          </Typography>
          <Typography sx={{ mb: 6 }}>
            Você verá o convite e as orientações da campanha,{' '}
            {query.data?.requiresIdentification
              ? 'o acesso com identificação fictícia, '
              : ''}
            as perguntas, suas alternativas e a conclusão. Os campos
            obrigatórios e a navegação seguem o formulário real.
          </Typography>

        </Box>
      )}
      {phase === 'intro' && (
        <Box
          sx={{
            p: 8,
            bgcolor: 'background.paper',
            color: 'text.main',
            borderRadius: '24px',
            '& .MuiTypography-root': { color: 'inherit' },
          }}
        >
          <Typography variant="h5" fontWeight={700} sx={{ mb: 6 }}>
            {application.name}
          </Typography>
          <Typography sx={{ whiteSpace: 'pre-line', mb: 6 }}>
            {banner.intro}
          </Typography>
          <Typography fontWeight={700}>Por que participar?</Typography>
          <Typography sx={{ whiteSpace: 'pre-line', mb: 6 }}>
            {banner.why}
          </Typography>
          <Typography fontWeight={700}>Privacidade</Typography>
          <Typography sx={{ mb: 6 }}>
            {bannerPrivacyText(application)}
          </Typography>
          <Typography sx={{ whiteSpace: 'pre-line', mb: 6 }}>
            {banner.contact}
          </Typography>
          <SActionButton
            appearance="brand-heavy"
            onClick={() =>
              setPhase(query.data?.requiresIdentification ? 'login' : 'answer')
            }
          >
            Acessar formulário no simulado
          </SActionButton>
        </Box>
      )}
      {phase === 'login' && (
        <Box sx={{ borderRadius: '24px', overflow: 'hidden' }}>
          <PublicFormLoginPage
            key={run}
            simulation={{ onContinue: () => setPhase('answer') }}
          />
        </Box>
      )}
      {(phase === 'answer' || phase === 'done') && (
        <Box sx={{ borderRadius: '24px', overflow: 'hidden' }}>
          <PublicFormAnswerPage key={run} simulation={experience} />
        </Box>
      )}
      {phase === 'done' && (
        <Alert severity="success">
          Simulado concluído em {formatDuration(elapsed)}. Tempo ativo de
          preenchimento: {formatDuration((activeSeconds || 0) * 1000)}. O tempo
          total inclui as orientações e o acesso; o tempo ativo segue o contador
          do formulário real, que desconsidera inatividade. Nenhuma resposta foi
          enviada.
        </Alert>
      )}
    </Stack>
    </SToolbarAccordion>
  );
}
