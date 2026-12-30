import { assessmentFinalButtons } from '@v2/features/sst-operational/assessment-final-buttons';
import { assessmentOpeningTarget } from '@v2/features/sst-operational/assessment-opening-target';
import { useModal } from 'core/hooks/useModal';
import { ModalEnum } from 'core/enums/modal.enums';
import { useMutUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { IEpi } from 'core/interfaces/api/IEpi';
import { Annex8NeutralizationControls } from '@v2/features/sst-operational/Annex8NeutralizationControls';
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, FormControlLabel, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useNr15ActivityPreview } from 'core/utils/use-nr15-activity-preview';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { Annex8AssessmentControls } from '@v2/features/sst-operational/Annex8AssessmentControls';
import { Annex8Conclusion } from '@v2/features/sst-operational/Annex8Diagnostic';
import {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { IUseModalActivity } from '../hooks/useModalAddActivity';
import { Annex13Timeline, Annex13SubTimeline } from './Annex13Timeline';
import { Annex13Substep } from './annex13-substeps';
import { ScenarioEvidence } from './BenzeneActivityWizard';
import {
  ANNEX8_WIZARD_STEPS,
  annex8WizardStepError,
} from './annex8-wizard-flow';

/** Reuses the shared workflow presentation, without a mandatory activity or normative selection. */
export function Annex8ActivityWizard(props: IUseModalActivity) {
  const [step, setStep] = useState(0),
    [notice, setNotice] = useState('');
  const { companyId } = useGetCompanyId(),
    router = useRouter();
  const value = props.watch(),
    row = props.data.occupationalRiskData || {};
  const workspaceId =
    (row as any).workspaceId || String(router.query.tabWorkspaceId || '');
  const query = useNr15ActivityPreview(companyId, workspaceId, row, value),
    preview = query.data;
  const { onStackOpenModal } = useModal();
  const updateEpi = useMutUpsertRiskData();
  const linkedEpis = useRef<IEpi[]>((row as any).epis || props.data.epis || []);
  const editEpi = (epiId: number) => {
    const epi = linkedEpis.current.find((item) => item.id === epiId);
    if (!epi || (row as any).canEditOnThisEntity === false) return;
    onStackOpenModal(ModalEnum.EPI_EPI_DATA, {
      ...epi,
      onSubmit: async (updated: Partial<IEpi> | null) => {
        if (!updated?.epiRiskData) return;
        const saved = await updateEpi.mutateAsync({
          id: row.id,
          companyId,
          workspaceId,
          riskFactorGroupDataId: row.riskFactorGroupDataId,
          riskId: row.riskId,
          homogeneousGroupId: row.homogeneousGroupId,
          hierarchyId: row.hierarchyId,
          epis: linkedEpis.current.map((item) =>
            item.id === epiId ? updated.epiRiskData! : item.epiRiskData,
          ),
          keepEmpty: true,
        });
        if (!saved?.id)
          throw new Error('Não foi possível atualizar o vínculo do EPI.');
        linkedEpis.current =
          saved.epis ||
          linkedEpis.current.map((item) =>
            item.id === epiId ? { ...item, ...updated } : item,
          );
        props.setValue(
          'nr15ActivityReview',
          { version: 1, accepted: false, context: '' },
          { shouldDirty: true },
        );
        await query.refetch();
      },
    });
  };
  const accepted =
    !!preview &&
    !query.isFetching &&
    !query.isError &&
    value.nr15ActivityReview?.accepted === true &&
    value.nr15ActivityReview.context === preview.context;
  const characterization = preview?.presentation?.characterization || [];
  const methodReady =
    value.annex8Assessment?.method === 'CONFIRMED' &&
    value.annex8Assessment?.representative === 'CONFIRMED';
  const sections: Annex13Substep[][] = [
    [
      {
        id: 'characterization',
        title: 'Caracterização existente',
        state: 'info',
        help: 'Consulte a descrição, os processos e as considerações do elemento. Não é necessário repetir a atividade nem compará-la com uma operação normativa.',
      },
    ],
    [
      {
        id: 'method',
        title: 'Metodologia e representatividade',
        state: methodReady ? 'complete' : 'pending',
        help: 'Confira a avaliação diária, as medições e as condições efetivamente examinadas.',
      },
      {
        id: 'neutralization',
        title: 'Neutralização por EPI',
        state: preview?.presentation?.neutralizationPending?.length
          ? 'pending'
          : 'info',
        help: 'Avalie a proteção por checklist declaratório ou detalhamento, sem alterar os resultados medidos.',
      },
      {
        id: 'consent',
        title: 'Confirmação profissional',
        state: accepted ? 'complete' : 'pending',
        help: 'O aceite é separado da consulta da caracterização e deve abranger as pendências técnicas.',
      },
    ],
    [
      {
        id: 'conclusion',
        title: 'Resultado e fundamentação',
        state: accepted && !preview?.pending ? 'complete' : 'pending',
        help: 'Mesmos textos utilizados em Diagnósticos e preparados para Word.',
      },
    ],
  ];
  const [active, setActive] = useState('method');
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
    value.activities,
    value.realActivity,
    query.isFetchedAfterMount,
    query.isFetching,
    query.isError,
    preview,
  ]);
  const current =
    step === 1
      ? sections[1].find((item) => item.id === active) || sections[1][0]
      : sections[step][0];
  const heading = useRef<HTMLHeadingElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    heading.current?.focus();
  }, [step, current.id]);
  const move = (next: number) => {
    if (props.loading) return;
    const error = annex8WizardStepError(next, accepted);
    if (error) {
      setNotice(error);
      setStep(1);
      setActive('consent');
      return;
    }
    setNotice('');
    setStep(next);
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
            onClick: () => {
              if (step === 1 && current.id === 'consent')
                setActive('neutralization');
              else if (step === 1 && current.id === 'neutralization')
                setActive('method');
              else move(step - 1);
            },
          },
        ]
      : []),
    step < 2
      ? {
          text: 'Avançar',
          type: 'button',
          arrowNext: true,
          disabled: props.loading,
          onClick: (event) => {
            event.preventDefault();
            if (step === 1 && current.id === 'method')
              setActive('neutralization');
            else if (step === 1 && current.id === 'neutralization')
              setActive('consent');
            else move(step + 1);
          },
        }
      : props.isDirty
        ? {
            text: preview?.pending ? 'Salvar rascunho' : 'Salvar avaliação',
            type: 'submit',
            disabled: props.loading || !accepted,
          }
        : { text: 'Fechar', type: 'button', onClick: props.onClose },
  ];
  const outcome = query.isFetching ? (
    <Typography color="text.primary">Conferindo avaliação…</Typography>
  ) : query.isError ? (
    <Alert severity="error">
      Não foi possível conferir a avaliação. Tente novamente antes de confirmar
      ou salvar.
    </Alert>
  ) : (
    <Annex8Conclusion result={preview?.presentation} />
  );
  return (
    <SModalPaper
      p={8}
      center
      component="form"
      aria-label="Avaliação de insalubridade da NR-15"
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
          if (step === 1 && current.id === 'method')
            setActive('neutralization');
          else if (step === 1 && current.id === 'neutralization')
            setActive('consent');
          else move(step + 1);
          return;
        }
        if (!accepted) {
          move(1);
          setActive('consent');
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
        title={`Insalubridade — NR-15, Anexo 8 — ${props.data.risk.name}`}
        onClose={props.onCloseUnsaved}
      />
      <Annex13Timeline
        label="Etapas da avaliação quantitativa do Anexo 8"
        steps={ANNEX8_WIZARD_STEPS}
        step={step}
        accessible={accepted ? 2 : 1}
        sections={sections}
        disabled={props.loading}
        onSelect={move}
      />
      <Box ref={scroll} sx={{ overflowY: 'auto', minHeight: 0, mt: 4, pr: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={6}
          sx={{ alignItems: 'flex-start' }}
        >
          <Box sx={{ width: { xs: '100%', md: 220 }, flexShrink: 0 }}>
            <Annex13SubTimeline
              hierarchicalNumbers
              stepLabel={ANNEX8_WIZARD_STEPS[step].label}
              step={step}
              sections={sections[step]}
              active={current.id}
              disabled={props.loading}
              onSelect={(id) => setActive(id)}
            />
          </Box>
          <Box sx={{ minWidth: 0, flex: 1, width: '100%', pb: 6 }}>
            <Typography
              component="h2"
              ref={heading}
              tabIndex={-1}
              color="text.primary"
              sx={{ fontSize: '1.1rem', fontWeight: 400, outline: 'none' }}
            >
              {step + 1}.{sections[step].indexOf(current) + 1} {current.title}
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
            {step === 0 && (
              <Stack spacing={6}>
                {query.isFetching ? (
                  <Typography>Carregando caracterização…</Typography>
                ) : query.isError ? (
                  <Alert severity="error">
                    Não foi possível consultar a caracterização.
                  </Alert>
                ) : characterization.length ? (
                  characterization.map((item: any) => (
                    <Stack key={item.originId + item.label} spacing={2}>
                      <Typography color="text.primary" fontWeight={400}>
                        {item.label}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.primary"
                        sx={{ whiteSpace: 'pre-wrap' }}
                      >
                        {item.text}
                      </Typography>
                    </Stack>
                  ))
                ) : (
                  <Alert severity="info">
                    Não há descrição contextual disponível nesta consulta. Isso
                    não exige preencher uma nova atividade neste formulário;
                    confira a caracterização e a representatividade da
                    avaliação.
                  </Alert>
                )}
                {value.realActivity?.trim() && (
                  <Stack spacing={2}>
                    <Typography color="text.primary">
                      Complemento anterior da avaliação
                    </Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {value.realActivity}
                    </Typography>
                  </Stack>
                )}
                <ScenarioEvidence data={props.data} />
              </Stack>
            )}
            {step === 1 && current.id === 'method' && (
              <Annex8AssessmentControls
                value={value.annex8Assessment}
                presentation={preview?.presentation}
                disabled={props.loading || updateEpi.isLoading}
                onChange={(next) => {
                  props.setValue('annex8Assessment', next, {
                    shouldDirty: true,
                  });
                  props.setValue(
                    'nr15ActivityReview',
                    { version: 1, accepted: false, context: '' },
                    { shouldDirty: true },
                  );
                }}
              />
            )}
            {step === 1 && current.id === 'neutralization' && (
              <Annex8NeutralizationControls
                value={value.annex8Assessment}
                presentation={preview?.presentation}
                selectionPending={query.isFetching || query.isError}
                disabled={props.loading || updateEpi.isLoading}
                onEditEpi={
                  (row as any).canEditOnThisEntity === false
                    ? undefined
                    : editEpi
                }
                onChange={(next) => {
                  props.setValue('annex8Assessment', next, {
                    shouldDirty: true,
                  });
                  props.setValue(
                    'nr15ActivityReview',
                    { version: 1, accepted: false, context: '' },
                    { shouldDirty: true },
                  );
                }}
              />
            )}
            {((step === 1 && current.id === 'consent') || step === 2) && (
              <Stack spacing={5}>
                {outcome}
                {step === 1 && (
                  <FormControlLabel
                    label="Revisei a avaliação quantitativa, a caracterização e a fundamentação do cenário atual, inclusive a avaliação específica do EPI quando aplicável, e assumo a responsabilidade pelas declarações e conclusões adotadas."
                    control={
                      <SCircularCheckbox
                        disabled={
                          !preview ||
                          !!preview?.presentation?.neutralizationPending
                            ?.length ||
                          query.isFetching ||
                          query.isError ||
                          props.loading
                        }
                        checked={accepted}
                        onChange={(_, checked) =>
                          props.setValue(
                            'nr15ActivityReview',
                            {
                              version: 1,
                              accepted: checked,
                              context: checked ? preview?.context || '' : '',
                            },
                            { shouldDirty: true },
                          )
                        }
                      />
                    }
                  />
                )}
              </Stack>
            )}
          </Box>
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
