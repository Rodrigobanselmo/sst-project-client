import { Annex13DeclarationForm } from './Annex13DeclarationForm';
import { Annex13Conclusion } from '@v2/features/sst-operational/Annex13Diagnostic';
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Stack, Typography } from '@mui/material';
import {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { nr15ChemicalReview } from 'core/utils/risk-insalubrity';
import { IUseModalActivity } from '../hooks/useModalAddActivity';
import { ActivityForm } from './ActivityForm';
import { activityPresentation } from './ActivityForm/activity-presentation';
import {
  BenzeneWizardTimeline,
  ScenarioEvidence,
} from './BenzeneActivityWizard';
import { BENZENE_WIZARD_STEPS } from './benzene-wizard-flow';
import { annex13WizardStepError } from './annex13-wizard-flow';

export function Annex13ActivityWizard(props: IUseModalActivity) {
  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState(0);
  const [notice, setNotice] = useState('');
  const [reviewAttempt, setReviewAttempt] = useState(0);
  const [selectionAttempt, setSelectionAttempt] = useState(0);
  const scroll = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const value = props.watch();
  const review = nr15ChemicalReview(props.data.risk);
  const selected = value.activities || [];
  const hasSelection = selected.some((a) => a.activityType === 'INSALUBRIDADE');
  useEffect(() => {
    if (hasSelection) setNotice('');
  }, [hasSelection]);
  const current = BENZENE_WIZARD_STEPS[step];
  const move = (next: number) => {
    if (props.loading) return;
    if (next > step) {
      for (let at = 0; at < next; at++) {
        const message = annex13WizardStepError(at, value, props.data.risk);
        if (message) {
          setNotice(message);
          if (at === 1) setSelectionAttempt((attempt) => attempt + 1);
          if (at === 2) setReviewAttempt((attempt) => attempt + 1);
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
    if (props.submitError) {
      if (/caracterização técnica|cenário mudou/i.test(props.submitError)) {
        setStep(2);
        setReviewAttempt((attempt) => attempt + 1);
        props.clearErrors('realActivity');
      } else setStep(0);
    }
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
      aria-label="Avaliação de insalubridade do Anexo 13"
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
          const message = annex13WizardStepError(at, value, props.data.risk);
          if (message) {
            setNotice(message);
            if (at === 1) setSelectionAttempt((attempt) => attempt + 1);
          if (at === 2) setReviewAttempt((attempt) => attempt + 1);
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
      <BenzeneWizardTimeline
        step={step}
        visited={visited}
        disabled={props.loading}
        onSelect={move}
        label="Etapas da avaliação do Anexo 13"
      />
      <Box ref={scroll} sx={{ overflowY: 'auto', minHeight: 0, mt: 8, pr: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Etapa {step + 1} de 4
        </Typography>
        <Typography
          ref={heading}
          component="h2"
          tabIndex={-1}
          id="annex13-step-heading"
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
        <Box component="section" aria-labelledby="annex13-step-heading">
          {/* All existing form fields and AI drafts stay mounted through navigation. */}
          <ActivityForm
            {...props}
            activityStep={step}
            selectionRequired={step === 1 && !!notice && !hasSelection}
            selectionAttempt={selectionAttempt}
          />
          <Stack
            spacing={8}
            hidden={step !== 2}
            sx={{ display: step === 2 ? 'flex' : 'none', mt: 8 }}
          >
            <ScenarioEvidence data={props.data} />
            <Annex13DeclarationForm {...props} reviewAttempt={reviewAttempt} />
            <Typography component="h3" sx={emphasis}>
              Critérios do agente
            </Typography>
            <Typography color="text.primary">
              {review?.subject || props.data.risk.name}
            </Typography>
            <Typography variant="body2" color="text.primary">
              {review?.condition ||
                'Confira a atividade e as condições de cada referência selecionada na etapa Enquadramento.'}
            </Typography>
            {review?.status === 'ZERO_EXPOSURE' && (
              <Alert severity="warning">
                O cadastro deste agente exige nenhuma exposição ou contato. Não
                é atribuído percentual pela navegação neste fluxo.
              </Alert>
            )}
            <Typography variant="body2" color="text.secondary">
              Os graus e as condições de cada referência permanecem os do
              cadastro. A navegação e a sugestão da IA não confirmam eficácia
              dos controles nem alteram os critérios do agente.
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
            <Annex13Conclusion
              risk={props.data.risk}
              row={{ ...props.data.occupationalRiskData, activities: value }}
            />
            {selected.some((a) => a.activityType !== 'INSALUBRIDADE') && (
              <Typography component="h3" sx={emphasis}>
                Outras referências selecionadas
              </Typography>
            )}
            {!selected.length && (
              <Alert severity="info">
                Nenhuma referência selecionada. A revisão não atribui
                enquadramento automaticamente.
              </Alert>
            )}
            {selected
              .filter((a) => a.activityType !== 'INSALUBRIDADE')
              .map((activity, index) => {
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
