import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Link, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { benzeneConclusionPresentation } from 'core/utils/benzene-conclusion-presentation';
import { BENZENE_SOURCE } from 'core/utils/benzene-assessment';
import { IUseModalActivity } from '../hooks/useModalAddActivity';
import { ActivityForm } from './ActivityForm';
import { BenzeneAssessmentForm } from './ActivityForm/BenzeneAssessmentForm';
import {
  BENZENE_WIZARD_STEPS,
  benzeneWizardStepError,
  firstBenzeneWizardIssue,
} from './benzene-wizard-flow';

export function ScenarioEvidence({ data }: Pick<IUseModalActivity, 'data'>) {
  const row = data.occupationalRiskData || {};
  const names = (items: any[] = []) => [
    ...new Set(
      items
        .filter((i) => i && !i.isNotAnMeasure)
        .map((i) => i.name || i.medName || i.recMed?.medName || i.equipment)
        .filter(Boolean),
    ),
  ];
  const groups = [
    { title: 'Fontes geradoras', items: names(row.generateSources) },
    {
      title: 'Controles de engenharia',
      items: names(row.engs || row.engineeringMeasures),
    },
    {
      title: 'Medidas administrativas',
      items: names(row.adms || row.administrativeMeasures),
    },
    {
      title: 'Equipamentos de proteção individual',
      items: names(data.epis || row.epis),
    },
  ];
  return (
    <Stack
      spacing={5}
      sx={{
        p: 8,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '20px',
        color: 'text.primary',
      }}
    >
      <Typography color="text.primary" fontWeight={400}>
        Condições da exposição
      </Typography>
      <Typography variant="body2" color="text.primary">
        Frequência:{' '}
        {(
          {
            HP: 'habitual e permanente',
            HI: 'habitual e intermitente',
            O: 'ocasional',
          } as Record<string, string>
        )[data.exposure || row.exposure] || 'não informada'}
      </Typography>
      {groups.map((group) => (
        <Box key={group.title}>
          <Typography
            variant="body2"
            sx={(theme) => ({
              color:
                theme.palette.mode === 'dark' ? 'primary.main' : 'text.primary',
              fontWeight: 600,
              mb: 2,
            })}
          >
            {group.title}
          </Typography>
          {group.items.length ? (
            group.items.map((text, i) => (
              <Typography
                key={i}
                variant="body2"
                color="text.primary"
                sx={{ overflowWrap: 'anywhere' }}
              >
                {text}
              </Typography>
            ))
          ) : (
            <Typography variant="body2" color="text.primary">
              Nenhum vínculo informado.
            </Typography>
          )}
        </Box>
      ))}
      <Typography variant="caption" color="text.secondary">
        Estes dados vêm da caracterização. Recomendações futuras não comprovam
        implantação nem eficácia dos controles atuais.
      </Typography>
    </Stack>
  );
}

