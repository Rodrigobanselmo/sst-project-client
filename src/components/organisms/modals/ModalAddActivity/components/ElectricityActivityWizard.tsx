import { selectedElectricalHypotheses } from 'core/utils/electricity-conditions';
import { ElectricityReview } from './ElectricityReview';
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
import {
  BenzeneWizardTimeline,
  ScenarioEvidence,
} from './BenzeneActivityWizard';
import { BENZENE_WIZARD_STEPS } from './benzene-wizard-flow';
import { electricityWizardStepError } from './electricity-wizard-flow';

export function ElectricityActivityWizard(props: IUseModalActivity) {
  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState(0);
  const [notice, setNotice] = useState('');
  const [selectionAttempt, setSelectionAttempt] = useState(0);
  const scroll = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const value = props.watch();
  const selected = value.activities || [];
  const hasSelection = selectedElectricalHypotheses(selected).length > 0;
  useEffect(() => {
    if (hasSelection) setNotice('');
  }, [hasSelection]);
  const current = BENZENE_WIZARD_STEPS[step];
  const move = (next: number) => {
    if (props.loading) return;
    if (next > step) {
      for (let at = 0; at < next; at++) {
        const message = electricityWizardStepError(at, value);
        if (message) {
          setNotice(message);
          if (at === 1) setSelectionAttempt((attempt) => attempt + 1);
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
  }, [step]);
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
            onClick: () => move(step - 1),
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
            move(step + 1);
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
      aria-label="Avaliação de periculosidade do Anexo 04"
      sx={{
        width: 'min(960px, calc(100vw - 24px))',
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
        if (step < 3) {
          move(step + 1);
          return;
        }
        if (!props.isDirty) {
          props.onClose();
          return;
        }
        for (let at = 0; at < 3; at++) {
          const message = electricityWizardStepError(at, value);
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
        title={`Periculosidade — ${props.data.risk.name}`}
        onClose={props.onCloseUnsaved}
      />
      <BenzeneWizardTimeline
        step={step}
        visited={visited}
        disabled={props.loading}
        onSelect={move}
        label="Etapas da avaliação do Anexo 04"
      />
      <Box ref={scroll} sx={{ overflowY: 'auto', minHeight: 0, mt: 8, pr: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Etapa {step + 1} de 4
        </Typography>
        <Typography
          ref={heading}
          component="h2"
          tabIndex={-1}
          id="electricity-step-heading"
          color="text.primary"
          fontWeight={400}
          sx={{ fontSize: '1.15rem', mt: 3, outline: 'none' }}
        >
          {current.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
          {step === 2
            ? 'Confira as condições de exposição, os controles existentes e os critérios cadastrados para este agente.'
            : current.help}
        </Typography>
        {notice && (
          <Alert severity="warning" sx={{ mt: 6 }}>
            {notice}
          </Alert>
        )}
        {props.submitError && (
          <Alert severity="error" sx={{ mt: 6 }}>
            {props.submitError}
          </Alert>
        )}
        <Box component="section" aria-labelledby="electricity-step-heading">
          {/* All existing form fields and AI drafts stay mounted through navigation. */}
          <ActivityForm
            {...props}
            activityStep={step}
            selectionRequired={step === 1 && !!notice && !hasSelection}
            selectionAttempt={selectionAttempt}
            selectionType="PERICULOSIDADE"
          />
          <Stack
            spacing={8}
            hidden={step !== 2}
            sx={{ display: step === 2 ? 'flex' : 'none', mt: 8 }}
          >
            <ScenarioEvidence
              data={{ ...props.data, exposure: props.data.exposure }}
            />
            <Typography variant="body2" color="text.secondary">
              Preencha as condições do circuito e da operação avaliados. A
              navegação não confirma tensão, energização, distância ou atuação
              na área de risco.
            </Typography>
          </Stack>
          <Stack
            spacing={7}
            hidden={step !== 3}
            sx={{
              display: step === 3 ? 'flex' : 'none',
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
            <ElectricityReview value={value} data={props.data} />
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
              const activity = storedActivity;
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
                        NOCIVIDADE_PREVIDENCIARIA: 'Nocividade previdenciária',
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
        </Box>
      </Box>
      <SModalButtons
        loading={props.loading}
        buttons={buttons}
        onClose={props.onCloseUnsaved}
        sx={{ flexShrink: 0 }}
      />
    </SModalPaper>
  );
}
