import { annex5RadiologicalAssessment } from 'core/utils/annex5-radiological-assessment';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, FormControlLabel, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useNr15ActivityPreview } from 'core/utils/use-nr15-activity-preview';
import {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { PhysicalInsalubridadeConclusion } from '@v2/features/sst-operational/PhysicalInsalubridadeConclusion';
import { assessmentFinalButtons } from '@v2/features/sst-operational/assessment-final-buttons';
import { assessmentOpeningTarget } from '@v2/features/sst-operational/assessment-opening-target';
import { IUseModalActivity } from '../hooks/useModalAddActivity';
import { Annex13Timeline, Annex13SubTimeline } from './Annex13Timeline';
import { Annex13Substep } from './annex13-substeps';
import { ScenarioEvidence } from './BenzeneActivityWizard';

const steps = [
  { label: 'Caracterização e exposição' },
  { label: 'Fundamentação' },
  { label: 'Revisão final' },
];

/** No activity entry or equivalent-operation selection for quantitative physical annexes. */
export function Nr15QuantitativeWizard(props: IUseModalActivity) {
  const [step, setStep] = useState(0);
  const [active, setActive] = useState('assessment');
  const [notice, setNotice] = useState('');
  const { companyId } = useGetCompanyId();
  const router = useRouter();
  const value = props.watch();
  const row = props.data.occupationalRiskData || {};
  const workspaceId =
    row.workspaceId || String(router.query.tabWorkspaceId || '');
  const query = useNr15ActivityPreview(companyId, workspaceId, row, value);
  const preview = query.data;
  const radiological = String(props.data.risk.appendix) === '5' ? annex5RadiologicalAssessment(row.json) : undefined;
  const accepted =
    !!preview &&
    !query.isFetching &&
    !query.isError &&
    value.nr15ActivityReview?.accepted === true &&
    value.nr15ActivityReview.context === preview.context;
  const heat = String(props.data.risk.appendix) === '3';
  const heatComplete = heat && !!preview && !query.isFetching && !query.isError && preview.pending === false;
  const fieldTasks = heat && !value.realActivity?.trim()
    ? Array.from(new Set<string>((row.json?.heatAssessment?.situations || [])
        .map((item: { task?: string }) => item.task?.trim()).filter(Boolean))).join('; ')
    : '';
  const sections: Annex13Substep[][] = [
    [
      {
        id: 'characterization',
        title: 'Caracterização existente',
        state: 'info',
        help: 'Consulte as condições existentes. A avaliação quantitativa não exige repetir a atividade nem selecionar uma operação equivalente.',
      },
    ],
    [
      {
        id: 'assessment',
        title: 'Avaliação quantitativa',
        state: preview?.pending ? 'pending' : 'info',
        help: 'Confira os resultados, o critério e as limitações técnicas. As medições permanecem no campo Quantitativo.',
      },
      {
        id: 'consent',
        title: 'Confirmação profissional',
        state: accepted ? 'complete' : 'pending',
        help: heatComplete
          ? accepted
            ? 'Confirmação profissional efetuada para esta avaliação.'
            : 'A avaliação quantitativa já tem resultado. Falta a confirmação profissional do enquadramento para avançar à revisão final.'
          : 'A revisão deve considerar as pendências técnicas; o aceite não supre medições ou evidências ausentes.',
      },
    ],
    [
      {
        id: 'conclusion',
        title: 'Resultado e fundamentação',
        state: accepted && !preview?.pending ? 'complete' : heatComplete ? 'info' : 'pending',
        help: 'Mesma conclusão técnica utilizada em Diagnósticos e preparada para o Word.',
      },
    ],
  ];
  const openingChosen = useRef(false);
  useEffect(() => {
    if (
      openingChosen.current ||
      !query.isFetchedAfterMount ||
      query.isFetching ||
      query.isError ||
      !preview
    )
      return;
    openingChosen.current = true;
    const target = assessmentOpeningTarget(sections);
    setStep(target.step);
    setActive(target.id);
  }, [
    sections,
    query.isFetchedAfterMount,
    query.isFetching,
    query.isError,
    preview,
  ]);
  const current =
    sections[step].find((item) => item.id === active) || sections[step][0];
  const move = (next: number) => {
    if (props.loading) return;
    if (next === 2 && !accepted) {
      setStep(1);
      setActive('consent');
      setNotice(
        'Revise a fundamentação e confirme a avaliação antes da revisão final.',
      );
      return;
    }
    setNotice('');
    setStep(next);
  };
  const advance = () =>
    step === 1 && current.id === 'assessment'
      ? setActive('consent')
      : move(step + 1);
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
            onClick: () =>
              step === 1 && current.id === 'consent'
                ? setActive('assessment')
                : move(step - 1),
          },
        ]
      : []),
    ...(step < 2
      ? [
          {
            text: 'Avançar',
            type: 'button' as const,
            arrowNext: true,
            disabled: props.loading,
            onClick: advance,
          },
        ]
      : props.isDirty
        ? [
            {
              text: preview?.pending ? 'Salvar rascunho' : 'Salvar avaliação',
              type: 'submit' as const,
              disabled: props.loading || !accepted,
            },
          ]
        : []),
  ];
  const outcome = query.isFetching ? (
    <Typography>Conferindo avaliação…</Typography>
  ) : query.isError ? (
    <Alert severity="error">
      Não foi possível conferir a avaliação. Tente novamente antes de confirmar
      ou salvar.
    </Alert>
  ) : (
    <PhysicalInsalubridadeConclusion result={preview?.presentation} />
  );
  return (
    <SModalPaper
      p={8}
      center
      component="form"
      aria-label="Avaliação quantitativa de insalubridade da NR-15"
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
      onSubmit={(event) => {
        event.preventDefault();
        if (step < 2) {
          advance();
          return;
        }
        if (!accepted) {
          move(2);
          return;
        }
        if (!props.isDirty) {
          props.onClose();
          return;
        }
        void props.handleSubmit(props.onSubmit as any)(event);
      }}
    >
      <SModalHeader
        title={`Insalubridade — NR-15, Anexo ${props.data.risk.appendix} — ${props.data.risk.name}`}
        onClose={props.onCloseUnsaved}
      />
      <Annex13Timeline
        label="Etapas da avaliação quantitativa da NR-15"
        steps={steps}
        step={step}
        accessible={accepted ? 2 : 1}
        sections={sections}
        disabled={props.loading}
        onSelect={move}
      />
      <Box sx={{ overflowY: 'auto', minHeight: 0, mt: 4, pr: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={6}
          sx={{ alignItems: 'flex-start' }}
        >
          <Box sx={{ width: { xs: '100%', md: 220 }, flexShrink: 0 }}>
            <Annex13SubTimeline
              hierarchicalNumbers
              stepLabel={steps[step].label}
              step={step}
              sections={sections[step]}
              active={current.id}
              onSelect={setActive}
              disabled={props.loading}
            />
          </Box>
          <Stack
            spacing={6}
            sx={{ minWidth: 0, flex: 1, width: '100%', pb: 6 }}
          >
            <Typography
              component="h2"
              color="text.primary"
              sx={{ fontSize: '1.1rem', fontWeight: 400 }}
            >
              {current.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {current.help}
            </Typography>
            {fieldTasks && step < 2 && (
              <Typography variant="body2" color="text.primary" sx={{ lineHeight: 1.5 }}>
                A descrição da atividade vem da ficha de calor, no campo <strong>“Atividade real observada”</strong>.
                {step === 0 && <Box component="span" sx={{ display: 'block', mt: 2 }}>{fieldTasks}</Box>}
              </Typography>
            )}
            {step > 0 && !!radiological?.pending.length && <Alert severity="warning">
              <Typography>Informações indispensáveis à avaliação radiológica</Typography>
              <Typography variant="body2">Complete em Quantitativo → Contexto e comparação de todas as doses. A confirmação profissional não substitui estes elementos.</Typography>
              <ul>{radiological.pending.map(p=><li key={p}>{p}</li>)}</ul>
              {props.data.onOpenQuantity && <SActionButton appearance="glass" disabled={props.loading || props.isDirty} onClick={()=>{props.onClose();props.data.onOpenQuantity?.();}}>Completar avaliação quantitativa</SActionButton>}
              {props.isDirty && <Typography variant="body2">Há alterações nesta revisão; salve o rascunho ou cancele antes de abrir a medição.</Typography>}
            </Alert>}
            {notice && <Alert severity="warning">{notice}</Alert>}
            {props.submitError && (
              <Alert severity="error">{props.submitError}</Alert>
            )}
            {step === 0 ? (
              <>
                {value.realActivity?.trim() && (
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {value.realActivity}
                  </Typography>
                )}
                <ScenarioEvidence data={props.data} />
              </>
            ) : (
              outcome
            )}
            {step === 1 && current.id === 'consent' && (
              <FormControlLabel
                label={heatComplete
                  ? 'Revisei a avaliação quantitativa de calor e confirmo a fundamentação do enquadramento.'
                  : 'Revisei a avaliação quantitativa e sua fundamentação, inclusive as pendências técnicas indicadas.'}
                control={
                  <SCircularCheckbox
                    checked={accepted}
                    disabled={
                      query.isFetching ||
                      query.isError ||
                      !preview ||
                      props.loading
                    }
                    onChange={(_, checked) =>
                      props.setValue(
                        'nr15ActivityReview',
                        {
                          version: 1,
                          accepted: checked,
                          context: preview?.context || '',
                        },
                        { shouldDirty: true },
                      )
                    }
                  />
                }
              />
            )}
          </Stack>
        </Stack>
      </Box>
      <SModalButtons
        buttons={
          step === 2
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
