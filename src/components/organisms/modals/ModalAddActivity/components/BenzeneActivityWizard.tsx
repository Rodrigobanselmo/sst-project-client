import { assessmentFinalButtons } from '@v2/features/sst-operational/assessment-final-buttons';
import { assessmentOpeningTarget } from '@v2/features/sst-operational/assessment-opening-target';
import { Annex13Timeline, Annex13SubTimeline } from './Annex13Timeline';
import { Annex13Substep } from './annex13-substeps';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { FormControlLabel } from '@mui/material';
import {
  benzeneReviewAccepted,
  benzeneReviewContext,
  benzeneSelections,
  evaluateBenzene,
} from 'core/utils/benzene-assessment';
import { wizardCurrentStepSx } from './wizard-current-step';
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
                ...wizardCurrentStepSx,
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
                data-step-marker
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
              <Box component="span" data-step-label>
                {item.label}
              </Box>
            </SActionButton>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export function BenzeneActivityWizard(props: IUseModalActivity) {
  const [step, setStep] = useState(0),
    [visited, setVisited] = useState(0);
  const [active, setActive] = useState<Record<number, string>>({});
  const [aiPending, setAiPending] = useState(false),
    [hypothesisPending, setHypothesisPending] = useState(false);
  const [notice, setNotice] = useState(''),
    [pgrOpen, setPgrOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  const value = props.watch();
  const row = {
    ...props.data.occupationalRiskData,
    exposure: props.data.exposure ?? props.data.occupationalRiskData?.exposure,
    epis: props.data.epis,
    activities: value,
  };
  const assessment = value.benzeneAssessment || { version: 1 as const };
  const { review, ...facts } = assessment;
  const technicalValue = { ...value, benzeneAssessment: facts };
  const technical = evaluateBenzene(technicalValue, props.data.risk, {
    ...row,
    activities: technicalValue,
  });
  const ready = ['CHARACTERIZED', 'NOT_CHARACTERIZED'].includes(
    technical.status,
  );
  const accepted = benzeneReviewAccepted(props.data.risk, row);
  const context = benzeneReviewContext(props.data.risk, row);
  const conclusion = benzeneConclusionPresentation(props.data.risk, {
    ...row,
    activities: accepted
      ? value
      : {
          ...value,
          benzeneAssessment: {
            ...assessment,
            review: { version: 1, accepted: false, context: '' },
          },
        },
  });
  const done = (v: unknown): 'complete' | 'pending' =>
    v ? 'complete' : 'pending';
  const sections: Annex13Substep[][] = [
    [
      {
        id: 'activity',
        title: 'Descrever atividade',
        state: done(!benzeneWizardStepError(0, value)),
        help: 'Descreva o trabalho efetivamente executado.',
      },
      {
        id: 'suggestion',
        title: 'Apoio da IA',
        state: aiPending ? 'pending' : 'optional',
        help: 'Gere, revise e decida usar ou ignorar a sugestão.',
      },
    ],
    [
      {
        id: 'selection',
        title: 'Selecionar hipótese',
        state: done(!benzeneWizardStepError(1, value)),
        help: 'Selecione a referência correspondente à atividade.',
      },
      {
        id: 'hypothesis-ai',
        title: 'Apoio da IA',
        state: hypothesisPending ? 'pending' : 'optional',
        help: 'Sem correspondência, conclua a revisão sem alterar a seleção.',
      },
      {
        id: 'references',
        title: 'Consultar referências',
        state: 'optional',
        help: 'Consulta complementar, sem pendência.',
      },
    ],
    [
      {
        id: 'evidence',
        title: 'Condições da exposição',
        state: 'optional',
        help: 'Dados existentes da caracterização, disponíveis para consulta.',
      },
      {
        id: 'conditions',
        title: 'Condições específicas e critério',
        state: done(ready),
        help: ready
          ? 'Confira as condições e o posicionamento técnico.'
          : technical.text,
      },
      {
        id: 'consent',
        title: 'Confirmação profissional',
        state: done(accepted),
        help: 'Mudanças no cenário exigem novo aceite.',
      },
    ],
    [
      {
        id: 'conclusion',
        title: 'Resultado e fundamentação',
        state: done(accepted && ready),
        help: 'Confira o texto para Diagnósticos e relatório.',
      },
      {
        id: 'saving',
        title: 'Conferir e salvar',
        state: done(accepted && ready),
        help: 'Alterações só serão gravadas ao salvar.',
      },
      {
        id: 'prevention',
        title: 'Complemento do PGR',
        state: 'optional',
        help: 'Gestão e prevenção separadas da conclusão do laudo.',
      },
    ],
  ];
  const openingChosen = useRef(false);
  useEffect(() => {
    if (
      openingChosen.current ||
      !Array.isArray(value.activities) ||
      typeof value.realActivity !== 'string'
    )
      return;
    openingChosen.current = true;
    const target = assessmentOpeningTarget(sections);
    setStep(target.step);
    setVisited(target.step);
    setActive((previous) => ({ ...previous, [target.step]: target.id }));
  }, [sections, value.activities, value.realActivity]);
  const current =
    sections[step].find((x) => x.id === active[step]) || sections[step][0];
  const select = (id: string) => setActive((p) => ({ ...p, [step]: id }));
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    heading.current?.focus();
  }, [step, current.id]);
  const move = (next: number) => {
    if (props.loading) return;
    if (next > step) {
      if (aiPending || (hypothesisPending && next > 1)) {
        const at = aiPending ? 0 : 1;
        setStep(at);
        setActive((p) => ({
          ...p,
          [at]: aiPending ? 'suggestion' : 'hypothesis-ai',
        }));
        setNotice('Use ou ignore a sugestão gerada antes de avançar.');
        return;
      }
      for (let at = 0; at < next; at++) {
        const error = benzeneWizardStepError(at, value);
        if (error) {
          setStep(at);
          setNotice(error);
          return;
        }
      }
      if (next === 3 && !accepted) {
        setStep(2);
        setActive((p) => ({ ...p, 2: ready ? 'consent' : 'conditions' }));
        setNotice(
          'Revise as condições e confirme o aceite profissional para continuar.',
        );
        return;
      }
    }
    setNotice('');
    setStep(next);
    setVisited((p) => Math.max(p, next));
  };
  const buttons: IModalButton[] = [
    {
      text: 'Cancelar',
      type: 'button',
      disabled: props.loading,
      onClick: props.onCloseUnsaved,
    },
    ...(step > 0 || current.id !== sections[0][0].id
      ? [
          {
            text: 'Voltar',
            type: 'button' as const,
            arrowBack: true,
            disabled: props.loading,
            onClick: () => {
              const i = sections[step].findIndex((x) => x.id === current.id);
              if (i > 0) select(sections[step][i - 1].id);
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
          onClick: (e) => {
            e.preventDefault();
            const i = sections[step].findIndex((x) => x.id === current.id);
            const next = sections[step]
              .slice(i + 1)
              .find((x) => x.state === 'pending' || x.state === 'complete');
            if (next) select(next.id);
            else move(step + 1);
          },
        }
      : props.isDirty
        ? {
            text: 'Salvar avaliação',
            type: 'submit',
            disabled: props.loading || !accepted || !ready,
          }
        : {
            text: 'Concluir revisão e sair',
            type: 'button',
            onClick: props.onClose,
          },
  ];
  return (
    <SModalPaper
      p={8}
      center
      component="form"
      aria-label="Avaliação de insalubridade do benzeno"
      sx={{
        width: 'min(1120px, calc(100vw - 24px))',
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100dvh - 24px)',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        color: 'text.primary',
        '& .MuiFormControlLabel-label': { color: 'text.primary' },
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (step < 3) {
          move(step + 1);
          return;
        }
        if (!accepted || !ready) {
          move(2);
          return;
        }
        if (props.loading) return;
        if (!props.isDirty) {
          props.onClose();
          return;
        }
        void props.handleSubmit(props.onSubmit as any)(e);
      }}
    >
      <SModalHeader
        title="Insalubridade — Benzeno"
        onClose={props.onCloseUnsaved}
      />
      <Annex13Timeline
        step={step}
        accessible={accepted ? 3 : 2}
        sections={sections}
        disabled={props.loading}
        onSelect={move}
        label="Etapas da avaliação do benzeno"
      />
      <Box ref={scroll} sx={{ overflowY: 'auto', minHeight: 0, mt: 4, pr: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={6}
          sx={{ alignItems: 'flex-start' }}
        >
          <Box sx={{ width: { xs: '100%', md: 220 }, flexShrink: 0 }}>
            <Annex13SubTimeline
              step={step}
              sections={sections[step]}
              active={current.id}
              onSelect={select}
              disabled={props.loading}
            />
          </Box>
          <Box
            component="section"
            sx={{ minWidth: 0, flex: 1, width: '100%', pb: 6 }}
          >
            <Typography
              ref={heading}
              color="text.primary"
              component="h2"
              tabIndex={-1}
              sx={{ fontSize: '1.1rem', fontWeight: 400, outline: 'none' }}
            >
              {`${current.number || `${step + 1}.${sections[step].indexOf(current) + 1}`} `}
              {current.title}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 2, mb: 5 }}
            >
              {current.help}
            </Typography>
            {notice && <Alert severity="warning">{notice}</Alert>}
            {props.submitError && (
              <Alert severity="error">{props.submitError}</Alert>
            )}
            <Box
              sx={{
                display:
                  step < 2 && current.id !== 'references' ? 'block' : 'none',
              }}
            >
              <ActivityForm
                {...props}
                activityStep={step}
                annex13Substep={step === 0 ? current.id : undefined}
                biologicalSelectionPanel={step === 1 ? current.id : undefined}
                onAiPendingChange={setAiPending}
                onHypothesisPendingChange={setHypothesisPending}
              />
            </Box>
            {step === 1 && current.id === 'references' && (
              <Stack spacing={4}>
                {benzeneSelections(value).map((a: any, i: number) => (
                  <Typography color="text.primary" key={i}>
                    {a.description}
                    {a.subActivity ? ' — ' + a.subActivity : ''}
                  </Typography>
                ))}
                <Link href={BENZENE_SOURCE} target="_blank" rel="noopener">
                  NR-15 · Anexo 13 · Hidrocarbonetos · página 101
                </Link>
              </Stack>
            )}
            <Box
              sx={{
                display:
                  step === 2 && current.id === 'evidence' ? 'block' : 'none',
              }}
            >
              <ScenarioEvidence data={props.data} />
            </Box>
            <Box
              sx={{
                display:
                  step === 2 && current.id === 'conditions' ? 'block' : 'none',
              }}
            >
              <BenzeneAssessmentForm
                {...props}
                section="assessment"
                showDiagnostic={false}
              />
            </Box>
            {step === 2 && current.id === 'consent' && (
              <Stack spacing={5}>
                <Typography
                  color="text.primary"
                  sx={{ whiteSpace: 'pre-wrap' }}
                >
                  {technical.text}
                </Typography>
                <FormControlLabel
                  label="Revisei e adoto esta avaliação e sua fundamentação para o cenário atual."
                  control={
                    <SCircularCheckbox
                      checked={accepted}
                      disabled={!ready}
                      onChange={(_, checked) =>
                        props.setValue(
                          'benzeneAssessment',
                          {
                            ...assessment,
                            review: {
                              version: 1,
                              accepted: checked,
                              context: checked ? context : '',
                            },
                          },
                          { shouldDirty: true },
                        )
                      }
                    />
                  }
                />
              </Stack>
            )}
            {step === 3 && current.id === 'conclusion' && (
              <Stack spacing={5}>
                <Typography color="text.primary" fontWeight={700}>
                  {conclusion.headline}
                </Typography>
                {conclusion.paragraphs.map((text, i) => (
                  <Typography
                    color="text.primary"
                    key={i}
                    sx={{ whiteSpace: 'pre-wrap' }}
                  >
                    {text}
                  </Typography>
                ))}
                <Typography color="text.primary">{conclusion.basis}</Typography>
              </Stack>
            )}
            {step === 3 && current.id === 'saving' && (
              <Typography color="text.primary">
                Confira a avaliação. As alterações só serão gravadas ao salvar
                no rodapé.
              </Typography>
            )}
            <Box
              sx={{
                display:
                  step === 3 && current.id === 'prevention' ? 'block' : 'none',
              }}
            >
              <BenzeneAssessmentForm {...props} section="prevention" />
            </Box>
          </Box>
        </Stack>
      </Box>
      <SModalButtons
        buttons={
          step === 3
            ? assessmentFinalButtons(
                buttons,
                props.onCloseUnsaved,
                props.loading,
              )
            : buttons
        }
        loading={props.loading}
        onClose={props.onCloseUnsaved}
        sx={{ flexShrink: 0 }}
      />
    </SModalPaper>
  );
}
