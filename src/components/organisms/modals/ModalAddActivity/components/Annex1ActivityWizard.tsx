import { periculosidadeActivityPresentation } from 'core/utils/periculosidade-presentation';
import { assessmentFinalButtons } from '@v2/features/sst-operational/assessment-final-buttons';
import { isRadiationReviewRisk, radiationReviewContext, radiationReviewAccepted, radiationConditionsForReview } from 'core/utils/radiation-review';
import { RADIATION_BASIS_TEMPLATE } from 'core/utils/radiation-conditions';
import { Sumula364Tooltip } from '@v2/features/sst-operational/Sumula364Tooltip';
import { CltLiteralTooltip } from '@v2/features/sst-operational/CltLiteralTooltip';
import { isAnnex6Risk, annex6ReviewContext, annex6ReviewAccepted } from 'core/utils/annex6-review';
import { isAnnex5Risk, annex5ReviewContext, annex5ReviewAccepted } from 'core/utils/annex5-review';
import { isAnnex4Risk, annex4ReviewContext, annex4ReviewAccepted, annex4Conditions } from 'core/utils/annex4-review';
import { isAnnex3Risk, annex3ReviewContext, annex3ReviewAccepted } from 'core/utils/annex3-review';
import { isAnnex2Risk, annex2ReviewContext, annex2ReviewAccepted } from 'core/utils/annex2-review';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
  Tooltip,
} from '@mui/material';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import { api } from 'core/services/apiClient';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import {
  annex1ReviewAccepted,
  annex1ReviewContext,
} from 'core/utils/annex1-review';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { IUseModalActivity } from '../hooks/useModalAddActivity';
import { ActivityForm } from './ActivityForm';
import { Annex13Timeline, Annex13SubTimeline } from './Annex13Timeline';
import { Annex13Substep, annex13OpeningTarget } from './annex13-substeps';
import { activityPresentation } from './ActivityForm/activity-presentation';

const explosivesConditionKeys = [
  'explosivesStorageConditions',
  'explosivesTransportConditions',
  'explosivesPrimingConditions',
  'explosivesLoadingConditions',
  'explosivesOperationConditions',
];
const basisTemplate =
  'Adoto posicionamento técnico próprio para o cenário caracterizado, considerando a atividade, a fonte geradora, o mecanismo do evento e os controles existentes. Fundamento a conclusão a seguir, reconhecendo eventual divergência dos critérios legais e jurisprudenciais.';
