import { assessmentFinalButtons } from './assessment-final-buttons';
import { darken } from '@mui/material/styles';
import { assessmentOpeningTarget } from './assessment-opening-target';
import EditOutlined from '@mui/icons-material/EditOutlined';
import { useModal } from 'core/hooks/useModal';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { ModalEnum } from 'core/enums/modal.enums';
import { useMutUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { IEpi } from 'core/interfaces/api/IEpi';
import { linkedEpiEditPayload } from './linked-epi-edit';
import { canSelectNeutralizationEpi, neutralizationEpiSelection } from './neutralization-epi-selection';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from 'react-query';
import {
  Alert,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  Stack,
  Typography,
  TextField,
  MenuItem,
  RadioGroup,
  Radio,
  FormControlLabel,
  Link,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { api } from 'core/services/apiClient';
import {
  Annex13Timeline,
  Annex13SubTimeline,
} from 'components/organisms/modals/ModalAddActivity/components/Annex13Timeline';
import { ScenarioEvidence } from 'components/organisms/modals/ModalAddActivity/components/BenzeneActivityWizard';
import { PhysicalInsalubridadeConclusion } from './PhysicalInsalubridadeConclusion';
import {
  ANNEX11_ASSESSMENT_STEPS,
  annex11AssessmentSections,
  annex11SavedNeutralization,
  annex11NeutralizationDirty,
  nextAnnex11AssessmentLocation,
} from './annex11-assessment-flow';
import { SstDateField, useSstDateValidity } from './SstDateField';
import { esocialFormFieldsSx } from './EsocialFormSection';
const declarationLabels: Record<string, string> = {
  selection:
    'Confirmo a seleção e o dimensionamento adequados da proteção para o agente, as concentrações e as limitações de uso.',
  task: 'Confirmo a adequação à tarefa, ao usuário, aos demais EPIs e às vias de exposição pertinentes.',
  fitness: 'Confirmo a aptidão pertinente ao uso do respirador.',
  fit: 'Confirmo o ajuste adequado e o atendimento aos requisitos de vedação aplicáveis ao equipamento e ao usuário.',
  implementation:
    'Confirmo o cumprimento dos requisitos aplicáveis de uso e gestão do PPR, incluindo treinamento, conservação e manutenção.',
  filters:
    'Confirmo a compatibilidade dos filtros/cartuchos e os critérios adequados de substituição para as condições reais.',
  air: 'Confirmo o atendimento aos requisitos aplicáveis de ar respirável, suprimento/autonomia e operação do equipamento.',
};
const labels: Record<string, string> = {
  efficientlyCheck: 'Eficaz',
  epcCheck: 'Medidas coletivas/administrativas consideradas',
  longPeriodsCheck: 'Condições de funcionamento',
  validationCheck: 'Validade',
  tradeSignCheck: 'Periodicidade de troca',
  sanitationCheck: 'Higienização',
  maintenanceCheck: 'Manutenção',
  unstoppedCheck: 'Uso ininterrupto',
  trainingCheck: 'Treinamento',
};
export function isAnnex11NeutralizationRisk(risk: any, row: any) {
  return (
    String(risk?.appendix) === '11' &&
    (row?.json?.type === 'QUI' ||
      row?.json?.chemicalMeasurementVersion === 1) &&
    !row?.activities?.annex13Declaration &&
    !(row?.activities?.activities || []).some(
      (a: any) => a.activityType === 'INSALUBRIDADE',
    )
  );
}
export function Annex11NeutralizationDialog({
  row,
  workspaceId,
  onClose,
  readOnly = false,
  annex = 11,
  criteria,
  extraDirty = false,
  extraSaving = false,
  onSaveCriteria,
  criteriaSaveDisabled = false,
}: any) {
  const { companyId } = useGetCompanyId();
  const cache = useQueryClient();
  const { onStackOpenModal } = useModal();
  const { isOpen } = useRegisterModal();
  const epiEditorOpen = isOpen(ModalEnum.EPI_EPI_DATA);
  const updateEpi = useMutUpsertRiskData();
  const linkedEpis = useRef<IEpi[]>(row?.epis || []);
  const [epiNotice, setEpiNotice] = useState('');
  const [saveNotice, setSaveNotice] = useState('');
  const [saveNoticeSeverity, setSaveNoticeSeverity] = useState<
    'success' | 'warning' | 'info'
  >('info');
  const unit = workspaceId || row?.workspaceId;
  const url = `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row?.riskFactorGroupDataId}/assessment/${row?.id}/annex${annex}-neutralization`;
  const query = useQuery(
    [`annex${annex}-neutralization`, companyId, row?.id, unit],
    async () => (await api.get(url, { params: { workspaceId: unit } })).data,
    { enabled: !!companyId && !!row?.id && !!unit, retry: false, staleTime: 0 },
  );
  const [location, setLocation] = useState({
    step: 0,
    active: 'characterization',
  });
  const draftContext = useRef('');
  const draftRevision = useRef('');
  const initialDraft = useRef<any>(null);
  const { preventUnwantedChanges } = usePreventAction();
  const heading = useRef<HTMLHeadingElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'DECLARATORY' | 'EVIDENCE' | null>(null);
  const [draft, setDraft] = useState<any>(null),
    [saving, setSaving] = useState(false),
    [error, setError] = useState('');
  const { datesValid, dateFieldValidity } = useSstDateValidity();
  const neutralizationDirty = annex11NeutralizationDirty(initialDraft.current, draft);
  const editingNeutralization = !!mode || neutralizationDirty;
  useEffect(() => {
    if (
      query.isFetchedAfterMount &&
      !query.isFetching &&
      query.data &&
      !draft
    ) {
      const p = query.data.proof;
      const initial = {
        mode: p?.mode || 'EVIDENCE',
        declarations: p?.declarations || {},
        kind:
          p?.kind ||
          (query.data.epis.length &&
          query.data.epis.every((e: any) => /adução|autônom/i.test(e.equipment))
            ? 'AIR'
            : 'FILTER'),
        epiIds: p?.epiIds || [],
        evidence: p?.evidence || {},
        basis: p?.basis || '',
        reviewDate: p?.reviewDate || '',
        validUntil: p?.validUntil || '',
        accepted: false,
      };
      initialDraft.current = initial;
      draftContext.current = query.data.context;
      draftRevision.current = query.data.revision;
      setDraft(initial);
    }
  }, [query.data, query.isFetchedAfterMount, query.isFetching, draft]);
  useEffect(() => {
    if (
      query.data &&
      !mode &&
      !extraDirty &&
      draft &&
      JSON.stringify(draft) === JSON.stringify(initialDraft.current)
    ) {
      draftContext.current = query.data.context;
      draftRevision.current = query.data.revision;
    }
  }, [query.data, mode, extraDirty, draft]);
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    heading.current?.focus();
  }, [location.step, location.active]);
  const change = (patch: any) =>
    setDraft((d: any) => ({
      ...d,
      ...patch,
      accepted: patch.accepted === true,
    }));
  const close = () => {
    if (saving || extraSaving || epiEditorOpen || updateEpi.isLoading) return;
    if (
      !readOnly &&
      draft &&
      initialDraft.current &&
      preventUnwantedChanges(
        { draft: initialDraft.current, criteria: false },
        { draft, criteria: extraDirty },
        onClose,
      )
    )
      return;
    onClose();
  };
  const save = async (decision: string) => {
    if (
      saving ||
      extraSaving ||
      extraDirty ||
      readOnly ||
      query.isError ||
      query.isFetching ||
      !datesValid ||
      !draft ||
      (decision === 'DRAFT' && draft.accepted)
    )
      return;
    setSaving(true);
    setError('');
    try {
      const saved = (
        await api.post(
          url,
          {
            ...draft,
            decision,
            context: draftContext.current,
            revision: draftRevision.current,
          },
          { params: { workspaceId: unit } },
        )
      ).data;
      const refreshed = await query.refetch();
      const data = (!refreshed.isError && refreshed.data) || saved;
      const next = annex11SavedNeutralization(draft, data);
      initialDraft.current = next;
      draftContext.current = data.context;
      draftRevision.current = data.revision;
      setDraft(next);
      setMode(null);
      setEpiNotice('');
      await cache.invalidateQueries();
      const conclusion = await report.refetch();
      const confirmed = ['DECLARED', 'DEMONSTRATED'].includes(data.status);
      const refreshFailed = refreshed.isError || conclusion.isError;
      setSaveNoticeSeverity(
        refreshFailed || (decision === 'CONFIRM' && !confirmed)
          ? 'warning'
          : decision === 'CONFIRM'
            ? 'success'
            : 'info',
      );
      setSaveNotice(
        refreshFailed
          ? 'A avaliação foi salva, mas não foi possível atualizar a consulta. Confira a conclusão ao reabrir a avaliação.'
          : decision === 'CONFIRM'
            ? confirmed
              ? 'Neutralização confirmada. A conclusão foi atualizada; a revisão final é somente para conferência.'
              : 'A revisão foi salva, mas as condições atuais exigem nova conferência da neutralização.'
            : 'Pendência salva. A neutralização ainda não foi confirmada.',
      );
    } catch (e: any) {
      const m = e?.response?.data?.message;
      setError(
        Array.isArray(m)
          ? m.join(' ')
          : typeof m === 'string'
            ? m
            : 'Não foi possível confirmar a gravação. Confira os dados e tente novamente.',
      );
    } finally {
      setSaving(false);
    }
  };
  const editEpi = (epiId: number) => {
    const epi = linkedEpis.current.find((e) => e.id === epiId);
    if (!epi || readOnly || saving || extraSaving || updateEpi.isLoading)
      return;
    onStackOpenModal(ModalEnum.EPI_EPI_DATA, {
      ...epi,
      onSubmit: async (updated: Partial<IEpi> | null) => {
        if (!updated?.epiRiskData) return;
        const saved = await updateEpi.mutateAsync(
          linkedEpiEditPayload(
            row,
            linkedEpis.current,
            epiId,
            updated,
            companyId,
            unit,
          ),
        );
        if (!saved?.id)
          throw new Error('Não foi possível confirmar a atualização do EPI.');
        linkedEpis.current =
          saved.epis ||
          linkedEpis.current.map((e) =>
            e.id === epiId ? { ...e, ...updated } : e,
          );
        change({ accepted: false });
        const refreshed = await query.refetch();
        if (refreshed.data && !refreshed.isError) {
          draftContext.current = refreshed.data.context;
          draftRevision.current = refreshed.data.revision;
        }
        await report.refetch();
        setEpiNotice(
          'Respostas do EPI atualizadas. O rascunho foi preservado; revise as condições e as declarações antes de confirmar novamente a neutralização.',
        );
      },
    });
  };
  const existingReady =
    !!draft?.epiIds?.length &&
    draft.epiIds.every((id: number) => {
      const epi = query.data?.epis.find((e: any) => e.id === id);
      return epi && Object.values(epi.checks).every(Boolean);
    });
  const applicable = (query.data?.requirements || []).filter(
    (r: any) => !r.kind || r.kind === draft?.kind,
  );
  const allDeclared =
    applicable.length > 0 &&
    applicable.every((r: any) => draft?.declarations?.[r.id] === true);
  const complete =
    !!draft &&
    !!draft.reviewDate &&
    !!draft.validUntil &&
    ((mode || draft?.mode) === 'DECLARATORY'
      ? allDeclared
      : draft.basis.trim().length >= 40 &&
        applicable.every(
          (r: any) => (draft.evidence[r.id] || '').trim().length >= 20,
        ));
  const choose = (choice: 'DECLARATORY' | 'EVIDENCE') => {
    setSaveNotice('');
    setMode(choice);
    change({ mode: choice });
  };

  const report = useQuery(
    [
      `annex${annex}-report-conclusion`,
      companyId,
      unit,
      row?.riskFactorGroupDataId,
      row?.id,
      query.data?.context,
      query.data?.history?.length,
    ],
    async ({ signal }) =>
      (
        await api.get(
          `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/annex${annex}-conclusion`,
          { params: { workspaceId: unit }, signal },
        )
      ).data,
    { enabled: !!companyId && !!row?.id && !!unit, retry: false, staleTime: 0 },
  );
  const sections = annex11AssessmentSections(
    query.data?.status,
    draft?.accepted === true,
    editingNeutralization,
    criteria
      ? { complete: query.data?.criteriaComplete === true, dirty: extraDirty }
      : undefined,
  );
  const openingChosen = useRef(false);
  useEffect(() => {
    if (
      openingChosen.current ||
      !draft ||
      !query.isFetchedAfterMount ||
      query.isFetching ||
      query.isError
    )
      return;
    openingChosen.current = true;
    const target = assessmentOpeningTarget(sections);
    setLocation({ step: target.step, active: target.id });
  }, [
    sections,
    draft,
    query.isFetchedAfterMount,
    query.isFetching,
    query.isError,
  ]);
  if (annex === 12)
    for (const group of sections)
      for (const section of group)
        section.help = section.help?.replace(/Anexo 11/g, 'Anexo 12');
  const current =
    sections[location.step].find((item) => item.id === location.active) ||
    sections[location.step][0];
  const scenario = query.data?.scenario;
  const stale =
    !!query.data &&
    !!draftContext.current &&
    (query.data.context !== draftContext.current ||
      (annex === 12 && query.data.revision !== draftRevision.current)) &&
    (editingNeutralization || extraDirty);
  const navigate = (direction: -1 | 1) => {
    if (!saving && !extraSaving)
      setLocation(
        nextAnnex11AssessmentLocation(
          location.step,
          current.id,
          direction,
          !!criteria,
        ),
      );
  };
  const result = (
    <Stack spacing={5}>
      {(editingNeutralization || extraDirty) && (
        <Alert severity="info">
          A conclusão abaixo corresponde à avaliação salva. As alterações deste
          formulário só serão incorporadas após salvar a respectiva avaliação:
          critérios específicos do agente ou neutralização.
        </Alert>
      )}
      {report.isError ? (
        <Alert severity="error">
          Não foi possível consultar a conclusão atual. Os dados do formulário
          foram preservados.
        </Alert>
      ) : report.isLoading ? (
        <Typography color="text.primary">
          Carregando resultado e cargos abrangidos…
        </Typography>
      ) : (
        <PhysicalInsalubridadeConclusion result={report.data} />
      )}
    </Stack>
  );
  const buttons: any[] =
    location.step === 2
      ? assessmentFinalButtons(
          [{ text: 'Voltar', type: 'button', onClick: () => navigate(-1), disabled: saving || extraSaving }],
          close,
          saving || extraSaving,
          !readOnly && (extraDirty || editingNeutralization)
            ? {
                text: 'Salvar avaliação',
                type: 'button',
                loading: saving || extraSaving,
                onClick: extraDirty ? onSaveCriteria : () => save(draft?.accepted ? 'CONFIRM' : 'DRAFT'),
                disabled: saving || extraSaving || query.isError || query.isFetching ||
                  (extraDirty
                    ? !onSaveCriteria || criteriaSaveDisabled
                    : !draft || !datesValid || stale || (draft.accepted && (!existingReady || !complete))),
              }
            : undefined,
        )
      : [
          {
            text: readOnly || !mode ? 'Fechar' : 'Cancelar',
            onClick: close,
            disabled: saving,
          },
          ...(location.step > 0 || current.id !== 'characterization'
            ? [
                {
                  text: 'Voltar',
                  onClick: () => navigate(-1),
                  disabled: saving,
                },
              ]
            : []),
          ...(current.id === 'neutralization' && !!mode && !readOnly
            ? mode
              ? [
                  {
                    text: 'Salvar pendência',
                    appearance: 'glass',
                    onClick: () => save('DRAFT'),
                    disabled:
                      saving ||
                      extraSaving ||
                      extraDirty ||
                      readOnly ||
                      query.isError ||
                      query.isFetching ||
                      !draft ||
                      draft.accepted ||
                      !datesValid ||
                      stale,
                  },
                  {
                    text: 'Confirmar neutralização',
                    onClick: () => save('CONFIRM'),
                    disabled:
                      saving ||
                      extraSaving ||
                      extraDirty ||
                      readOnly ||
                      query.isError ||
                      query.isFetching ||
                      !draft?.accepted ||
                      !existingReady ||
                      !complete ||
                      !datesValid ||
                      stale,
                  },
                ]
              : []
            : location.step < 2
              ? [
                  {
                    text: 'Avançar',
                    appearance:
                      current.id === 'identification'
                        ? 'brand-light'
                        : 'brand-heavy',
                    arrowNext: true,
                    onClick: () => navigate(1),
                    disabled: saving,
                  },
                ]
              : []),
        ];
  return (
    <Dialog
      open
      fullWidth
      maxWidth="lg"
      scroll="paper"
      disableEnforceFocus={epiEditorOpen}
      disableEscapeKeyDown={epiEditorOpen}
      onClose={close}
      aria-labelledby="annex11-neutralization-title"
      PaperProps={{
        sx: {
          borderRadius: '24px',
          maxHeight: 'calc(100dvh - 32px)',
          color: 'text.primary',
        },
      }}
    >
      <DialogTitle
        id="annex11-neutralization-title"
        sx={{
          display: 'flex',
          gap: 6,
          alignItems: 'center',
          fontWeight: 400,
          color: 'text.primary',
        }}
      >
        <Typography
          color="text.primary"
          component="span"
          sx={{
            flex: 1,
            fontSize: '20px',
            fontWeight: 400,
            color: 'text.primary',
          }}
        >
          Insalubridade — NR-15, Anexo {annex}
          {scenario?.riskName ? ` — ${scenario.riskName}` : ''}
        </Typography>
        <SActionButton
          aria-label={`Fechar avaliação do Anexo ${annex}`}
          onClick={close}
          disabled={saving}
        >
          <CloseRoundedIcon />
        </SActionButton>
      </DialogTitle>
      <Box sx={{ px: 8 }}>
        <Annex13Timeline
          steps={ANNEX11_ASSESSMENT_STEPS}
          label={`Etapas da avaliação do Anexo ${annex}`}
          step={location.step}
          accessible={2}
          sections={sections}
          disabled={saving}
          onSelect={(step) =>
            setLocation({ step, active: sections[step][0].id })
          }
        />
      </Box>
      <DialogContent ref={scroll} sx={{ ...esocialFormFieldsSx, pt: 4, pb: 4 }}>
        {saveNotice && (
          <Alert severity={saveNoticeSeverity}>{saveNotice}</Alert>
        )}
        {query.isLoading && (
          <Typography color="text.primary">
            Carregando avaliação e caracterização…
          </Typography>
        )}
        {(query.isError || !unit) && (
          <Alert severity="error">
            Não foi possível consultar esta avaliação. Confira o estabelecimento
            e reabra Enquadramento.
          </Alert>
        )}
        {stale && (
          <Alert severity="warning">
            O cenário foi alterado em outra edição. O rascunho foi preservado;
            reabra Enquadramento após conferir as alterações antes de salvar.
          </Alert>
        )}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={6}
          sx={{ alignItems: 'flex-start', mt: 4 }}
        >
          <Box sx={{ width: { xs: '100%', md: 220 }, flexShrink: 0 }}>
            <Annex13SubTimeline
              step={location.step}
              stepLabel={ANNEX11_ASSESSMENT_STEPS[location.step].label}
              sections={sections[location.step]}
              active={current.id}
              disabled={saving}
              onSelect={(active) => setLocation({ ...location, active })}
            />
          </Box>
          <Stack
            spacing={6}
            sx={{ minWidth: 0, flex: 1, width: '100%', pb: 6 }}
          >
            <Typography
              color="text.primary"
              component="h2"
              ref={heading}
              tabIndex={-1}
              sx={{ fontSize: '1.1rem', fontWeight: 400, outline: 'none' }}
            >
              {location.step + 1}.{sections[location.step].indexOf(current) + 1}{' '}
              {current.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {current.help}
            </Typography>
            {current.id === 'characterization' && scenario && (
              <Stack spacing={6}>
                {(scenario.characterization || []).map((section: any) => (
                  <Stack key={section.originId + section.label} spacing={2}>
                    <Typography color="text.primary">
                      {section.label}
                    </Typography>
                    <Typography
                      color="text.primary"
                      variant="body2"
                      sx={{ whiteSpace: 'pre-wrap' }}
                    >
                      {section.text}
                    </Typography>
                  </Stack>
                ))}
                {!!scenario.realActivity && (
                  <Stack spacing={2}>
                    <Typography color="text.primary">
                      Atividade examinada
                    </Typography>
                    <Typography
                      color="text.primary"
                      variant="body2"
                      sx={{ whiteSpace: 'pre-wrap' }}
                    >
                      {scenario.realActivity}
                    </Typography>
                  </Stack>
                )}
                {!scenario.characterization?.length &&
                  !scenario.realActivity && (
                    <Alert severity="info">
                      Não há descrição de atividade disponível para consulta
                      neste contexto. Esta ausência não cria um novo requisito
                      para o enquadramento quantitativo.
                    </Alert>
                  )}
                <ScenarioEvidence
                  data={
                    {
                      occupationalRiskData: scenario,
                      epis: scenario.epis,
                      exposure: scenario.exposure,
                    } as any
                  }
                />
              </Stack>
            )}
            {current.id === 'identification' && criteria}
            {current.id === 'quantitative' && result}
            {current.id === 'neutralization' && (
              <>
                {annex === 12 && (
                  <Alert severity="info">
                    A concentração ambiental, a fração coletada e os limites
                    permanecem inalterados. CA, campo Eficaz ou divisão por
                    fator nominal de proteção não comprovam neutralização. A
                    confirmação exige critérios quantitativos completos e
                    avaliação profissional da proteção nas condições reais. No
                    asbesto, não autoriza uso nem afasta restrições; a conclusão
                    trabalhista permanece separada da previdenciária.
                  </Alert>
                )}
                {query.data?.proof && (
                  <Alert
                    severity={
                      ['DECLARED', 'DEMONSTRATED'].includes(query.data.status)
                        ? 'success'
                        : 'warning'
                    }
                  >
                    {['DECLARED', 'DEMONSTRATED'].includes(query.data.status)
                      ? 'Neutralização confirmada e salva. Não é necessário confirmar novamente para consultar ou fechar.'
                      : query.data.proof.decision === 'DRAFT'
                        ? 'Existe uma pendência salva. A neutralização ainda não foi confirmada.'
                        : 'A confirmação anterior exige nova revisão das condições atuais.'}
                    {query.data.proof.reviewDate &&
                      ` Data da revisão: ${query.data.proof.reviewDate.split('-').reverse().join('/')}.`}
                    {query.data.proof.validUntil &&
                      ` Revalidar até: ${query.data.proof.validUntil.split('-').reverse().join('/')}.`}
                  </Alert>
                )}
                <TextField
                  select
                  fullWidth
                  label="Modalidade da avaliação de neutralização"
                  value={mode || ''}
                  disabled={
                    !draft || query.isFetching || query.isError || saving
                  }
                  onChange={(e) => {
                    if (e.target.value)
                      choose(e.target.value as 'DECLARATORY' | 'EVIDENCE');
                    else {
                      setMode(null);
                      change({ accepted: false });
                    }
                  }}
                  helperText="Escolha uma modalidade para registrar ou revisar a neutralização. A consulta da caracterização não altera esta avaliação."
                >
                  <MenuItem value="">Somente consulta</MenuItem>
                  <MenuItem value="DECLARATORY">
                    Checklist declaratório
                  </MenuItem>
                  <MenuItem value="EVIDENCE">Registro de evidências</MenuItem>
                </TextField>
                {!mode && (
                  <Typography color="text.primary" variant="body2">
                    As duas modalidades preservam o responsável, a data e o
                    histórico. O SimpleSST não certifica a eficácia física do
                    equipamento.
                    {query.data?.proof
                      ? ` Modalidade da última revisão: ${query.data.proof.mode === 'DECLARATORY' ? 'Checklist declaratório' : 'Registro de evidências'}.`
                      : ''}
                  </Typography>
                )}
                {query.data && draft && mode && (
                  <>
                    <Alert severity="info">
                      {mode === 'DECLARATORY'
                        ? 'Checklist declaratório: confirme o cumprimento dos requisitos aplicáveis. Não é necessário cadastrar documentos ou descrever evidências nesta modalidade.'
                        : 'Registro de evidências: identifique os documentos ou registros e fundamente a conclusão.'}{' '}
                      A concentração ambiental e os alertas preventivos são
                      preservados. O CA e o campo “Eficaz” isoladamente não
                      substituem esta avaliação.
                    </Alert>
                    <Alert
                      severity={
                        ['DEMONSTRATED', 'DECLARED'].includes(query.data.status)
                          ? 'success'
                          : 'warning'
                      }
                    >
                      {query.data.text}
                    </Alert>
                    <Typography color="text.primary">
                      EPIs já vinculados à avaliação
                    </Typography>
                    {!query.data.epis.length && (
                      <Alert severity="warning">
                        Nenhum EPI vinculado. Adicione o equipamento na coluna
                        EPI e confira suas respostas de eficácia antes de
                        reconhecer neutralização.
                      </Alert>
                    )}
                    {epiNotice && <Alert severity="info">{epiNotice}</Alert>}
                    {query.data.epis.map((epi: any) => (
                      <Stack key={epi.id} spacing={3}>
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          spacing={4}
                          sx={{
                            alignItems: { xs: 'stretch', sm: 'center' },
                            justifyContent: 'space-between',
                          }}
                        >
                          <FormControlLabel
                            sx={{
                              m: 0,
                              '& .MuiFormControlLabel-label': {
                                color: 'text.primary',
                              },
                            }}
                            disabled={readOnly || saving || extraSaving || updateEpi.isLoading || query.isFetching || query.isError || !canSelectNeutralizationEpi(epi)}
                            control={
                              <SCircularCheckbox
                                checked={draft.epiIds.includes(epi.id)}
                                onChange={(e) => {
                                  if (readOnly || saving || extraSaving || updateEpi.isLoading || query.isFetching || query.isError || !canSelectNeutralizationEpi(epi)) return;
                                  change({ epiIds: neutralizationEpiSelection(draft.epiIds, epi, e.target.checked) });
                                }}
                              />
                            }
                            label={`${epi.equipment} — CA ${epi.ca}`}
                          />
                          <SActionButton
                            startIcon={<EditOutlined />}
                            appearance="glass"
                            aria-label={`Editar EPI — CA ${epi.ca}`}
                            disabled={
                              readOnly ||
                              saving ||
                              extraSaving ||
                              updateEpi.isLoading ||
                              !linkedEpis.current.some((e) => e.id === epi.id)
                            }
                            onClick={() => editEpi(epi.id)}
                            sx={{
                              flexShrink: 0,
                              alignSelf: { xs: 'flex-start', sm: 'center' },
                            }}
                          >
                            Editar EPI
                          </SActionButton>
                        </Stack>
                        {!canSelectNeutralizationEpi(epi) && (
                          <Typography variant="body2" color="text.secondary">
                            Seleção indisponível: este EPI não está marcado como eficaz. Use Editar EPI e salve a revisão para habilitá-lo.
                          </Typography>
                        )}
                        <Typography variant="body2" color="text.primary">
                          {Object.entries(epi.checks).map(([k, v], index) => (
                            <Box component="span" key={k}>
                              {index > 0 ? ' · ' : ''}
                              {labels[k] || k}:{' '}
                              <Box
                                component={v ? 'span' : 'strong'}
                                sx={
                                  v
                                    ? undefined
                                    : {
                                        fontWeight: 700,
                                        color: (theme) =>
                                          theme.palette.mode === 'dark'
                                            ? theme.palette.warning.main
                                            : darken(
                                                theme.palette.warning.main,
                                                0.5,
                                              ),
                                      }
                                }
                              >
                                {v ? 'Sim' : 'Não'}
                              </Box>
                            </Box>
                          ))}
                        </Typography>
                      </Stack>
                    ))}
                    <Typography variant="body2" color="text.secondary">
                      Respostas consultadas no vínculo existente do EPI. Use
                      Editar EPI para revisar essas respostas; elas não são
                      repetidas nesta comprovação.
                    </Typography>
                    <Typography color="text.primary">
                      Comprovação específica do cenário
                    </Typography>
                    <RadioGroup
                      sx={{
                        '& .MuiFormControlLabel-label': {
                          color: 'text.primary',
                        },
                      }}
                      aria-label="Tipo de proteção respiratória"
                      value={draft.kind}
                      onChange={(_, kind) => change({ kind })}
                    >
                      <FormControlLabel
                        value="FILTER"
                        disabled={readOnly || saving}
                        control={<Radio />}
                        label="Respirador purificador de ar (filtros/cartuchos)"
                      />
                      <FormControlLabel
                        value="AIR"
                        disabled={readOnly || saving}
                        control={<Radio />}
                        label="Adução de ar ou equipamento autônomo"
                      />
                    </RadioGroup>
                    {mode === 'DECLARATORY' ? (
                      <Stack spacing={5}>
                        <FormControlLabel
                          sx={{
                            m: 0,
                            '& .MuiFormControlLabel-label': {
                              color: 'text.primary',
                            },
                          }}
                          disabled={readOnly || saving}
                          control={
                            <SCircularCheckbox
                              checked={allDeclared}
                              indeterminate={
                                !allDeclared &&
                                applicable.some(
                                  (r: any) =>
                                    draft.declarations?.[r.id] === true,
                                )
                              }
                              onChange={(e) =>
                                change({
                                  declarations: {
                                    ...draft.declarations,
                                    ...Object.fromEntries(
                                      applicable.map((r: any) => [
                                        r.id,
                                        e.target.checked,
                                      ]),
                                    ),
                                  },
                                })
                              }
                            />
                          }
                          label="Marcar todos os aplicáveis"
                        />
                        <Typography variant="body2" color="text.primary">
                          Marcar todos preenche somente as declarações abaixo. A
                          seleção do EPI e o aceite final permanecem separados.
                        </Typography>
                        {applicable.map((r: any) => (
                          <FormControlLabel
                            key={r.id}
                            sx={{
                              m: 0,
                              '& .MuiFormControlLabel-label': {
                                color: 'text.primary',
                              },
                            }}
                            disabled={readOnly || saving}
                            control={
                              <SCircularCheckbox
                                checked={draft.declarations?.[r.id] === true}
                                onChange={(e) =>
                                  change({
                                    declarations: {
                                      ...draft.declarations,
                                      [r.id]: e.target.checked,
                                    },
                                  })
                                }
                              />
                            }
                            label={
                              annex === 12 && r.id === 'filters'
                                ? 'Confirmo a compatibilidade dos filtros para poeiras, fumos ou fibras e os critérios de substituição e integridade para as condições reais.'
                                : declarationLabels[r.id] || r.label
                            }
                          />
                        ))}
                      </Stack>
                    ) : (
                      <>
                        {' '}
                        {applicable.map((r: any) => (
                          <Stack key={r.id} spacing={3}>
                            <Typography color="text.primary">
                              {r.label}
                            </Typography>
                            <Typography variant="body2" color="text.primary">
                              {r.detail}
                            </Typography>
                            <TextField
                              label={`Evidências — ${r.label}`}
                              fullWidth
                              multiline
                              minRows={2}
                              disabled={readOnly || saving}
                              value={draft.evidence[r.id] || ''}
                              inputProps={{ maxLength: 4000 }}
                              onChange={(e) =>
                                change({
                                  evidence: {
                                    ...draft.evidence,
                                    [r.id]: e.target.value,
                                  },
                                })
                              }
                              helperText="Identifique documento/registro, data, abrangência e resultado. Se não aplicável, justifique tecnicamente. Não inclua dados clínicos."
                            />
                          </Stack>
                        ))}
                      </>
                    )}
                    <SstDateField
                      label="Data da revisão"
                      required
                      value={draft.reviewDate}
                      disabled={readOnly || saving}
                      onChange={(reviewDate) => change({ reviewDate })}
                      onValidityChange={dateFieldValidity('reviewDate')}
                    />
                    <SstDateField
                      label="Revalidar até"
                      required
                      value={draft.validUntil}
                      disabled={readOnly || saving}
                      onChange={(validUntil) => change({ validUntil })}
                      onValidityChange={dateFieldValidity('validUntil')}
                    />
                    <TextField
                      label={
                        mode === 'DECLARATORY'
                          ? 'Observações (opcional)'
                          : 'Fundamentação da neutralização e abrangência'
                      }
                      fullWidth
                      multiline
                      minRows={3}
                      disabled={readOnly || saving}
                      value={draft.basis}
                      inputProps={{ maxLength: 6000 }}
                      onChange={(e) => change({ basis: e.target.value })}
                    />
                  </>
                )}
              </>
            )}
            {current.id === 'basis' && query.data && (
              <Stack spacing={5}>
                <Typography color="text.primary">Base técnica</Typography>
                <Typography color="text.primary" variant="body2">
                  NR-15, itens 15.4.1 e 15.4.1.2; NR-6, seleção e uso;
                  hierarquia de prevenção da NR-1; PPR da Fundacentro, 4ª edição
                  (2016), capítulos 3 a 13. Aplicar os requisitos pertinentes ao
                  equipamento e ao cenário.
                </Typography>
                {(query.data.sources || []).map((source: any) => (
                  <Link
                    key={source.url}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {source.label}
                  </Link>
                ))}
                <Typography color="text.primary" variant="body2">
                  Histórico preservado: {query.data.history.length} revisões.{' '}
                  {query.data.proof?.audit
                    ? `Última revisão: ${new Date(query.data.proof.audit.at).toLocaleString('pt-BR')} · responsável ${query.data.proof.audit.userId}.`
                    : ''}
                </Typography>
              </Stack>
            )}
            {(current.id === 'result' ||
              (current.id === 'neutralization' && !mode && saveNotice)) &&
              result}
            {current.id === 'neutralization' && !!mode && (
              <Stack spacing={6}>
                {draft && mode ? (
                  <>
                    <Typography color="text.primary">
                      Modalidade:{' '}
                      {mode === 'DECLARATORY'
                        ? 'Checklist declaratório'
                        : 'Registro de evidências'}
                      .
                    </Typography>
                    {!existingReady && (
                      <Alert severity="warning">
                        Confira a seleção e as respostas de eficácia dos EPIs
                        vinculados antes de confirmar a neutralização.
                      </Alert>
                    )}
                    {!complete && (
                      <Alert severity="warning">
                        Confira os requisitos acima, a data de revisão e o prazo
                        de revalidação. Salvar pendência não confirma a
                        neutralização. Para concluir, preencha as duas datas,
                        confira as declarações e use Confirmar neutralização. A
                        confirmação permanece sujeita às validações do Anexo{' '}
                        {annex}.
                      </Alert>
                    )}
                    <FormControlLabel
                      sx={{
                        m: 0,
                        '& .MuiFormControlLabel-label': {
                          color: 'text.primary',
                        },
                      }}
                      disabled={readOnly || saving}
                      control={
                        <SCircularCheckbox
                          checked={draft.accepted}
                          onChange={(e) =>
                            change({ accepted: e.target.checked })
                          }
                        />
                      }
                      label={
                        mode === 'DECLARATORY'
                          ? 'Declaro, sob minha responsabilidade, que cumpri os requisitos aplicáveis assinalados e confirmo a neutralização por EPI para as condições e a abrangência examinadas.'
                          : 'Revisei as evidências identificadas e adoto a fundamentação de neutralização para as condições e a abrangência examinadas.'
                      }
                    />
                  </>
                ) : (
                  <Alert severity="info">
                    Consulta da avaliação atual. Para registrar ou revisar
                    neutralização, escolha uma modalidade em 2.
                    {criteria ? 3 : 2} Neutralização por EPI.
                  </Alert>
                )}
              </Stack>
            )}
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </Stack>
      </DialogContent>
      <SModalButtons p={6} mt={0} loading={saving} buttons={buttons} />
    </Dialog>
  );
}