export function BenzeneWizardTimeline({
  step,
  visited,
  disabled,
  onSelect,
  label = 'Etapas da avaliação do benzeno',
}: {
  step: number;
  visited: number;
  disabled?: boolean;
  onSelect: (step: number) => void;
  label?: string;
}) {
  return (
    <Box component="nav" aria-label={label} sx={{ flexShrink: 0, mt: 6 }}>
      <Box
        component="ol"
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            sm: 'repeat(4, minmax(0, 1fr))',
          },
          gap: 4,
          m: 0,
          p: 0,
          listStyle: 'none',
        }}
      >
        {BENZENE_WIZARD_STEPS.map((item, index) => (
          <Box component="li" key={item.label} sx={{ minWidth: 0 }}>
            <SActionButton
              type="button"
              appearance={step === index ? 'brand-light' : 'glass'}
              aria-current={step === index ? 'step' : undefined}
              aria-label={`Etapa ${index + 1}: ${item.label}`}
              disabled={disabled || index > visited}
              onClick={() => onSelect(index)}
              sx={{
                width: '100%',
                minWidth: 0,
                height: '100%',
                justifyContent: 'flex-start',
                textAlign: 'left',
                gap: 4,
                p: 5,
              }}
            >
              <Box
                component="span"
                sx={{
                  border: '1px solid currentColor',
                  borderRadius: '50%',
                  width: 26,
                  height: 26,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {index + 1}
              </Box>
              <Box component="span">{item.label}</Box>
            </SActionButton>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export function BenzeneActivityWizard(props: IUseModalActivity) {
  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState(0);
  const [notice, setNotice] = useState('');
  const [pgrOpen, setPgrOpen] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const value = props.watch();
  const row = {
    ...props.data.occupationalRiskData,
    exposure: props.data.exposure,
    epis: props.data.epis,
    activities: value,
  };
  const conclusion = benzeneConclusionPresentation(props.data.risk, row);
  const pending = !['CHARACTERIZED', 'NOT_CHARACTERIZED'].includes(
    conclusion.diagnostic.status,
  );
  const current = BENZENE_WIZARD_STEPS[step];
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    heading.current?.focus();
  }, [step]);
  useEffect(() => {
    if (props.submitError) setStep(0);
  }, [props.submitError]);
  const move = (next: number) => {
    if (props.loading) return;
    if (next > step) {
      for (let at = 0; at < next; at++) {
        const message = benzeneWizardStepError(at, value);
        if (message) {
          setStep(at);
          setNotice(message);
          return;
        }
      }
    }
    setNotice('');
    setStep(next);
    setVisited((previous) => Math.max(previous, next));
  };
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
      : !props.isDirty
        ? {
            text: 'Concluir revisão e sair',
            type: 'button',
            disabled: props.loading,
            onClick: () => props.onClose(),
          }
        : {
            text: pending ? 'Salvar rascunho' : 'Salvar avaliação',
            type: 'submit',
            disabled: props.loading,
          },
  ];
  return (
    <SModalPaper
      p={8}
      center
      component="form"
      aria-label="Avaliação de insalubridade do benzeno"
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
        if (step < 3) {
          move(step + 1);
          return;
        }
        if (props.loading) return;
        if (!props.isDirty) {
          props.onClose();
          return;
        }
        const issue = firstBenzeneWizardIssue(value);
        if (issue) {
          setNotice(issue.message);
          setStep(issue.step);
          return;
        }
        void props.handleSubmit(props.onSubmit as any)(event);
      }}
    >
      <SModalHeader
        title="Insalubridade — Benzeno"
        onClose={props.onCloseUnsaved}
      />
      <BenzeneWizardTimeline
        step={step}
        visited={visited}
        disabled={props.loading}
        onSelect={move}
      />
      <Box ref={scroll} sx={{ overflowY: 'auto', minHeight: 0, mt: 8, pr: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Etapa {step + 1} de 4
        </Typography>
        <Typography
          ref={heading}
          component="h2"
          tabIndex={-1}
          id="benzene-step-heading"
          color="text.primary"
          fontWeight={400}
          sx={{ fontSize: '1.15rem', mt: 3, outline: 'none' }}
        >
          {current.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
          {current.help}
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
        {/* Hiding, rather than unmounting, preserves RHF fields and AI drafts across every step. */}
        <Box component="section" aria-labelledby="benzene-step-heading">
          <Box
            hidden={step !== 2}
            sx={{ display: step === 2 ? 'block' : 'none', mt: 8 }}
          >
            <ScenarioEvidence data={props.data} />
          </Box>
          <ActivityForm {...props} benzeneStep={step} />
          <Stack
            spacing={7}
            hidden={step !== 3}
            sx={{
              display: step === 3 ? 'flex' : 'none',
              mt: 8,
              overflowWrap: 'anywhere',
            }}
          >
            <Typography color="text.primary" fontWeight={400}>
              Prévia da conclusão do laudo
            </Typography>
            <Typography
              component="strong"
              sx={(theme) => ({
                fontWeight: 700,
                color:
                  theme.palette.mode === 'dark'
                    ? 'primary.main'
                    : 'text.primary',
              })}
            >
              {conclusion.headline}
            </Typography>
            {conclusion.paragraphs.map((text, i) => (
              <Typography
                key={i}
                variant="body2"
                color="text.primary"
                sx={{ whiteSpace: 'pre-wrap' }}
              >
                {text}
              </Typography>
            ))}
            <Typography variant="body2" color="text.secondary">
              {conclusion.basis}
            </Typography>
            <Link href={BENZENE_SOURCE} target="_blank" rel="noopener">
              NR-15 · Anexo 13 · Hidrocarbonetos · página 101
            </Link>
            {pending && (
              <Typography variant="body2" color="text.primary">
                Você pode salvar o rascunho. A conclusão permanece pendente até
                revisar e confirmar os dados necessários na etapa Fundamentação.
              </Typography>
            )}
            <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 8 }}>
              <SActionButton
                type="button"
                aria-expanded={pgrOpen}
                aria-controls="benzene-pgr-complement"
                onClick={() => setPgrOpen((open) => !open)}
              >
                {pgrOpen
                  ? 'Ocultar complemento do PGR'
                  : 'Complemento do PGR — opcional'}
              </SActionButton>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>
                Área de gestão separada da conclusão do laudo. Os dados já
                preenchidos são mantidos, mesmo se você não abrir este
                complemento.
              </Typography>
              <Box
                id="benzene-pgr-complement"
                hidden={!pgrOpen}
                sx={{ display: pgrOpen ? 'block' : 'none', mt: 8 }}
              >
                <BenzeneAssessmentForm {...props} section="prevention" />
              </Box>
            </Box>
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