export function Annex1ActivityWizard(props: IUseModalActivity) {
  const annex2 = isAnnex2Risk(props.data.risk);
  const annex3 = isAnnex3Risk(props.data.risk);
  const radiation = isRadiationReviewRisk(props.data.risk);
  const annex6 = isAnnex6Risk(props.data.risk);
  const annex5 = isAnnex5Risk(props.data.risk);
  const annex4 = isAnnex4Risk(props.data.risk);
  const annex = radiation ? '(*)' : annex6 ? 'VI' : annex5 ? 'V' : annex4 ? 'IV' : annex3 ? 'III' : annex2 ? 'II' : 'I';
  const reviewKey = radiation ? 'radiationReview' : annex6 ? 'annex6Review' : annex5 ? 'annex5Review' : annex4 ? 'annex4Review' : annex3 ? 'annex3Review' : annex2 ? 'annex2Review' : 'annex1Review';
  const previewRoute = radiation ? 'radiation-preview' : annex6 ? 'annex6-preview' : annex5 ? 'annex5-preview' : annex4 ? 'annex4-preview' : annex3 ? 'annex3-preview' : annex2 ? 'annex2-preview' : 'annex1-preview';
  const saveId = radiation ? 'radiation-save-evaluation' : annex6 ? 'annex6-save-evaluation' : annex5 ? 'annex5-save-evaluation' : annex4 ? 'annex4-save-evaluation' : annex3 ? 'annex3-save-evaluation' : annex2 ? 'annex2-save-evaluation' : 'annex1-save-evaluation';
  const conditionKeys = radiation ? ['radiationConditions'] : annex6 ? ['trafficAgentConditions'] : annex5 ? ['motorcycleConditions'] : annex4 ? ['electricityConditions'] : annex3 ? ['robberyConditions'] : annex2 ? ['flammablesConditions'] : explosivesConditionKeys;
  const value = props.watch();
  const { companyId } = useGetCompanyId();
  const router = useRouter();
  const workspaceId = router.query.tabWorkspaceId || router.query.workspaceId;
  const row = {
    ...props.data.occupationalRiskData,
    exposure: props.data.exposure,
    activities: value,
  };
  const choice = value.periculosidadeInterpretation || {
    version: 1,
    mode: 'TST_364',
    considerSumula364: true,
  };
  const draft = {
    realActivity: value.realActivity || '',
    activities: value.activities || [],
    periculosidadeInterpretation: choice,
    ...Object.fromEntries(
      conditionKeys
        .filter((k) => value[k] !== undefined)
        .map((k) => [k, radiation && k === 'radiationConditions' ? radiationConditionsForReview(value) : annex4 && k === 'electricityConditions' ? annex4Conditions(value) : value[k]]),
    ),
  };
  const query = useQuery<any>(
    [
      previewRoute,
      companyId,
      workspaceId,
      row.id,
      JSON.stringify(draft),
      row.exposure,
    ],
    async ({ signal }) =>
      (
        await api.post(
          `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/${previewRoute}`,
          { activities: draft, exposure: row.exposure || null },
          { params: { workspaceId }, signal },
        )
      ).data,
    {
      enabled:
        !!companyId && !!workspaceId && !!row.id && !!row.riskFactorGroupDataId,
      retry: false,
      keepPreviousData: false,
    },
  );
  const preview = query.data;
  const resolved =
    !query.isFetching &&
    [
      'ACTIVITY_CHARACTERIZED',
      'ACTIVITY_NOT_CHARACTERIZED',
      'PROFESSIONAL_OPINION',
    ].includes(preview?.status) && (!(annex4 || annex5 || annex6 || radiation) || !preview?.pending?.length) && (!annex5 || props.motorcycleDateValid) && (!annex6 || props.trafficAgentDateValid) && (!radiation || props.radiationDateValid);
  const context = (radiation ? radiationReviewContext : annex6 ? annex6ReviewContext : annex5 ? annex5ReviewContext : annex4 ? annex4ReviewContext : annex3 ? annex3ReviewContext : annex2 ? annex2ReviewContext : annex1ReviewContext)(props.data.risk, row);
  const accepted = (radiation ? radiationReviewAccepted : annex6 ? annex6ReviewAccepted : annex5 ? annex5ReviewAccepted : annex4 ? annex4ReviewAccepted : annex3 ? annex3ReviewAccepted : annex2 ? annex2ReviewAccepted : annex1ReviewAccepted)(props.data.risk, row);
  const [step, setStep] = useState(0);
  const [sub, setSub] = useState<Record<number, string>>({});
  const [notice, setNotice] = useState('');
  const [aiPending, setAiPending] = useState(false);
  const [hypothesisPending, setHypothesisPending] = useState(false);
  const opening = useRef(false);
  const scroll = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const initial = useRef<any>(null);
  if (
    !initial.current &&
    Array.isArray(value.activities) &&
    typeof value.realActivity === 'string'
  )
    initial.current = JSON.parse(JSON.stringify(value));
  const done = (v: unknown): 'complete' | 'pending' =>
    v ? 'complete' : 'pending';
  const sections: Annex13Substep[][] = [
    [
      {
        id: 'activity',
        title: 'Descrever atividade',
        state: done(value.realActivity?.trim()),
        help: 'Descreva o trabalho executado e as condições observadas.',
      },
      {
        id: 'suggestion',
        title: 'Apoio da IA',
        state: aiPending ? 'pending' : 'optional',
        help: 'Gere, revise e use ou ignore a sugestão, se necessário.',
      },
    ],
    [
      {
        id: 'selection',
        title: 'Selecionar hipótese',
        state: done(value.activities?.length),
        help: `Selecione a operação do Anexo ${annex} correspondente à atividade.`,
      },
      {
        id: 'hypothesis-ai',
        title: 'Apoio da IA',
        state: hypothesisPending ? 'pending' : 'optional',
        help: 'Revise e decida sobre a sugestão antes de prosseguir.',
      },
      {
        id: 'references',
        title: 'Consultar referências',
        state: 'complete',
        statusLabel: 'Disponíveis',
        help: 'Referências das hipóteses selecionadas; consulta opcional.',
      },
    ],
    [
      {
        id: 'conditions',
        title: 'Condições específicas',
        state: done(resolved),
        help: radiation ? 'Confira a data de referência, a atividade, a fonte ionizante, a área de risco e as condições de cada hipótese, inclusive raios X móveis quando aplicável.' : annex6 ? 'Confira a data de referência, a condição profissional de agente, a exposição a acidentes ou violências, a relação jurídica e sua aplicabilidade.' : annex5 ? 'Confira a data de referência, o veículo, o deslocamento laboral, as vias e as exclusões específicas de utilização de motocicletas.' : annex4 ? 'Confira tensão, corrente, energização, proximidade, baixa tensão e condições do SEP conforme as hipóteses selecionadas.' : annex3 ? 'Confira atividade profissional de segurança, exposição à violência, vínculo, condição de enquadramento e requisitos específicos da operação.' : annex2 ? 'Confira material, operação, participação, área de risco, transporte e exclusões de embalagens quando aplicáveis.' : 'Confira participação, condição dos explosivos e área de risco quando aplicável.',
      },
      {
        id: 'criterion',
        title: 'Frequência e critério',
        state: done(
          row.exposure &&
            (choice.mode !== 'PROFESSIONAL' ||
              choice.professionalBasis?.trim()?.length >= 30),
        ),
        help: 'Confira a frequência da caracterização e o critério da conclusão.',
      },
      {
        id: 'consent',
        title: 'Confirmação profissional',
        state: done(accepted && resolved),
        help: 'Revise e adote a avaliação. Mudanças no cenário exigem novo aceite.',
      },
    ],
    [
      {
        id: 'conclusion',
        title: 'Resultado e fundamentação',
        state: done(accepted && resolved),
        help: 'Confira a conclusão adotada para Diagnósticos e relatório.',
      },
      {
        id: 'saving',
        title: 'Conferir e salvar',
        state: 'complete',
        help: 'Confira as alterações antes de salvar no rodapé.',
      },
    ],
  ];
  const active =
    sections[step].find((s) => s.id === sub[step]) || sections[step][0];
  useEffect(() => {
    if (
      opening.current ||
      !Array.isArray(value.activities) ||
      query.isLoading ||
      query.isFetching
    )
      return;
    opening.current = true;
    const target = annex13OpeningTarget(sections);
    setStep(target.step);
    setSub({ [target.step]: target.id });
  }, [query.isLoading, query.isFetching, value.activities]);
  useEffect(() => {
    if (value[reviewKey]?.accepted && !accepted)
      props.setValue(
        reviewKey,
        { version: 1, accepted: false, context: '' },
        { shouldDirty: true },
      );
  }, [accepted, context]);
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    heading.current?.focus();
  }, [step, active.id]);
  const select = (id: string) => setSub((p) => ({ ...p, [step]: id }));
  const move = (next: number) => {
    if (next > step) {
      const pending = sections
        .slice(0, next)
        .flatMap((ss, i) =>
          ss
            .filter((s) => s.state === 'pending')
            .map((s) => ({ step: i, id: s.id })),
        );
      if (pending.length) {
        setStep(pending[0].step);
        setSub((p) => ({ ...p, [pending[0].step]: pending[0].id }));
        setNotice('Resolva a primeira pendência antes de avançar.');
        return;
      }
    }
    setNotice('');
    setStep(next);
  };
  const changeChoice = (next: any) =>
    props.setValue(
      'periculosidadeInterpretation',
      { ...choice, ...next },
      { shouldDirty: true },
    );
  const buttons: IModalButton[] = [
    { text: 'Cancelar', type: 'button', onClick: props.onCloseUnsaved },
    ...(step > 0
      ? [
          {
            text: 'Voltar',
            type: 'button' as const,
            arrowBack: true,
            onClick: () => {
              const i = sections[step].findIndex((s) => s.id === active.id);
              i > 0 ? select(sections[step][i - 1].id) : move(step - 1);
            },
          },
        ]
      : []),
    step < 3
      ? {
          text: 'Avançar',
          type: 'button',
          arrowNext: true,
          onClick: (event) => {
            event.preventDefault();
            const i = sections[step].findIndex((s) => s.id === active.id);
            const next = sections[step]
              .slice(i + 1)
              .find((s) => ['pending', 'complete'].includes(s.state));
            next ? select(next.id) : move(step + 1);
          },
        }
      : props.isDirty
        ? {
            text: 'Salvar avaliação',
            id: saveId,
            type: 'submit',
            disabled: !accepted || !resolved,
          }
        : {
            text: 'Concluir revisão e sair',
            type: 'button',
            onClick: () => props.onClose(),
          },
  ];
  const changes = [
    'realActivity',
    'activities',
    ...conditionKeys,
    'periculosidadeInterpretation',
    reviewKey,
  ].filter(
    (k) => JSON.stringify(value[k]) !== JSON.stringify(initial.current?.[k]),
  );
  return (
    <SModalPaper
      p={8}
      center
      component="form"
      aria-label={`Avaliação de periculosidade do Anexo ${annex}`}
      sx={{
        width: 'min(1120px, calc(100vw - 24px))',
        maxHeight: 'calc(100dvh - 24px)',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        color: 'text.primary',
      }}
      onSubmit={(e) => {
        e.preventDefault();
        const submitter = (e.nativeEvent as SubmitEvent).submitter;
        if (submitter?.id !== saveId || step !== 3) {
          if (step < 3) move(step + 1);
          return;
        }
        if (!accepted || !resolved || aiPending || hypothesisPending) {
          setNotice(
            'Resolva as pendências e confirme o aceite para o cenário atual.',
          );
          move(3);
          return;
        }
        if (step !== 3) {
          move(3);
          return;
        }
        void props.handleSubmit(props.onSubmit as any)(e);
      }}
    >
      <SModalHeader
        title={`Periculosidade — NR-16, Anexo ${annex} — ${props.data.risk.name}`}
        onClose={props.onCloseUnsaved}
      />
      <Annex13Timeline
        step={step}
        accessible={accepted && resolved ? 3 : 2}
        sections={sections}
        disabled={props.loading}
        onSelect={move}
        label={`Etapas da avaliação da NR-16 Anexo ${annex}`}
      />
      <Box ref={scroll} sx={{ overflowY: 'auto', minHeight: 0, mt: 8 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={6}
          alignItems="flex-start"
        >
          <Box sx={{ width: { xs: '100%', md: 220 }, flexShrink: 0 }}>
            <Annex13SubTimeline
              step={step}
              sections={sections[step]}
              active={active.id}
              disabled={props.loading}
              onSelect={select}
            />
          </Box>
          <Box
            component="section"
            sx={{ flex: 1, minWidth: 0, width: '100%', pb: 6 }}
          >
            <Typography
              ref={heading}
              tabIndex={-1}
              component="h2"
              color="text.primary"
              sx={{ fontWeight: 400, fontSize: '1.1rem', outline: 'none' }}
            >
              {`${active.number || `${step + 1}.${sections[step].indexOf(active) + 1}`} `}{active.title}
            </Typography>
            <Typography
              color="text.secondary"
              variant="body2"
              sx={{ mt: 2, mb: 6 }}
            >
              {active.help}
            </Typography>
            {notice && <Alert severity="warning">{notice}</Alert>}
            {props.submitError && (
              <Alert severity="error">{props.submitError}</Alert>
            )}
            {query.isError && (
              <Alert severity="error">
                Não foi possível calcular a prévia. Confira as condições e tente
                novamente.
              </Alert>
            )}
            <Box
              sx={{
                display:
                  step === 0 ||
                  (step === 1 && active.id !== 'references') ||
                  (step === 2 && active.id === 'conditions')
                    ? 'block'
                    : 'none',
              }}
            >
              <ActivityForm
                {...props}
                activityStep={step}
                annex13Substep={step === 0 ? active.id : undefined}
                biologicalSelectionPanel={step === 1 ? active.id : undefined}
                selectionType="PERICULOSIDADE"
                onAiPendingChange={setAiPending}
                onHypothesisPendingChange={setHypothesisPending}
              />
            </Box>
            {step === 1 &&
              active.id === 'references' &&
              (value.activities || []).map((a: any, i: number) => (
                <Typography key={i} color="text.primary">
                  {activityPresentation(a).reference} —{' '}
                  {activityPresentation(a).label}
                </Typography>
              ))}
            {step === 2 && active.id === 'criterion' && (
              <Stack spacing={8}>
                <Typography color="text.primary">
                  Frequência da caracterização:{' '}
                  {row.exposure || 'Não informada'}. A frequência é alterada na
                  avaliação do fator de risco.
                </Typography>
                <TextField
                  select
                  label="Critério da conclusão"
                  value={choice.mode || 'TST_364'}
                  onChange={(e) =>
                    changeChoice({
                      mode: e.target.value,
                      considerSumula364: e.target.value === 'TST_364',
                      professionalBasis:
                        e.target.value === 'PROFESSIONAL'
                          ? choice.professionalBasis || (radiation ? RADIATION_BASIS_TEMPLATE : basisTemplate)
                          : undefined,
                    })
                  }
                >
                  {(annex4 ? [
                    ['TST_364', 'Enquadramento pela NR-16'],
                    ...(choice.mode === 'CLT_193_LITERAL' ? [['CLT_193_LITERAL', 'Critério legado — regra do Anexo 4 preservada']] : []),
                    ['PROFESSIONAL', 'Posicionamento técnico próprio'],
                  ] : [
                    ['CLT_193_LITERAL', 'Leitura literal da CLT'],
                    ['TST_364', 'Considerar Súmula 364 do TST'],
                    ['PROFESSIONAL', 'Posicionamento técnico próprio'],
                  ]).map(([v, l]) => (
                    <MenuItem key={v} value={v} disabled={annex4 && v === 'CLT_193_LITERAL'}>
                      <Tooltip title={v === 'CLT_193_LITERAL' ? <CltLiteralTooltip /> : v === 'TST_364' && !annex4 ? <Sumula364Tooltip /> : ''} arrow>
                        <Box component="span" sx={{ display: 'inline-block', width: '100%' }}>{l}</Box>
                      </Tooltip>
                    </MenuItem>
                  ))}
                </TextField>
                {annex4 && <Typography variant="body2" color="text.secondary">
                  O item 3 do Anexo 4 trata a exposição intermitente e a eventual. A aplicação desse critério normativo independe da Súmula 364; a frequência selecionada é preservada.
                </Typography>}
                {choice.mode === 'PROFESSIONAL' && (
                  <TextField
                    multiline
                    minRows={5}
                    label="Fundamentação profissional"
                    value={choice.professionalBasis || ''}
                    onChange={(e) =>
                      changeChoice({ professionalBasis: e.target.value })
                    }
                    inputProps={{ maxLength: 6000 }}
                  />
                )}
              </Stack>
            )}
            {step === 2 && active.id === 'consent' && (
              <Stack spacing={6}>
                <Typography color="text.primary">
                  {query.isFetching
                    ? 'Calculando prévia…'
                    : preview?.activityConclusion || 'Prévia indisponível.'}
                </Typography>
                <Typography
                  color="text.primary"
                  variant="body2"
                  sx={{ whiteSpace: 'pre-wrap' }}
                >
                  {preview?.technicalBasis}
                </Typography>
                <FormControlLabel
                  sx={{
                    color: 'text.primary',
                    '& .MuiFormControlLabel-label': { color: 'text.primary' },
                  }}
                  control={
                    <SCircularCheckbox
                      checked={accepted}
                      disabled={!resolved || props.loading}
                      onChange={(_, checked) =>
                        props.setValue(
                          reviewKey,
                          {
                            version: 1,
                            accepted: checked,
                            context: checked ? context : '',
                          },
                          { shouldDirty: true },
                        )
                      }
                    />
                  }
                  label="Revisei e adoto esta avaliação e sua fundamentação para a atividade, o critério e as condições atuais."
                />
              </Stack>
            )}
            {step === 2 && active.id === 'conditions' && !resolved && (
              <Alert severity="info">
                {query.isFetching
                  ? 'Calculando prévia…'
                  : preview?.pending?.join(' ') ||
                    'Complete as condições e aguarde a prévia.'}
              </Alert>
            )}
            {step === 3 && active.id === 'conclusion' && (
              <Stack spacing={6}>
                <Typography color="text.primary" sx={{ whiteSpace: 'pre-wrap' }}>
                  {periculosidadeActivityPresentation(value.realActivity || '')}
                </Typography>
                <Typography color="text.primary" sx={{ whiteSpace: 'pre-wrap' }}>
                  {preview?.conclusion}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.primary"
                  sx={{ whiteSpace: 'pre-wrap' }}
                >
                  {preview?.technicalBasis}
                </Typography>
              </Stack>
            )}
            {step === 3 && active.id === 'saving' && (
              <Typography color="text.primary">
                {props.isDirty
                  ? `Alterado nesta avaliação: ${changes
                      .map(
                        (k) =>
                          (
                            ({
                              realActivity: 'Atividade real',
                              activities: 'Hipótese',
                              periculosidadeInterpretation:
                                'Critério e fundamentação',
                              annex1Review: 'Aceite profissional',
                              annex2Review: 'Aceite profissional',
                              annex3Review: 'Aceite profissional',
                              annex4Review: 'Aceite profissional',
                              annex5Review: 'Aceite profissional',
                              annex6Review: 'Aceite profissional',
                              radiationReview: 'Aceite profissional',
                            }) as Record<string, string>
                          )[k] || 'Condições específicas',
                      )
                      .filter((v, i, a) => a.indexOf(v) === i)
                      .join('; ')}. Salve no rodapé.`
                  : 'Nenhuma alteração pendente de salvamento.'}
              </Typography>
            )}
          </Box>
        </Stack>
      </Box>
      <SModalButtons
        loading={props.loading}
        buttons={
          step === 3
            ? assessmentFinalButtons(buttons, props.onCloseUnsaved, props.loading)
            : buttons
        }
        onClose={props.onCloseUnsaved}
        sx={{ flexShrink: 0 }}
      />
    </SModalPaper>
  );
}
