import { assessmentFinalButtons } from '@v2/features/sst-operational/assessment-final-buttons';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { FormControlLabel } from '@mui/material';
import { Annex13Timeline, Annex13SubTimeline } from './Annex13Timeline';
import { annex13OpeningTarget } from './annex13-substeps';
import { biologicalSubsteps } from './biological-substeps';
import { BiologicalAnnex14Diagnostic } from '@v2/features/sst-operational/BiologicalAnnex14Diagnostic';
import {
  biologicalReviewAccepted,
  biologicalReviewContext,
  biologicalPreview,
  biologicalScenarioActivity,
} from 'core/utils/biological-annex14';
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Stack, Typography } from '@mui/material';
import {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { IUseModalActivity } from '../hooks/useModalAddActivity';
import { ActivityForm } from './ActivityForm';
import { activityPresentation } from './ActivityForm/activity-presentation';
import { ScenarioEvidence } from './BenzeneActivityWizard';
import { BENZENE_WIZARD_STEPS } from './benzene-wizard-flow';
import { biologicalWizardStepError } from './biological-wizard-flow';

export function BiologicalActivityWizard(props: IUseModalActivity) {
  const [aiPending, setAiPending] = useState(false);
  const [hypothesisPending, setHypothesisPending] = useState(false);
  const [substeps, setSubsteps] = useState<Record<number, string>>({});
  const openingChosen = useRef(false);
  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState(0);
  const [notice, setNotice] = useState('');
  const [selectionAttempt, setSelectionAttempt] = useState(0);
  const scroll = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const value = props.watch();
  const row = { ...props.data.occupationalRiskData, epis: props.data.epis };
  const sections = biologicalSubsteps(
    props.data.risk,
    row,
    value,
    props.isDirty,
  );
  if (hypothesisPending)
    sections[1].find((s) => s.id === 'hypothesis-ai')!.state = 'pending';
  if (aiPending) sections[0][1] = { ...sections[0][1], state: 'pending' };
  const activeSection =
    sections[step].find((s) => s.id === substeps[step]) || sections[step][0];
  const selectSubstep = (id: string) =>
    setSubsteps((previous) => ({ ...previous, [step]: id }));
  const first = annex13OpeningTarget(sections);
  const accessible = first.step < 3 ? Math.max(2, visited) : 3;
  useEffect(() => {
    if (
      openingChosen.current ||
      !Array.isArray(value.activities) ||
      typeof value.realActivity !== 'string'
    )
      return;
    openingChosen.current = true;
    setStep(first.step);
    setVisited(first.step);
    setSubsteps({ [first.step]: first.id });
  }, [value.activities, value.realActivity, first.step, first.id]);
  const scenario = {
    ...row,
    exposure: value.biologicalExposure,
    activities: value,
  };
  const accepted = biologicalReviewAccepted(props.data.risk, scenario);
  const calculated = biologicalPreview(props.data.risk, scenario);
  const canAccept = ['CHARACTERIZED', 'NOT_CHARACTERIZED'].includes(
    calculated.status,
  );
  const reviewContext = biologicalReviewContext(props.data.risk, scenario);
  useEffect(() => {
    if (value.biologicalConditions?.professionalReview?.accepted && !accepted)
      props.setValue(
        'biologicalConditions',
        {
          ...value.biologicalConditions,
          professionalReview: { version: 1, accepted: false, context: '' },
        },
        { shouldDirty: true },
      );
  }, [accepted, reviewContext]);
  const initial = useRef<any>(null);
  if (
    !initial.current &&
    Array.isArray(value.activities) &&
    typeof value.realActivity === 'string'
  )
    initial.current = JSON.parse(JSON.stringify(value));
  const base = initial.current || {};
  const changed = (a: any, b: any) => JSON.stringify(a) !== JSON.stringify(b);
  const changes = [
    changed(value.realActivity, base.realActivity) && 'Atividade real',
    changed(value.activities, base.activities) && 'Hipótese selecionada',
    changed(value.biologicalExposure, base.biologicalExposure) && 'Frequência',
    [
      'conclusionMode',
      'interpretation',
      'professionalSanitaryInterpretation',
    ].some((k) =>
      changed(
        (value.biologicalConditions as any)?.[k],
        base.biologicalConditions?.[k],
      ),
    ) && 'Critério da conclusão',
    changed(
      value.biologicalConditions?.operations,
      base.biologicalConditions?.operations,
    ) && 'Contato e controles',
    [
      'professionalBasis',
      'professionalConclusion',
      'professionalResult',
      'professionalDivergenceBasis',
    ].some((k) =>
      changed(
        (value.biologicalConditions as any)?.[k],
        base.biologicalConditions?.[k],
      ),
    ) && 'Posicionamento profissional',
    ['notes', 'references'].some((k) =>
      changed(
        (value.biologicalConditions as any)?.[k],
        base.biologicalConditions?.[k],
      ),
    ) && 'Complementos documentais',
    changed(
      value.biologicalConditions?.professionalReview,
      base.biologicalConditions?.professionalReview,
    ) && 'Aceite profissional',
  ].filter(Boolean);
  const selected = value.activities || [];
  const hasSelection = selected.some((a) => a.activityType === 'INSALUBRIDADE');
  useEffect(() => {
    if (hasSelection) setNotice('');
  }, [hasSelection]);
  const current = BENZENE_WIZARD_STEPS[step];
  const move = (next: number) => {
    if (props.loading) return;
    if (next > step && aiPending) {
      setStep(0);
      setSubsteps({ 0: 'suggestion' });
      setNotice('Use ou ignore a sugestão gerada antes de avançar.');
      return;
    }
    if (next > step && hypothesisPending) {
      setStep(1);
      setSubsteps((p) => ({ ...p, 1: 'hypothesis-ai' }));
      setNotice(
        'Revise e use ou ignore a sugestão de hipótese antes de avançar.',
      );
      return;
    }
    if (next > step) {
      for (let at = 0; at < next; at++) {
        const message =
          at === 2 && !accepted
            ? 'Revise a avaliação e confirme o aceite profissional para o cenário atual.'
            : biologicalWizardStepError(at, value, props.data.risk);
        if (message) {
          setNotice(message);
          if (at === 1) setSelectionAttempt((attempt) => attempt + 1);
          setSubsteps((previous) => ({
            ...previous,
            [at]:
              sections[at].find((s) => s.state === 'pending')?.id ||
              sections[at][0].id,
          }));
          setStep(at);
          return;
        }
      }
    }
    setNotice('');
    setStep(next);
    setVisited((last) => Math.max(last, next));
  };
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    heading.current?.focus();
  }, [step, activeSection.id]);
  useEffect(() => {
    if (props.submitError) setStep(0);
  }, [props.submitError]);
  const buttons: IModalButton[] = [
    {
      text: 'Cancelar',
      type: 'button',
      disabled: props.loading,
      onClick: props.onCloseUnsaved,
    },
    ...(step > 0
      ? [
          {
            text: 'Voltar',
            type: 'button' as const,
            arrowBack: true,
            disabled: props.loading,
            onClick: () => {
              const i = sections[step].findIndex(
                (s) => s.id === activeSection.id,
              );
              if (i > 0) selectSubstep(sections[step][i - 1].id);
              else move(step - 1);
            },
          },
        ]
      : []),
    step < 3
      ? {
          text: 'Avançar',
          type: 'button',
          arrowNext: true,
          disabled: props.loading,
          onClick: (event) => {
            event.preventDefault();
            const i = sections[step].findIndex(
              (s) => s.id === activeSection.id,
            );
            const next = sections[step]
              .slice(i + 1)
              .find((s) => s.state === 'pending' || s.state === 'complete');
            if (next) selectSubstep(next.id);
            else move(step + 1);
          },
        }
      : props.isDirty
        ? { text: 'Salvar avaliação', type: 'submit', disabled: props.loading }
        : {
            text: 'Concluir revisão e sair',
            type: 'button',
            disabled: props.loading,
            onClick: () => props.onClose(),
          },
  ];
  const emphasis = (theme: any) => ({
    color: theme.palette.mode === 'dark' ? 'primary.main' : 'text.primary',
    fontWeight: 700,
  });
  return (
    <SModalPaper
      p={8}
      center
      component="form"
      aria-label="Avaliação de insalubridade do Anexo 14"
      sx={{
        width: 'min(1120px, calc(100vw - 24px))',
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100dvh - 24px)',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        color: 'text.primary',
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (props.loading) return;
        if (!accepted) {
          setStep(2);
          setSubsteps((p) => ({ ...p, 2: 'consent' }));
          setNotice('Confirme o aceite profissional antes de salvar.');
          return;
        }
        if (aiPending) {
          move(1);
          return;
        }
        if (step < 3) {
          move(step + 1);
          return;
        }
        if (!props.isDirty) {
          props.onClose();
          return;
        }
        for (let at = 0; at < 3; at++) {
          const message =
            at === 2 && !accepted
              ? 'Revise a avaliação e confirme o aceite profissional para o cenário atual.'
              : biologicalWizardStepError(at, value, props.data.risk);
          if (message) {
            setNotice(message);
            if (at === 1) setSelectionAttempt((attempt) => attempt + 1);
            setStep(at);
            return;
          }
        }
        void props.handleSubmit(props.onSubmit as any)(event);
      }}
    >
      <SModalHeader
        title={`Insalubridade — ${props.data.risk.name}`}
        onClose={props.onCloseUnsaved}
      />
      <Annex13Timeline
        step={step}
        accessible={accessible}
        sections={sections}
        disabled={props.loading}
        onSelect={move}
        label="Etapas da avaliação do Anexo 14"
      />
      <Box ref={scroll} sx={{ overflowY: 'auto', minHeight: 0, mt: 8, pr: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={6}
          sx={{ alignItems: 'flex-start' }}
        >
          <Box sx={{ width: { xs: '100%', md: 220 }, flexShrink: 0 }}>
            <Annex13SubTimeline
              step={step}
              sections={sections[step]}
              active={activeSection.id}
              disabled={props.loading}
              onSelect={selectSubstep}
            />
          </Box>
          <Box
            component="section"
            aria-labelledby="biological-step-heading"
            sx={{ minWidth: 0, flex: 1, width: '100%', pb: 6 }}
          >
            <Typography
              ref={heading}
              component="h2"
              tabIndex={-1}
              id="biological-step-heading"
              color="text.primary"
              sx={{ fontSize: '1.1rem', fontWeight: 600, outline: 'none' }}
            >
              {`${activeSection.number || `${step + 1}.${sections[step].indexOf(activeSection) + 1}`} `}{activeSection.title}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 2, mb: 5 }}
            >
              {activeSection.help}
            </Typography>
            {notice && <Alert severity="warning">{notice}</Alert>}
            {props.submitError && (
              <Alert severity="error">{props.submitError}</Alert>
            )}
            {/* All existing form fields and AI drafts stay mounted through navigation. */}
            <Box
              sx={{
                display:
                  step === 0 ||
                  (step === 1 &&
                    ['selection', 'hypothesis-ai'].includes(
                      activeSection.id,
                    )) ||
                  (step === 2 &&
                    !['exposure', 'consent'].includes(activeSection.id))
                    ? 'block'
                    : 'none',
              }}
            >
              <ActivityForm
                {...props}
                activityStep={step}
                annex13Substep={step === 0 ? activeSection.id : undefined}
                onAiPendingChange={setAiPending}
                biologicalSelectionPanel={
                  step === 1 ? activeSection.id : undefined
                }
                onHypothesisPendingChange={setHypothesisPending}
                biologicalSubstep={step === 2 ? activeSection.id : undefined}
                selectionRequired={step === 1 && !!notice && !hasSelection}
                selectionAttempt={selectionAttempt}
              />
            </Box>
            <Stack
              sx={{
                display:
                  step === 1 && activeSection.id === 'references'
                    ? 'flex'
                    : 'none',
              }}
              spacing={4}
            >
              {selected.map((a: any, i: number) => (
                <Box key={i}>
                  <Typography color="text.primary">
                    {activityPresentation(a).label}
                  </Typography>
                  <Typography variant="body2" color="text.primary">
                    {activityPresentation(a).reference}
                  </Typography>
                </Box>
              ))}
            </Stack>
            {step === 2 && activeSection.id === 'consent' && (
              <Stack spacing={6}>
                <Typography color="text.primary">
                  Prévia calculada: {calculated.headline}
                </Typography>
                <Typography color="text.primary" variant="body2">
                  {calculated.conclusion} {calculated.basis}
                </Typography>
                <FormControlLabel
                  sx={{
                    color: 'text.primary',
                    '& .MuiFormControlLabel-label': { color: 'text.primary' },
                    '& .MuiFormControlLabel-label.Mui-disabled': { color: 'text.secondary' },
                  }}
                  control={
                    <SCircularCheckbox
                      checked={accepted}
                      disabled={!canAccept || props.loading}
                      onChange={(_, checked) =>
                        props.setValue(
                          'biologicalConditions',
                          {
                            ...value.biologicalConditions!,
                            professionalReview: {
                              version: 1,
                              accepted: checked,
                              context: checked ? reviewContext : '',
                            },
                          },
                          { shouldDirty: true },
                        )
                      }
                    />
                  }
                  label="Revisei e adoto esta avaliação e sua fundamentação para a atividade, o critério e as condições atuais."
                />
                {!canAccept && (
                  <Alert severity="warning">
                    Resolva as pendências técnicas antes de confirmar o aceite.
                  </Alert>
                )}
              </Stack>
            )}
            <Stack
              spacing={8}
              hidden={step !== 2}
              sx={{
                display:
                  step === 2 && activeSection.id === 'exposure'
                    ? 'flex'
                    : 'none',
                mt: 8,
              }}
            >
              <ScenarioEvidence
                data={{ ...props.data, exposure: value.biologicalExposure }}
              />
              <Typography variant="body2" color="text.secondary">
                Preencha as condições específicas e revise o critério da
                conclusão. A navegação não confirma contato, habitualidade ou
                neutralização.
              </Typography>
            </Stack>
            <Stack
              spacing={7}
              hidden={step !== 3}
              sx={{
                display:
                  step === 3 && activeSection.id === 'conclusion'
                    ? 'flex'
                    : 'none',
                mt: 8,
                overflowWrap: 'anywhere',
              }}
            >
              <Typography component="h3" color="text.primary" fontWeight={400}>
                Atividade real
              </Typography>
              <Typography
                variant="body2"
                color="text.primary"
                sx={{ whiteSpace: 'pre-wrap' }}
              >
                {value.realActivity || 'Não informada.'}
              </Typography>
              <BiologicalAnnex14Diagnostic
                risk={props.data.risk}
                row={{
                  ...props.data.occupationalRiskData,
                  exposure: value.biologicalExposure,
                  epis: props.data.epis,
                  activities: value,
                }}
                preview
                showProfessionalConclusion
                disabled={props.loading}
              />
              {(
                [
                  ['Observações', value.biologicalConditions?.notes],
                  [
                    'Referências documentais',
                    value.biologicalConditions?.references,
                  ],
                ] as const
              ).map(([label, text]) =>
                text?.trim() ? (
                  <Box key={label}>
                    <Typography
                      component="h3"
                      color="text.primary"
                      fontWeight={400}
                    >
                      {label}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.primary"
                      sx={{ whiteSpace: 'pre-wrap', mt: 3 }}
                    >
                      {text}
                    </Typography>
                  </Box>
                ) : null,
              )}
              {selected.length > 0 && (
                <Typography component="h3" sx={emphasis}>
                  Referências selecionadas
                </Typography>
              )}
              {!selected.length && (
                <Alert severity="info">
                  Nenhuma referência selecionada. A revisão não atribui
                  enquadramento automaticamente.
                </Alert>
              )}
              {selected.map((storedActivity, index) => {
                const activity = biologicalScenarioActivity(
                  storedActivity,
                  value.biologicalConditions,
                  props.data.risk,
                );
                const item = activityPresentation(activity);
                return (
                  <Stack
                    key={index}
                    spacing={3}
                    sx={{
                      p: 8,
                      border: '1px solid',
                      borderColor: 'primary.main',
                      borderRadius: '16px',
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      {(
                        {
                          INSALUBRIDADE: 'Insalubridade',
                          PERICULOSIDADE: 'Periculosidade',
                          NOCIVIDADE_PREVIDENCIARIA:
                            'Nocividade previdenciária',
                        } as Record<string, string>
                      )[activity.activityType || ''] || 'Referência'}{' '}
                      · {item.reference}
                    </Typography>
                    <Typography sx={emphasis}>{item.label}</Typography>
                    {item.detail && (
                      <Typography variant="body2" color="text.primary">
                        {item.detail}
                      </Typography>
                    )}
                    {activity.grauInsalubridade && (
                      <Typography variant="body2" color="text.primary">
                        Grau de referência da atividade:{' '}
                        {(
                          { MIN: '10%', MED: '20%', MAX: '40%' } as Record<
                            string,
                            string
                          >
                        )[activity.grauInsalubridade] ||
                          activity.grauInsalubridade}
                      </Typography>
                    )}
                  </Stack>
                );
              })}
              <Typography variant="body2" color="text.secondary">
                Confira a atividade, as referências e suas condições antes de
                salvar a avaliação.
              </Typography>
            </Stack>
            <Box
              sx={{
                display:
                  step === 3 && activeSection.id === 'saving'
                    ? 'block'
                    : 'none',
              }}
            >
              <Typography color="text.primary" variant="body2">
                {props.isDirty
                  ? changes.length
                    ? `Alterado nesta avaliação: ${changes.join('; ')}.`
                    : 'Confira a avaliação antes de salvar.'
                  : 'Nenhuma alteração pendente de salvamento.'}
              </Typography>
            </Box>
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
