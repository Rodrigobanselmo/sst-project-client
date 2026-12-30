import { annex7Missing } from 'core/utils/annex7-assessment';
import { useModal } from 'core/hooks/useModal';
import { ModalEnum } from 'core/enums/modal.enums';
import { useMutUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { IEpi } from 'core/interfaces/api/IEpi';
import { Annex7AssessmentControls } from '@v2/features/sst-operational/Annex7AssessmentControls';
import { PhysicalInsalubridadeConclusion } from '@v2/features/sst-operational/PhysicalInsalubridadeConclusion';
import { assessmentFinalButtons } from '@v2/features/sst-operational/assessment-final-buttons';
import { assessmentOpeningTarget } from '@v2/features/sst-operational/assessment-opening-target';
import { isAnnex8Risk } from 'core/utils/annex8-assessment';
import { Annex8AssessmentControls } from '@v2/features/sst-operational/Annex8AssessmentControls';
import { Annex8Conclusion } from '@v2/features/sst-operational/Annex8Diagnostic';
import { isAnnex9Risk } from 'core/utils/annex9-assessment';
import { Annex9AssessmentControls } from '@v2/features/sst-operational/Annex9AssessmentControls';
import { Annex9Conclusion } from '@v2/features/sst-operational/Annex9Diagnostic';
import { isAnnex10Risk } from 'core/utils/annex10-assessment';
import { Annex10AssessmentControls } from '@v2/features/sst-operational/Annex10AssessmentControls';
import { Annex10Conclusion } from '@v2/features/sst-operational/Annex10Diagnostic';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  FormControlLabel,
  Link,
  Stack,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/router';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useNr15ActivityPreview } from 'core/utils/use-nr15-activity-preview';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { IUseModalActivity } from '../hooks/useModalAddActivity';
import { ActivityForm } from './ActivityForm';
import { ScenarioEvidence } from './BenzeneActivityWizard';
import { Annex13Timeline, Annex13SubTimeline } from './Annex13Timeline';
import { Annex13Substep } from './annex13-substeps';
import { physicalReview } from 'core/utils/physical-review';
import { nr15ChemicalReview } from 'core/utils/risk-insalubrity';
export function Nr15ActivityWizard(props: IUseModalActivity) {
  const [step, setStep] = useState(0),
    [active, setActive] = useState<Record<number, string>>({}),
    [notice, setNotice] = useState('');
  const [aiPending, setAiPending] = useState(false),
    [hypothesisPending, setHypothesisPending] = useState(false);
  const { companyId } = useGetCompanyId();
  const router = useRouter();
  const value = props.watch();
  const row = props.data.occupationalRiskData || {};
  const workspaceId =
    (row as any).workspaceId || String(router.query.tabWorkspaceId || '');
  const query = useNr15ActivityPreview(companyId, workspaceId, row, value);
  const preview = query.data;
  // Only descriptive context is retained during recalculation, never a stale result or review context.
  const characterizationScope = JSON.stringify([
    companyId,
    workspaceId,
    row.id,
    props.data.risk.id,
  ]);
  const fetchedCharacterization = preview?.presentation?.characterization;
  const [characterizationCache, setCharacterizationCache] = useState<{
    scope: string;
    items: any[];
  }>({ scope: characterizationScope, items: [] });
  useEffect(() => {
    if (fetchedCharacterization !== undefined)
      setCharacterizationCache({
        scope: characterizationScope,
        items: fetchedCharacterization,
      });
  }, [characterizationScope, fetchedCharacterization]);
  const characterization =
    fetchedCharacterization ??
    (characterizationCache.scope === characterizationScope
      ? characterizationCache.items
      : []);

  const { onStackOpenModal } = useModal();
  const updateEpi = useMutUpsertRiskData();
  const linkedEpis = useRef<IEpi[]>((row as any).epis || props.data.epis || []);
  const editEpi = (epiId: number) => {
    const epi = linkedEpis.current.find((item) => item.id === epiId);
    if (
      !epi ||
      (row as any).canEditOnThisEntity === false ||
      updateEpi.isLoading
    )
      return;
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
    value.nr15ActivityReview?.accepted === true &&
    value.nr15ActivityReview.context === preview.context;
  const hasActivity =
    (!!value.realActivity?.trim() && value.realActivity.length <= 8000) ||
    ((String(props.data.risk.appendix) === '7' ||
      isAnnex10Risk(props.data.risk) ||
      isAnnex9Risk(props.data.risk)) &&
      !!characterization?.some((item: any) => item.text?.trim()));
  const choices = (value.activities || []).filter(
    (a: any) => a.activityType === 'INSALUBRIDADE',
  );
  const hasOptions = (props.data.risk.activities || []).some(
    (a: any) => a.activityType === 'INSALUBRIDADE',
  );
  const quantitative =
    !!row.isQuantity ||
    ['1', '2', '3', '5', '8', '11', '12'].includes(
      preview?.annex || props.data.risk.appendix || '',
    );
  const annex7 = String(props.data.risk.appendix) === '7';
  const annex7Row = {
    ...row,
    activities: value,
    epis: linkedEpis.current,
    epiToRiskFactorData: undefined,
    annex10Characterization: characterization,
  };
  const annex7Complete =
    annex7 && annex7Missing(value.annex7Assessment, annex7Row).length === 0;
  const vibration = isAnnex8Risk(props.data.risk);
  const cold = isAnnex9Risk(props.data.risk);
  const assessmentKey = cold ? 'annex9Assessment' : 'annex10Assessment';
  const AssessmentControls = cold
    ? Annex9AssessmentControls
    : Annex10AssessmentControls;
  const Conclusion = vibration
    ? Annex8Conclusion
    : cold
      ? Annex9Conclusion
      : annex7
        ? PhysicalInsalubridadeConclusion
        : Annex10Conclusion;
  const annex10 = cold || isAnnex10Risk(props.data.risk);
  const hypotheticalAnnex10 =
    annex10 && value[assessmentKey]?.hypothetical === true;
  const selected =
    annex7 || annex10 || quantitative || !hasOptions || !!choices.length;
  const done = (v: unknown): 'complete' | 'pending' =>
    v ? 'complete' : 'pending';
  const sections: Annex13Substep[][] = [
    [
      {
        id: 'activity',
        title: 'Descrever atividade',
        state: done(hasActivity),
        help: 'Descreva o trabalho efetivamente executado.',
      },
      {
        id: 'suggestion',
        title: 'Apoio da IA',
        state: aiPending ? 'pending' : 'optional',
        help: 'Gere, revise e decida usar ou ignorar.',
      },
    ],
    [
      {
        id: 'selection',
        title: annex7 ? 'Consultar hipótese normativa' : 'Selecionar hipótese',
        statusLabel: annex7 ? 'Consulta' : undefined,
        state: annex7
          ? 'info'
          : quantitative || !hasOptions
            ? choices.length
              ? 'complete'
              : 'optional'
            : done(selected),
        help:
          annex7 || annex10
            ? 'A referência normativa pode ser consultada sem seleção obrigatória. O enquadramento depende das condições e da inspeção examinadas na próxima etapa.'
            : quantitative
              ? 'Referências complementares opcionais. A conclusão depende das medições e da metodologia do anexo, não da escolha de uma operação qualitativa.'
              : hasOptions
                ? 'Selecione a referência aplicável.'
                : 'O enquadramento depende das condições e evidências do anexo; não há seleção de operação neste catálogo.',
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
        id: 'conditions',
        title: annex7
          ? 'Inspeção, proteção e decisão técnica'
          : vibration
            ? 'Metodologia e representatividade'
            : 'Condições e evidências',
        number: annex10 ? '3.1' : undefined,
        state: annex7
          ? done(annex7Complete)
          : annex10
            ? 'info'
            : preview?.pending
              ? 'pending'
              : vibration
                ? 'complete'
                : 'optional',
        statusLabel: annex10 ? 'Disponível' : undefined,
        help: annex7
          ? 'Aproveite a caracterização, confira a radiação, a exposição e a proteção. A conclusão automática considera essas condições.'
          : 'Consulte os dados registrados na caracterização. Medições e controles continuam nos seus campos próprios.',
      },
      ...(annex10
        ? ([
            {
              id: 'conditions-complement',
              number: '3.1.1',
              depth: 1,
              title: 'Complementação da fundamentação',
              state: 'optional',
              help: 'Referência de inspeção e complementação opcionais. Aproveite a caracterização existente e acrescente apenas o necessário.',
            },
            {
              id: 'conditions-hypothesis',
              number: '3.1.2',
              depth: 1,
              title: 'Atendimento à hipótese normativa',
              state: done(
                value[assessmentKey]?.condition &&
                  value[assessmentKey].condition !== 'UNKNOWN',
              ),
              help: 'Necessário para concluir o enquadramento: indique se a hipótese normativa é atendida. A opção pendente mantém a conclusão pendente de avaliação.',
            },
            {
              id: 'conditions-neutralization',
              number: '3.1.3',
              depth: 1,
              title: 'Neutralização',
              state: done(
                !!preview &&
                  value[assessmentKey] &&
                  !preview?.presentation?.neutralizationPending?.length,
              ),
              help: 'Avalie os controles e indique se a neutralização foi demonstrada. Reconhecer neutralização por EPI exige conferir o conjunto e suas declarações.',
            },
          ] as Annex13Substep[])
        : []),
      {
        id: 'consent',
        number: annex10 ? '3.2' : undefined,
        title: hypotheticalAnnex10
          ? 'Revisão do cenário'
          : 'Confirmação profissional',
        state: done(accepted),
        help: 'Revise o resultado técnico, inclusive suas pendências. Alterações no cenário exigem novo aceite.',
      },
    ],
    [
      {
        id: 'conclusion',
        title: 'Resultado e fundamentação',
        state: annex7
          ? accepted
            ? 'info'
            : 'pending'
          : done(accepted && !preview?.pending),
        statusLabel:
          annex7 && accepted
            ? preview?.pending
              ? 'Inconclusiva'
              : 'Consulta'
            : undefined,
        help: 'Mesma conclusão técnica utilizada em Diagnósticos e relatório.',
      },
      {
        id: 'saving',
        title: 'Conferir e salvar',
        state: done(accepted),
        help: 'O aceite da revisão não elimina pendências de medição ou evidência.',
      },
    ],
  ];
  const openingChosen = useRef(false);
  useEffect(() => {
    if (
      openingChosen.current ||
      !Array.isArray(value.activities) ||
      typeof value.realActivity !== 'string' ||
      !query.isFetchedAfterMount ||
      query.isFetching ||
      query.isError ||
      !preview
    )
      return;
    openingChosen.current = true;
    const target = assessmentOpeningTarget(sections);
    setStep(target.step);
    setActive((previous) => ({ ...previous, [target.step]: target.id }));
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
    sections[step].find((s) => s.id === active[step]) || sections[step][0];
  const select = (id: string) => setActive((p) => ({ ...p, [step]: id }));
  const heading = useRef<HTMLHeadingElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [step, current.id]);
  const move = (next: number) => {
    if (props.loading) return;
    if (next > step) {
      let at = -1,
        id = '';
      if (!hasActivity) {
        at = 0;
        id = 'activity';
      } else if (aiPending) {
        at = 0;
        id = 'suggestion';
      } else if (next > 1 && !selected) {
        at = 1;
        id = 'selection';
      } else if (next > 1 && hypothesisPending) {
        at = 1;
        id = 'hypothesis-ai';
      } else if (next > 2 && !accepted) {
        at = 2;
        id = 'consent';
      }
      if (at >= 0) {
        setStep(at);
        setActive((p) => ({ ...p, [at]: id }));
        setNotice('Conclua a subetapa indicada antes de avançar.');
        return;
      }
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
    ...(step > 0 || current.id !== 'activity'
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
            text: preview?.pending ? 'Salvar rascunho' : 'Salvar avaliação',
            type: 'submit',
            disabled: props.loading || !accepted,
          }
        : {
            text: 'Concluir revisão e sair',
            type: 'button',
            onClick: props.onClose,
          },
  ];
  const reference =
    physicalReview(props.data.risk)?.nr15 ||
    nr15ChemicalReview(props.data.risk);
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
      onSubmit={(e) => {
        e.preventDefault();
        if (step < 3) {
          move(step + 1);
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
        void props.handleSubmit(props.onSubmit as any)(e);
      }}
    >
      <SModalHeader
        title={`Insalubridade — NR-15, Anexo ${preview?.annex || props.data.risk.appendix || reference?.annex || /_(\d+[A-Z]?)$/.exec((props.data.risk as any).insalubridade || '')?.[1] || 'a confirmar'} — ${props.data.risk.name}`}
        onClose={props.onCloseUnsaved}
      />
      <Annex13Timeline
        label="Etapas da avaliação de insalubridade"
        step={step}
        accessible={accepted ? 3 : 2}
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
              step={step}
              sections={sections[step]}
              active={current.id}
              onSelect={select}
              disabled={props.loading}
            />
          </Box>
          <Box sx={{ minWidth: 0, flex: 1, width: '100%', pb: 6 }}>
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
                <Typography color="text.primary">
                  {reference?.condition ||
                    'Consulte as condições específicas da operação e as referências selecionadas.'}
                </Typography>
                {(vibration || !!preview?.presentation) && (
                  <>
                    {preview?.presentation?.basisParagraphs?.map(
                      (text: string, i: number) => (
                        <Typography
                          key={i}
                          variant="body2"
                          color="text.primary"
                        >
                          {text}
                        </Typography>
                      ),
                    )}
                    {preview?.presentation?.sources?.map((source: any) => (
                      <Link
                        key={source.url}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {source.label}
                      </Link>
                    ))}
                  </>
                )}
                {choices.map((a: any, i: number) => (
                  <Typography color="text.primary" key={i}>
                    {a.normativeReference} — {a.description}
                    {a.subActivity ? ' — ' + a.subActivity : ''}
                  </Typography>
                ))}
              </Stack>
            )}
            {step === 2 &&
              (current.id === 'conditions' ||
                (annex10 && current.id.startsWith('conditions-'))) && (
                <Stack spacing={5}>
                  {current.id === 'conditions' && (
                    <ScenarioEvidence data={props.data} />
                  )}
                  {annex7 && (
                    <Annex7AssessmentControls
                      row={annex7Row}
                      onEditEpi={
                        (row as any).canEditOnThisEntity === false
                          ? undefined
                          : editEpi
                      }
                      value={value.annex7Assessment}
                      disabled={props.loading || updateEpi.isLoading}
                      onChange={(next) => {
                        props.setValue('annex7Assessment', next, {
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
                  {vibration && (
                    <Annex8AssessmentControls
                      value={value.annex8Assessment}
                      presentation={preview?.presentation}
                      disabled={props.loading}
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
                  {annex10 && (
                    <AssessmentControls
                      section={
                        current.id === 'conditions'
                          ? 'overview'
                          : current.id === 'conditions-complement'
                            ? 'complement'
                            : current.id === 'conditions-hypothesis'
                              ? 'hypothesis'
                              : 'neutralization'
                      }
                      presentation={preview?.presentation}
                      loadingCharacterization={query.isFetching}
                      characterization={preview?.presentation?.characterization}
                      value={value[assessmentKey]}
                      disabled={props.loading}
                      onChange={(next) => {
                        props.setValue(assessmentKey, next, {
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
                  <Typography
                    color="text.primary"
                    sx={{ whiteSpace: 'pre-wrap' }}
                  >
                    {annex10
                      ? 'Confira a caracterização existente, indique o atendimento ao critério e confirme sua avaliação. Complemente apenas o necessário.'
                      : row.isQuantity
                        ? 'Avaliação quantitativa: confira as medições e a metodologia no campo de avaliação quantitativa da caracterização. A conclusão abaixo utiliza essas mesmas evidências.'
                        : 'Avaliação qualitativa: confira a atividade selecionada e as condições de exposição.'}
                  </Typography>
                </Stack>
              )}
            {((step === 2 && current.id === 'consent') ||
              (step === 3 && current.id === 'conclusion')) && (
              <Stack spacing={5}>
                {query.isFetching ? (
                  <Typography color="text.primary">
                    Conferindo avaliação…
                  </Typography>
                ) : query.isError ? (
                  <Alert severity="error">
                    Não foi possível conferir a prévia. O aceite e o salvamento
                    permanecem bloqueados.
                  </Alert>
                ) : annex10 || vibration ? (
                  <Conclusion result={preview?.presentation} />
                ) : preview?.presentation ? (
                  <PhysicalInsalubridadeConclusion
                    result={preview.presentation}
                  />
                ) : (
                  <Typography
                    color="text.primary"
                    sx={{ whiteSpace: 'pre-wrap' }}
                  >
                    {preview?.text}
                  </Typography>
                )}
                {step === 2 && (
                  <FormControlLabel
                    label={
                      annex10
                        ? `Confirmo que revisei a caracterização e que as informações registradas fundamentam minha avaliação quanto ao critério apresentado do Anexo ${cold ? '9' : '10'}.`
                        : 'Revisei a avaliação e sua fundamentação para o cenário atual, inclusive as pendências indicadas.'
                    }
                    control={
                      <SCircularCheckbox
                        disabled={
                          !preview ||
                          query.isFetching ||
                          query.isError ||
                          (annex10 &&
                            !!preview?.presentation?.neutralizationPending
                              ?.length)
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
            {step === 3 && current.id === 'saving' && (
              <Typography color="text.primary">
                Confira o resultado antes de salvar. Medições e evidências
                ausentes continuam sendo pendências técnicas.
              </Typography>
            )}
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
