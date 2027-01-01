import { hasHeatMeasurement } from 'core/utils/heat-measurement-history';
import { heatEngineComparison } from 'core/utils/heat-engine-change';
import { Modal } from '@mui/material';
import { useForm } from 'react-hook-form';
import type { ApplicationSnapshot } from '@v2/pages/companies/ho-monitoring/heat-application-history';
import { HeatApplicationHistory, CollectionHistoryButton } from '@v2/pages/companies/ho-monitoring/HeatApplicationHistory';
import { heatInventoryLink } from '@v2/pages/companies/ho-monitoring/heat-inventory-link';
import { heatRevisionNotice } from 'core/utils/heat-revision-notice';
import { chemicalMeasurementToday } from 'core/utils/chemical-measurement';
import { collectionVersions, heatRevisionUsers, officialHeatTarget } from '@v2/pages/companies/ho-monitoring/ho-heat-records';
import { useRouter } from 'next/router';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { HO_MONITORING_PATHNAME } from 'core/constants/company-primary-navigation.constants';
import { heatChangeError, heatDate, heatPeriod, heatScheduled } from 'core/utils/heat-validity';
import { HeatValidity } from './HeatValidity';
import { HeatHistory } from './HeatHistory';
import { HeatCollectors } from './HeatCollectors';
import { HeatFinalReview } from './HeatFinalReview';
import { HeatProfessionalReview } from './HeatProfessionalReview';
import { HeatReview } from './HeatReview';
import {
  useHeatSources,
  HeatBindingName,
  HeatBindingPicker,
} from '@v2/pages/companies/ho-monitoring/HeatBindingPicker';
import { useEffect, useRef, useState } from 'react';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import EditOutlined from '@mui/icons-material/EditOutlined';
import { Controller, useWatch } from 'react-hook-form';
import {
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  Tooltip,
  Box,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { SModalButtons, SModalPaper } from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalHeader } from '@v2/components/organisms/SModal/components/SModalHeader/SModalHeader';
import {
  SstDateField,
  useSstDateValidity,
} from '@v2/features/sst-operational/SstDateField';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import {
  Annex13Timeline,
  Annex13SubTimeline,
} from '../../../ModalAddActivity/components/Annex13Timeline';
import { HeatForm } from './index';
import { HeatFieldSheet, HeatFieldSection } from './HeatFieldSheet';
import {
  heatAdvanceAction, heatApplicationBasis, heatApplicationReady,
  heatFieldTarget,
  heatNavigationIssues,
  heatWarningsBefore,
  heatStepCompletion,
  heatComparisonKey,
  heatWizardSections,
  HEAT_WIZARD_STEPS,
} from './heat-wizard-flow';
import { calculateHeat, savedHeatForHygiene, heatSequenceError } from 'core/utils/heat-assessment';
import { initialQuantityState, type IUseModalQuantity } from '../../hooks/useModalAddQuantity';

function IdentificationHeading({
  title,
  hint,
}: {
  title: string;
  hint?: string;
}) {
  return (
    <Typography
      component="h3"
      sx={{ fontSize: 16, fontWeight: 700, lineHeight: 1.4 }}
    >
      {title}
      {hint && (
        <Typography
          data-heat-hint
          component="span"
          sx={{ fontSize: 13, fontWeight: 400, color: 'text.secondary' }}
        >
          {' '}
          ({hint})
        </Typography>
      )}
    </Typography>
  );
}

export function HeatMeasurementWizard(props: IUseModalQuantity & { applicationView?: boolean }) {
  const [inspection, inspect] = useState<ApplicationSnapshot | null>(null);
  const { data, control } = props;
  const readOnly = data.heatFieldOperation === 'VIEW';
  const { companyId } = useGetCompanyId();
  const router = useRouter();
  const revisionNotice = heatRevisionNotice(data);
  const linkedId = !data.heatIndependent && data.fieldOrigin?.id;
  const workspace = data.fieldOrigin?.workspaceId || data.heatWorkspaceId || router.query.tabWorkspaceId;
  const sheetId = linkedId || data.heatSheetId;
  const originRevision = linkedId ? data.fieldOrigin?.revision : data.heatMeasurementTimeline?.revision;
  const revisionUrl = (revision: number | undefined) => sheetId && companyId && typeof workspace === 'string' && workspace
    ? HO_MONITORING_PATHNAME.replace('[companyId]', encodeURIComponent(companyId)) +
      '/avaliacoes-de-campo/fisicos/calor?' + new URLSearchParams({ tabWorkspaceId: workspace, editarFicha: sheetId, revisaoMedicao: String(revision ?? '') })
    : undefined;
  const editUrl = revisionUrl(originRevision);
  const bindingLabel =
    data.heatIndependent && !data.heatBindingIds.length
      ? 'Sem vínculo'
      : data.heatBindingLabel || 'Sem vínculo';
  const [summaryView, setSummaryView] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(data.heatFieldSourceName || '');
  const commitName = () => {
    props.setData((old) => ({ ...old, heatFieldSourceName: nameDraft.trim() }));
    setEditingName(false);
  };
  const historyStart = readOnly && data.heatOpenHistory;
  const [step, setStep] = useState(historyStart ? 3 : 0);
  const [section, setSection] = useState(
    historyStart ? 'history' : 'identification',
  );
  const [historyViewed, setHistoryViewed] = useState(historyStart);
  const [focusField, setFocusField] = useState('');
  const scroll = useRef<HTMLDivElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  const { datesValid, dateFieldValidity } = useSstDateValidity();
  const measuredOn = useWatch({ control, name: 'measuredOn' }) || '';
  const decisionBasis = heatApplicationBasis(data.heatAssessment, measuredOn);
  const priorDecisionBasis = useRef(decisionBasis);
  useEffect(() => {
    if (priorDecisionBasis.current === decisionBasis) return;
    priorDecisionBasis.current = decisionBasis;
    if (
      data.heatAssessment === data.heatOriginalMeasurement?.heatAssessment &&
      measuredOn === data.heatOriginalMeasurement?.measuredOn
    )
      return;
    if (
      data.heatAdoptions.length ||
      data.heatWithdrawals.length ||
      data.heatJobEdits.length
    )
      props.setData((old) => ({
        ...old,
        heatAdoptions: [],
        heatWithdrawals: [],
        heatJobEdits: [],
      }));
  }, [decisionBasis]);
  const original = data.heatOriginalMeasurement;
  const comparison = !readOnly && data.heatEngineChanged && heatEngineComparison(original);
  const collectionNote = useWatch({ control, name: 'selectionReason' }) || '';
  const basis = JSON.stringify([
    measuredOn,
    collectionNote,
    { ...data.heatAssessment, reviewed: undefined, nr15ReviewEdition: undefined },
  ]);
  const previousBasis = useRef(basis);
  useEffect(() => {
    if (previousBasis.current === basis) return;
    previousBasis.current = basis;
    if (
      !readOnly &&
      data.heatIndependent &&
      (data.professionalReview?.audit || data.heatTechnicalAction === 'CONFIRM')
    ) {
      props.setData((old) => ({
        ...old,
        heatTechnicalAction: old.professionalReview?.audit ? 'CLEAR' : 'KEEP',
      }));
    }
  }, [basis]);
  const technical =
    data.heatIndependent &&
    (data.heatTechnicalAction === 'CONFIRM' ||
      (data.heatTechnicalAction === 'KEEP' &&
        !!data.professionalReview?.audit));
  const legalPending =
    !!data.heatAssessment?.reviewed &&
    !readOnly &&
    (props.heatIntent === 'NEW_MEASUREMENT' ||
      data.heatEngineChanged ||
      !original?.heatAssessment?.reviewed ||
      !original.heatReviewAudit ||
      measuredOn !== original.measuredOn ||
      JSON.stringify(data.heatAssessment) !==
        JSON.stringify(original.heatAssessment));
  const reviewPending = legalPending || data.heatTechnicalAction === 'CONFIRM';
  const pendingDecisions = !!(
    data.heatWithdrawals.length ||
    data.heatJobEdits.length ||
    data.heatAdoptions.length
  );
  const savedResult = readOnly ? savedHeatForHygiene(data) : undefined;
  const result = data.heatAssessment
    ? savedResult ?? calculateHeat(data.heatAssessment)
    : undefined;
  const comparisonKey = heatComparisonKey(data.heatAssessment, result);
  const [viewedKey, setViewedKey] = useState<string | null>(null);
  useEffect(() => {
    if (section === 'comparison') setViewedKey(comparisonKey);
    else if (viewedKey !== null && viewedKey !== comparisonKey) setViewedKey(null);
  }, [section, comparisonKey, viewedKey]);
  const directApplication = !data.heatWithdrawals.length && !data.heatJobEdits.length &&
    !!officialHeatTarget(data, measuredOn, collectionNote);
  const sections = heatWizardSections(
    data.heatAssessment,
    editingName
      ? nameDraft
      : data.heatIndependent || data.heatNewFieldSheet
        ? data.heatFieldSourceName
        : data.heatFieldSourceName || data.risk?.name || 'Coleta de calor',
    datesValid,
    {
      hasDate: !!measuredOn,
      hasBinding: data.heatIndependent
        ? !!data.heatBindingIds.length
        : bindingLabel !== 'Sem vínculo',
      historyViewed,
      comparisonViewed: comparisonKey !== null && viewedKey === comparisonKey,
      reviewPending,
    },
    result,
  );
  const technicalAllowed = sections
    .slice(0, 2)
    .every((group) => group.every((item) => item.state === 'complete'));
  if (data.heatIndependent && data.heatAssessment) {
    const pending =
      reviewPending ||
      data.heatTechnicalAction === 'CLEAR' ||
      (!data.heatAssessment.reviewed && !!original?.heatReviewAudit);
    const statusLabel = pending
      ? 'Alterações a salvar'
      : technical && data.heatAssessment.reviewed
        ? 'Ambas confirmadas'
        : technical
          ? 'Revisão técnica confirmada'
          : data.heatAssessment.reviewed
            ? 'NR-15 adotada'
            : 'Sem confirmação';
    // 4.2 tracks the independent declarations. Only 4.4 awaits formalization.
    const hasDeclaration = technical || data.heatAssessment.reviewed;
    sections[3][1] = {
      ...sections[3][1],
      statusLabel: !pending ? statusLabel
        : technical && data.heatAssessment.reviewed ? 'Ambas marcadas'
        : technical ? 'Revisão técnica marcada'
        : data.heatAssessment.reviewed ? 'NR-15 marcada'
        : 'Sem confirmação',
      state: hasDeclaration ? 'complete' : 'optional',
    };
    sections[3][3] = {
      ...sections[3][3],
      statusLabel: pendingDecisions ? 'Alterações a salvar' : statusLabel,
      state:
        pending || pendingDecisions
          ? 'pending'
          : technical || data.heatAssessment.reviewed
            ? 'complete'
            : 'info',
    };
  }
  const current =
    sections[step].find((item) => item.id === section) || sections[step][0];
  const reviewAllowed =
    sections[0][0].state === 'complete' &&
    !!result &&
    (result.nr15.outOfScope ||
      (result.valid && !result.nr15.scopeMissing.length && !!measuredOn));
  if (directApplication && section === 'binding') {
    sections[3][1] = { ...sections[3][1], state: 'complete', statusLabel: 'Revisão oficial confirmada' };
    sections[3][3] = { ...sections[3][3], state: 'complete', statusLabel: 'Revisão oficial concluída' };
  }
  const canReview = reviewAllowed && !!data.heatAssessment?.reviewed;
  const canSubmitReview =
    (canReview || (technical && technicalAllowed)) &&
    (!data.heatAssessment?.reviewed || canReview) &&
    (!technical || technicalAllowed) &&
    (!data.heatAdoptions.length || heatApplicationReady(canReview, technical, measuredOn, result));
  const positions = sections.flatMap((items, index) =>
    items.map((item, sub) => ({
      step: index,
      section: item.id,
      label: `${index + 1}.${sub + 1} — ${item.title}`,
    })),
  );
  const position = positions.findIndex(
    (item) => item.step === step && item.section === section,
  );
  const issues = heatNavigationIssues(sections, result ?? null, data.heatAssessment);
  const acknowledged = useRef(new Set<string>());
  const [destination, setDestination] = useState<number | null>(null);
  const issueKeys = JSON.stringify(issues.map((issue) => issue.key));
  useEffect(() => {
    const active = new Set<string>(JSON.parse(issueKeys));
    for (const key of acknowledged.current)
      if (!active.has(key)) acknowledged.current.delete(key);
  }, [issueKeys]);
  const warningsFor = (to: number) => {
    const target = positions[to];
    if (!target) return [];
    return heatWarningsBefore(
      issues,
      acknowledged.current,
      position,
      to,
      target.step,
      sections[target.step].findIndex((item) => item.id === target.section),
      readOnly,
    );
  };
  const warnings = destination === null ? [] : warningsFor(destination);
  const initializedPlan = useRef(false);
  useEffect(() => {
    if (
      readOnly ||
      section !== 'planning' ||
      initializedPlan.current ||
      !data.heatAssessment
    )
      return;
    initializedPlan.current = true;
    const rows = data.heatAssessment.situations;
    if (rows.length !== 1 || rows[0].minutes.trim()) return;
    props.setData((old) => {
      const a = old.heatAssessment;
      if (!a || a.situations.length !== 1 || a.situations[0].minutes.trim())
        return old;
      const row = a.situations[0];
      return {
        ...old,
        heatAssessment: {
          ...a,
          reviewed: false,
          stabilized: false,
          representative: false,
          situations: [
            {
              ...row,
              minutes: '60',
              ...(row.declared ? { declared: false } : {}),
              ...(row.variableConfirmed ? { variableConfirmed: false } : {}),
            },
          ],
        },
      };
    });
  }, [section, readOnly, data.heatAssessment, props.setData]);
  const navigate = (index: number, id: string) => {
    setDestination(null);
    setStep(index);
    if (id === 'history') setHistoryViewed(true);
    setSection(id);
    setFocusField('');
  };
  const select = (index: number, id = sections[index][0].id) => {
    const to = positions.findIndex(
      (item) => item.step === index && item.section === id,
    );
    if (warningsFor(to).length) return setDestination(to);
    navigate(index, id);
  };
  const locate = (field: string) => {
    const target = heatFieldTarget(field);
    setStep(target.step);
    setSection(target.section);
    setFocusField(field);
  };
  useEffect(() => {
    scroll.current?.scrollTo({ top: 0 });
    if (focusField) {
      const el = document.getElementById('heat-' + focusField);
      const target =
        el?.querySelector<HTMLElement>('input,[role="combobox"]') || el;
      target?.scrollIntoView({ block: 'center' });
      target?.focus();
    } else if (data.heatNewFieldSheet && section === 'identification') {
      document.getElementById('heat-sheet-name')?.focus();
    } else heading.current?.focus();
  }, [step, section, focusField]);
  type SaveRequest = { mode: 'stay' | 'close' | 'review'; advance: boolean };
  const [pendingSave, setPendingSave] = useState<SaveRequest | null>(null);
  const single =
    props.manualTimes.length === 1 ? props.manualTimes[0] : undefined;
  const next = positions[position + 1];
  const submitSave = async ({ mode, advance }: SaveRequest) => {
    const saved = await props.submitHeat(mode);
    if (saved && advance && next) select(next.step, next.section);
  };
  const requestSave = (mode: SaveRequest['mode'], advance = false) => {
    if (single) setPendingSave({ mode, advance });
    else void submitSave({ mode, advance });
  };
  const timingError =
    (data.heatAssessment && heatSequenceError(data.heatAssessment)) ||
    (!single && props.reasonError);
  const requiresFinalReview = !!(
    data.heatWithdrawals.length || data.heatJobEdits.length
  );
  const saveDisabled =
    props.loading || !datesValid || requiresFinalReview || !!timingError;
  const save = () => {
    if (reviewPending && !data.heatIndependent) return select(3, 'summary');
    if (!saveDisabled && !readOnly)
      requestSave(data.heatFieldOperation ? 'stay' : 'close');
  };
  const repeat = data.heatIndependent && !data.heatNewFieldSheet && data.heatFieldOperation === 'NEW_MEASUREMENT';
  const history = data.heatMeasurementTimeline?.history ?? [];
  const collectionRevision = data.heatIndependent
    ? history.slice(history.map((entry: any) => entry.change).lastIndexOf('NEW_MEASUREMENT') + 1).length + 1
    : data.heatMeasurementTimeline?.revision;
  const priorVersions = collectionVersions(data.heatMeasurementTimeline).reverse().slice(0, -1);
  const revisionCount = !repeat && data.heatIndependent && originRevision
    ? Math.max(data.heatRevisionIds?.length ?? 0, collectionRevision) : 0;
  const destinations = useHeatSources(revisionCount ? data.heatCompanyId : '', data.heatWorkspaceId);
  const [shownRevision, setShownRevision] = useState<{ number: number; id: number } | null>(null);
  const usersByRevision = heatRevisionUsers(destinations.data ?? [], data.heatSheetId, chemicalMeasurementToday());
  const shownUsers = shownRevision ? usersByRevision.get(shownRevision.id) ?? [] : [];
  const activeRevisionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = activeRevisionRef.current;
    if (node?.parentElement) {
      const bar = node.parentElement;
      bar.scrollLeft += node.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - node.clientWidth) / 2;
    }
  }, [collectionRevision, revisionCount]);
  const earlierRevision = readOnly && revisionCount > collectionRevision;
  const showLatest = earlierRevision || (linkedId && revisionNotice);
  const title = repeat ? 'Nova medição de calor' : readOnly
    ? 'Consultar ficha de calor'
    : data.heatFieldOperation === 'CORRECTION'
      ? 'Corrigir coleta de calor'
      : data.heatFieldOperation === 'NEW_MEASUREMENT'
        ? 'Nova coleta de calor'
        : 'Ficha de calor';
  const reviewAction =
    step === 3 &&
    ((section === 'consent' && !data.heatIndependent) || section === 'summary');
  const finalReview = section === 'summary' && data.heatIndependent && !!result;
  const reviewOnly = reviewPending || (finalReview && pendingDecisions);
  const advanceAction = heatAdvanceAction(
    !!data.heatFieldOperation && !!next,
    finalReview,
    reviewOnly,
  );
  const [discardState, setDiscardState] = useState<'closed' | 'confirm' | 'busy' | 'error'>('closed');
  const cancelDiscard = () => { if (discardState !== 'busy') setDiscardState('closed'); };
  const discardDraft = async () => {
    if (!data.heatDiscardDraft || discardState !== 'confirm') return;
    setDiscardState('busy');
    try {
      await data.heatDiscardDraft(repeat);
      setDiscardState('closed');
    } catch {
      setDiscardState('error');
    }
  };
  const [confirmRevision, setConfirmRevision] = useState(false);
  const nextOfficial = repeat || !originRevision ? 1 : collectionRevision + 1;
  const applyOnly = directApplication && !!data.heatAdoptions.length;
  const applicationError = data.heatAdoptions.map(item => {
    const row = destinations.data?.find(source => source.id === item.id);
    if (!row) return 'Aguarde a consulta dos vínculos ou atualize a ficha.';
    if (hasHeatMeasurement(row.json) && !item.intent) return 'Escolha substituir a medição atual ou adicionar uma nova medição.';
    return item.intent ? heatChangeError(item, row.json?.heatMeasurementTimeline?.effectiveFrom) : '';
  }).find(Boolean);
  const applyBlocked = props.loading || !datesValid || !!timingError || !applyOnly ||
    !!applicationError;
  const createsOfficial = data.heatDraft || data.heatEngineChanged || !originRevision || repeat || reviewPending ||
    JSON.stringify(data.heatAssessment) !== JSON.stringify(original?.heatAssessment) || measuredOn !== original?.measuredOn ||
    collectionNote !== (original?.selectionReason ?? '');
  const reviewDisabled =
    props.loading || !datesValid || !canSubmitReview || !!timingError;
  const directReview = data.heatIndependent && section === 'binding';
  const sendHere = directReview && directApplication;
  const gotoReview = !sendHere && (directReview || (reviewPending && section !== 'summary'));
  const buttons: IModalButton[] = [];
  if (readOnly) {
    buttons.push({
      text: 'Fechar',
      appearance: 'glass',
      onClick: props.onCloseUnsaved,
      disabled: props.loading,
    });
    if (linkedId) buttons.push({
      text: revisionNotice ? 'Abrir revisão vigente' : 'Editar na ficha de campo',
      appearance: 'brand-light',
      disabled: !editUrl || props.loading,
      onClick: () => { if (editUrl) window.open(editUrl, '_blank', 'noopener,noreferrer'); },
    });
  } else {
    if (data.heatDraft && data.heatDiscardDraft && (repeat || originRevision))
      buttons.push({
        text: 'Descartar rascunho', appearance: 'glass',
        disabled: props.loading || discardState !== 'closed',
        onClick: () => setDiscardState('confirm'),
      });
    if (sendHere) buttons.push({
      text: 'Aplicar resultados à empresa',
      appearance: 'brand-heavy',
      disabled: applyBlocked,
      onClick: () => props.submitHeat('apply'),
    });
    if (gotoReview)
      buttons.push({
        text: 'Ir à conferência final (4.4)',
        appearance: 'brand-heavy',
        disabled: props.loading,
        onClick: () => select(3, 'summary'),
      });
    if (data.heatIndependent || !reviewOnly)
      buttons.push({
        id: 'heat-save-close',
        text: 'Salvar e fechar',
        appearance:
          data.heatFieldOperation || reviewAction
            ? 'brand-light'
            : 'brand-heavy',
        onClick: () => requestSave('close'),
        disabled: saveDisabled,
      });
    if ((data.heatIndependent || !reviewOnly) && data.heatFieldOperation)
      buttons.push({
        text: data.heatIndependent ? 'Salvar rascunho' : 'Salvar',
        appearance: reviewAction || gotoReview || sendHere ? 'glass' : 'brand-heavy',
        onClick: save,
        disabled: saveDisabled,
      });
    if (reviewAction && (!reviewPending || section === 'summary'))
      buttons.push({
        text: applyOnly ? 'Aplicar resultados à empresa' : 'Salvar avaliação revisada',
        appearance: 'brand-heavy',
        disabled: applyOnly ? applyBlocked : reviewDisabled,
        onClick: () => applyOnly ? props.submitHeat('apply') : data.heatIndependent && createsOfficial ? setConfirmRevision(true) : requestSave('review'),
      });
    if (!directReview && advanceAction && !(data.heatIndependent && advanceAction.mode === 'review'))
      buttons.push({
        text: advanceAction.text,
        appearance: 'brand-light',
        disabled:
          advanceAction.mode === 'review' ? reviewDisabled : saveDisabled,
        onClick: () => requestSave(advanceAction.mode, true),
      });
  }
  const navigationArrow = (offset: -1 | 1) => {
    const target = positions[position + offset];
    const back = offset === -1;
    const Icon = back ? ArrowBack : ArrowForward;
    const label = target
      ? `${back ? 'Voltar' : 'Avançar'} para ${target.label}`
      : back
        ? 'Início da ficha'
        : 'Fim da ficha';
    return (
      <Tooltip title={label} placement="top" arrow>
        <Box component="span" sx={{ display: 'inline-flex' }}>
          <SActionButton
            appearance="glass"
            aria-label={label}
            disabled={!target || props.loading}
            onClick={() => target && select(target.step, target.section)}
            sx={{ minWidth: 36, width: 36, height: 36, p: 0 }}
          >
            <Icon fontSize="small" />
          </SActionButton>
        </Box>
      </Tooltip>
    );
  };
  const fieldPanel = (panel: HeatFieldSection) =>
    data.heatAssessment ? (
      <HeatFieldSheet
        {...props}
        section={panel}
        comparisonDate={measuredOn}
        reviewAllowed={reviewAllowed}
        onLocate={locate}
        summaryView={readOnly ? summaryView : undefined}
      />
    ) : panel === 'readings' ? (
      <HeatForm {...props} />
    ) : (
      <Alert severity="info">
        Este registro contém um resultado anterior, sem ficha estruturada.
        Consulte os dados em Coleta → Estabilização e medições. A ficha pode ser
        preparada explicitamente na edição, preservando o histórico.
      </Alert>
    );
  const bindingField =
    data.heatIndependent && !readOnly ? (
      <HeatBindingPicker
        companyId={data.heatCompanyId}
        workspaceId={data.heatWorkspaceId}
        fallbackName={bindingLabel}
        value={data.heatBindingIds}
        sheetId={data.heatSheetId}
        collectionVersions={repeat ? [] : collectionVersions(data.heatMeasurementTimeline)}
        sheetName={data.heatFieldSourceName || ''}
        jobEdits={data.heatJobEdits}
        onJobEdits={(items) =>
          props.setData((old) => ({ ...old, heatJobEdits: items }))
        }
        withdrawals={data.heatWithdrawals}
        onWithdrawals={(items) =>
          props.setData((old) => ({ ...old, heatWithdrawals: items }))
        }
        revision={
          !data.heatDraft && !data.heatEngineChanged && JSON.stringify(data.heatAssessment) ===
            JSON.stringify(data.heatOriginalMeasurement?.heatAssessment) &&
          measuredOn === data.heatOriginalMeasurement?.measuredOn
            ? data.heatMeasurementTimeline?.revision
            : undefined
        }
        review={section === 'binding'}
        confirmInSummary={!directApplication}
        directApplication={directApplication}
        eligible={
          !!(
            directApplication || heatApplicationReady(canReview, technical, measuredOn, result)
          )
        }
        adoptions={data.heatAdoptions}
        onAdoptions={(items) =>
          props.setData((old) => ({ ...old, heatAdoptions: items }))
        }
        onChange={(id, name) =>
          props.setData((old) => ({
            ...old,
            heatBindingIds: id,
            heatBindingLabel: name,
          }))
        }
      />
    ) : (
      <HeatBindingName bindingLabel={bindingLabel} />
    );
  const panel = (
    <>
      <Stack
        spacing={10}
        sx={{ display: section === 'identification' ? 'flex' : 'none' }}
      >
        <Stack spacing={4}>
          <IdentificationHeading
            title="1.1.2 Data da coleta"
            hint={repeat ? 'obrigatória para nova medição' : 'opcional para salvar'}
          />
          <Controller
            name="measuredOn"
            control={control}
            defaultValue={data.measuredOn}
            render={({ field }) => (
              <SstDateField
                label="Data da coleta"
                InputLabelProps={{ sx: { display: 'none' } }}
                InputProps={{ notched: false }}
                inputProps={{ 'aria-label': 'Data da coleta' }}
                value={field.value || ''}
                onValidityChange={dateFieldValidity('measuredOn')}
                onChange={(value) => {
                  field.onChange(value);
                  if (value !== field.value && data.heatAssessment)
                    props.setData((old) => ({
                      ...old,
                      heatAssessment: {
                        ...old.heatAssessment!,
                        reviewed: false,
                        stabilized: false,
                        representative: false,
                      },
                    }));
                }}
              />
            )}
          />
          {!readOnly && measuredOn && data.heatOtherDays.includes(measuredOn) && (
            <Alert severity="warning">
              Já existe uma medição nesta ficha em {heatDate(measuredOn)}. Você pode salvar outra coleta na mesma data.
            </Alert>
          )}
          {!repeat && <Typography variant="caption">
            A data pode ser exigida para aplicar o resultado.
          </Typography>}
        </Stack>
        {data.heatIndependent && (
          <Stack spacing={4}>
            <IdentificationHeading
              title="1.1.3 Profissionais que realizaram a coleta"
              hint="opcional"
            />
            {readOnly ? (
              <Typography>
                {data.heatCollectors.map((p) => p.name).join(' · ') ||
                  'Não identificado'}
              </Typography>
            ) : (
              <HeatCollectors data={data} setData={props.setData} />
            )}
          </Stack>
        )}
        <Stack spacing={4}>
          <IdentificationHeading
            title={
              data.heatIndependent
                ? '1.1.4 Observações da coleta'
                : '1.1.3 Observações da coleta'
            }
            hint="opcional"
          />
          <Controller
            name="selectionReason"
            control={control}
            defaultValue={data.selectionReason}
            render={({ field }) => (
              <TextField
                {...field}
                onChange={(event) => {
                  field.onChange(event);
                  if (data.heatAssessment?.reviewed)
                    props.setData((old) => ({
                      ...old,
                      heatAssessment: {
                        ...old.heatAssessment!,
                        reviewed: false,
                      },
                    }));
                }}
                inputProps={{
                  'aria-label': 'Observações da coleta (opcional)',
                }}
                multiline
                minRows={2}
                fullWidth
              />
            )}
          />
        </Stack>
        {props.heatHasExisting && !data.heatIndependent && data.heatFieldOperation !== 'VIEW' && (
          <HeatValidity value={{...props.heatPeriodChange,intent:props.heatIntent || undefined}}
            start={data.heatOriginalMeasurement?.heatMeasurementTimeline?.effectiveFrom}
            onChange={v=>{props.setHeatIntent(v.intent || '');props.setHeatPeriodChange(v);}} />
        )}
            </Stack>
      {[
        'planning',
        'readings',
        'activities',
        'equipment',
        'environment',
        'clothing',
        'procedure',
        'calculation',
        'nr15',
        'nr9',
        'nho06',
        'comparison',
        'pending',
        'consent',
        'history',
      ].includes(section) && (
        <>
          {section === 'consent' &&
          data.heatIndependent &&
          result &&
          data.heatAssessment ? (
            <HeatProfessionalReview
              data={data}
              setData={props.setData}
              result={result}
              select={select}
              technical={technical}
              technicalAllowed={technicalAllowed}
              legalAllowed={reviewAllowed}
              legalPending={legalPending}
              readOnly={readOnly}
            />
          ) : section === 'pending' && result && data.heatAssessment ? (
            <HeatReview
              sections={sections}
              a={data.heatAssessment}
              result={result}
              readOnly={readOnly}
              select={select}
              locate={locate}
              timingError={
                !readOnly && timingError ? String(timingError) : undefined
              }
              needsDate={!measuredOn && !result.nr15.outOfScope}
            />
          ) : section === 'history' && data.heatIndependent ? (
            <HeatHistory revisions={data.heatRevisions} />
          ) : (
            fieldPanel(section as HeatFieldSection)
          )}
          {section === 'history' &&
            !data.heatIndependent &&
            !data.heatMeasurementTimeline?.timeAdjustments?.length &&
            !data.heatMeasurementTimeline?.history?.length && (
              <Typography>
                Ainda não há medições anteriores ou correções nesta ficha.
              </Typography>
            )}
          {section === 'consent' &&
            !data.heatIndependent &&
            !measuredOn &&
            !result?.nr15.outOfScope && (
              <Typography variant="body2">
                Informe a data da coleta em 1.1 para concluir a revisão.
              </Typography>
            )}
        </>
      )}
      {section === 'binding' && (
        <Stack spacing={5}>
          {bindingField}
          {!directApplication && !!data.heatAdoptions.length && (
            <Typography>
              Confirme a aplicação dos resultados em “Salvar avaliação revisada”.
            </Typography>
          )}
          {(readOnly || !data.heatIndependent) && current.help && (
            <Typography variant="body2">{current.help}</Typography>
          )}
        </Stack>
      )}
      {finalReview && result ? (
        <HeatFinalReview
          setData={props.setData}
          data={data}
          result={result}
          measuredOn={measuredOn}
          technical={technical}
          legalPending={legalPending}
          readOnly={readOnly}
          select={select}
          reviewOnly={reviewOnly}
          technicalAllowed={technicalAllowed}
          legalAllowed={reviewAllowed}
          applyOnly={applyOnly}
          canSubmitReview={applyOnly || canSubmitReview}
          blocked={!datesValid || !!timingError}
        />
      ) : (
        section === 'summary' && (
          <Stack spacing={8}>
            <Typography>
              {data.heatFieldSourceName || 'Coleta de calor'}
            </Typography>
            <Typography>Vínculos: {bindingLabel}</Typography>
            {!!data.heatJobEdits.length && (
              <Typography>
                Alterações de cargos ao salvar:{' '}
                {data.heatJobEdits.filter((e) => e.include).length} inclusões e{' '}
                {data.heatJobEdits.filter((e) => !e.include).length} exclusões.
              </Typography>
            )}
            {!!data.heatWithdrawals.length && (
              <Typography>
                Ao salvar, serão desfeitas {data.heatWithdrawals.length}{' '}
                aplicações. Cargos mantidos por outro vínculo:{' '}
                {data.heatWithdrawals.reduce(
                  (n, w) => n + w.transfers.length,
                  0,
                )}
                .
              </Typography>
            )}
            {!!data.heatAdoptions.length && (
              <Typography>
                Aplicações ao concluir: {data.heatAdoptions.length}. Confirme na
                revisão final.
              </Typography>
            )}
            {data.heatIndependent ? (
              <Stack spacing={2}>
                <Typography>
                  Revisão técnica ·{' '}
                  {technical
                    ? data.heatTechnicalAction === 'CONFIRM'
                      ? 'A confirmar ao salvar'
                      : 'Confirmada'
                    : data.professionalReview?.audit
                      ? 'Será retirada ao salvar'
                      : 'Sem confirmação'}
                </Typography>
                <Typography>
                  Conclusão da NR-15 ·{' '}
                  {data.heatAssessment?.reviewed
                    ? legalPending
                      ? 'A adotar ao salvar'
                      : 'Adotada'
                    : original?.heatReviewAudit
                      ? 'Adoção será retirada ao salvar'
                      : 'Sem adoção'}
                </Typography>
                {data.heatProfessionalNotes && (
                  <Typography
                    sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                  >
                    Observações do responsável técnico ·{' '}
                    {data.heatProfessionalNotes}
                  </Typography>
                )}
              </Stack>
            ) : (
              <Typography>
                {data.heatAssessment?.reviewed
                  ? reviewPending
                    ? 'Revisão marcada. Falta salvar a avaliação revisada.'
                    : 'Revisão profissional confirmada.'
                  : 'Sem confirmação profissional.'}
              </Typography>
            )}
            {!readOnly && (
              <Typography variant="body2">
                Use “Salvar avaliação revisada” para formalizar a revisão e
                confirmar a aplicação dos resultados.
              </Typography>
            )}
          </Stack>
        )
      )}
    </>
  );
  return (
    <SModalPaper
      p={8}
      center
      component="form"
      aria-label="Ficha de calor por etapas"
      sx={{
        ...hierarchyEditorFieldsSx,
        width: 'min(1400px, calc(100vw - 24px))',
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100dvh - 24px)',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        color: 'text.primary',
        '&& .MuiTypography-root:not([data-heat-sheet-name]):not([data-heat-binding-name]):not([data-heat-hint])':
          {
            color: 'text.primary',
          },
        '&& nav .MuiStepLabel-label': { fontWeight: 700 },
        '&& nav .MuiTypography-caption': { fontSize: 12, fontWeight: 400 },
        '&& h6': { fontSize: 15, fontWeight: 700 },
        '&& .MuiTypography-body2': { fontSize: 13, fontWeight: 400 },
        '&& .MuiFormHelperText-root, && .MuiInputLabel-root': {
          color: 'text.secondary',
        },
        '&& .MuiAlert-root': {
          color: 'text.primary',
          bgcolor: 'action.hover',
          border: '1px solid',
          borderColor: 'divider',
        },
      }}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        save();
      }}
    >
      <Box sx={{ '& > .MuiBox-root': { mb: 6 } }}>
        <SModalHeader
          onClose={props.onCloseUnsaved}
          title={
            <Stack spacing={4} sx={{ pr: 18, minWidth: 0, width: '100%' }}>
              <Stack
                direction="row"
                spacing={5}
                flexWrap="wrap"
                alignItems="center"
              >
                <Typography
                  component="h1"
                  sx={{ fontSize: { xs: 18, sm: 22 }, fontWeight: 400, pr: 12 }}
                >
                  {title} · {data.heatFieldSourceName || data.risk?.name || 'Calor'} · Medição {measuredOn ? heatDate(measuredOn) : 'sem data'}
                  {!repeat && !!originRevision && ' · Rev. ' + collectionRevision}
                  {data.heatDraft && !repeat && !!originRevision
                    ? ' · Rascunho de edição'
                    : (data.heatDraft || (data.heatIndependent && !originRevision && !repeat)) && ' · Rascunho'}
                  {repeat && (data.heatDraft ? ' · Rascunho de nova medição' : ' · Nova coleta ainda não salva')}
                  {!data.heatIndependent && data.heatMeasurementTimeline && (heatScheduled(data.heatMeasurementTimeline) ? ' · Programada · ' : ' · ') + heatPeriod(data.heatMeasurementTimeline)}
                </Typography>
                {!!data.heatSavedAt && (
                  <Typography
                    role="status"
                    variant="caption"
                    color="text.secondary"
                  >
                    {data.heatSavedReview
                      ? 'Avaliação revisada salva com sucesso'
                      : data.heatDraft ? 'Rascunho salvo' : 'Último salvamento'}{' '}
                    · {data.heatSavedAt}
                  </Typography>
                )}
              </Stack>
            </Stack>
          }
        />
      </Box>
      {showLatest && (
        <Alert severity="warning" sx={{ mb: 3, alignItems: 'center', flexShrink: 0,
          '& .MuiAlert-message': { width: '100%', py: 1 } }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2}>
            <Typography variant="body2">
              {linkedId ? revisionNotice : 'Você está consultando uma revisão anterior. Há uma revisão mais recente desta mesma medição.'}
            </Typography>
            {editUrl && (
              <SActionButton type="button" appearance="brand-light"
                onClick={() => {
                  const latestId = data.heatRevisionIds?.[revisionCount - 1];
                  if (latestId && data.heatOpenRevision) props.openHeatRevision(latestId);
                  else window.open(editUrl + '&ultimaRevisao=1', '_blank', 'noopener,noreferrer');
                }}>
                Abrir revisão mais recente
              </SActionButton>
            )}
          </Stack>
        </Alert>
      )}
      {inspection && (
        <Modal open onClose={() => inspect(null)} aria-label="Consulta da revisão aplicada">
          <Box sx={{ outline: 0 }}>
            <ApplicationView bindingLabel={inspection.bindingIds.map(id =>
              destinations.data?.find(row => row.id === id)?.name || 'Vínculo indisponível').join(' · ')}
              parent={props} snapshot={inspection} close={() => inspect(null)} />
          </Box>
        </Modal>
      )}
      {!props.applicationView && revisionCount > 0 && (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ mb: 3, flexShrink: 0 }}>
          <Stack direction={{ xs: 'row', sm: 'column' }} alignItems="center" spacing={1}>
            <Box component="strong">Revisões</Box>
            <CollectionHistoryButton inspect={inspect} companyId={data.heatCompanyId} workspaceId={data.heatWorkspaceId}
              sheetId={data.heatSheetId} revisions={data.heatRevisions} users={usersByRevision}
              rows={destinations.isError ? undefined : destinations.data}
              versions={[...priorVersions, originRevision, ...(data.heatRevisionIds ?? []).slice(collectionRevision)]} />
          </Stack>
        <Stack direction="row" alignItems="center" spacing={2} role="list"
          aria-label="Revisões desta medição" sx={{ minWidth: 0, overflowX: 'auto', whiteSpace: 'nowrap' }}>
          {Array.from({ length: revisionCount }, (_, i) => i + 1).map(number => {
            const active = number === collectionRevision;
            const versionId = active ? originRevision : priorVersions[number - 1] ?? data.heatRevisionIds?.[number - 1];
            const url = !active && versionId ? revisionUrl(versionId) : undefined;
            const count = usersByRevision.get(versionId)?.length ?? 0;
            const label = count === 1 ? '1 vínculo' : count + ' vínculos';
            const compact = active ? label : count + ' V';
            return (
              <Stack key={number} role="listitem" aria-current={active ? 'step' : undefined}
                ref={active ? activeRevisionRef : undefined} alignItems="center" spacing={1}
                sx={{ flexShrink: 0, minWidth: 52, color: 'text.primary', fontSize: 13 }}>
                {url ? (
                  <SActionButton type="button" appearance="glass"
                    aria-label={(number === revisionCount ? 'Abrir revisão ' : 'Consultar revisão ') + number}
                    sx={{ minWidth: 36, px: 2 }}
                    onClick={() => data.heatOpenRevision ? props.openHeatRevision(versionId) :
                      window.open(url, '_blank', 'noopener,noreferrer')}>
                    {number}{number === revisionCount && ' · Mais recente'}
                  </SActionButton>
                ) : (
                  <Box sx={{ px: 3, py: 1, border: '1px solid', borderRadius: 4,
                    borderColor: active ? 'primary.main' : 'divider', fontWeight: 700 }}>
                    {number}{active && ' · Você está aqui'}{number === revisionCount && ' · Mais recente'}
                  </Box>
                )}
                {destinations.isError || !destinations.data ? (
                  <Box component="span">{destinations.isError ? 'Indisponível' : '…'}</Box>
                ) : (
                  <Tooltip arrow title={label + ' em uso na revisão ' + number}>
                    {count ? (
                  <SActionButton type="button" appearance="brand-light" aria-haspopup="dialog"
                    aria-label={label + ' na revisão ' + number}
                    sx={{ minWidth: 0, minHeight: 24, height: 24, px: active ? 6 : 2, py: 0, lineHeight: 1.25, fontSize: 12 }}
                    onClick={() => setShownRevision({ number, id: versionId })}>
                    {compact}
                  </SActionButton>
                    ) : <Box component="span" tabIndex={0} sx={{ fontSize: 12, color: 'text.secondary' }}>{compact}</Box>}
                  </Tooltip>
                )}
              </Stack>
            );
          })}
        </Stack>
        </Stack>
      )}
      {shownRevision && (
        <Dialog open fullWidth maxWidth="sm" aria-labelledby="heat-revision-users"
          onClose={() => setShownRevision(null)}>
          <DialogTitle id="heat-revision-users">Vínculos da revisão {shownRevision.number}</DialogTitle>
          <DialogContent sx={{ color: 'text.primary' }}>
            <Box component="ul" sx={{ m: 0, pl: 5 }}>
              {shownUsers.map(row => {
                const { label, href } = heatInventoryLink(row, data.heatCompanyId, data.heatWorkspaceId);
                return (
                  <Box component="li" key={row.id} sx={{ py: 2, overflowWrap: 'anywhere' }}>
                    <Box component="strong">{label} · </Box>
                    {href ? (
                      <Box component="a" href={href} target="_blank" rel="noopener noreferrer"
                        title="Abrir no inventário em nova aba"
                        sx={{ color: 'text.primary', textDecoration: 'underline', textUnderlineOffset: 3 }}>
                        {row.name} ↗
                      </Box>
                    ) : row.name + ' (destino indisponível)'}
                    <HeatApplicationHistory inspect={inspect} row={row} sheetId={data.heatSheetId}
                      activeId={shownRevision.id} activeNumber={shownRevision.number}
                      revisions={data.heatRevisions} />
                  </Box>
                );
              })}
            </Box>
            {!shownUsers.length && 'Nenhum vínculo usa esta revisão.'}
          </DialogContent>
          <SModalButtons sx={{ m: 0, p: 4 }} buttons={[
            { text: 'Fechar', appearance: 'glass', onClick: () => setShownRevision(null) },
          ]} />
        </Dialog>
      )}
      {comparison && (
        <Alert severity="warning" sx={{mb: 3, color: 'text.primary', '& .MuiAlert-message': {width:'100%'}}}>
          <strong>O novo cálculo alterou o resultado técnico</strong>
          <div>{comparison.context} {comparison.reason}</div>
          {comparison.rows.length > 0 && (
            <Box sx={{maxHeight: '20vh', overflow: 'auto', my: 1,
              '& table': {width:'100%', textAlign:'left', borderCollapse:'collapse'},
              '& th, & td': {py: 0.5, pr: 2, borderBottom: 1, borderColor:'divider', color:'text.primary'}}}>
              <table aria-label="Alterações do cálculo com os dados originais da coleta">
                <thead><tr><th>O que mudou</th><th>Rev. {original?.heatMeasurementTimeline?.revision} · Anterior</th><th>Novo cálculo</th></tr></thead>
                <tbody>{comparison.rows.map(row => (
                  <tr key={row.label}><th scope="row">{row.label}</th><td>{row.before}</td><td><strong>{row.after}</strong></td></tr>
                ))}</tbody>
              </table>
            </Box>
          )}
          <div>A comparação usa os dados originais da coleta. A nova revisão só será criada em 4.4, ao clicar em “Salvar avaliação revisada”.</div>
        </Alert>
      )}
      {data.heatOlderNotice && <Alert severity="warning" sx={{mb: 3}}>{data.heatOlderNotice}</Alert>}
      <Annex13Timeline
        label="Etapas da ficha de calor"
        steps={HEAT_WIZARD_STEPS}
        step={step}
        accessible={3}
        sections={sections}
        completion={heatStepCompletion(sections)}
        disabled={props.loading}
        onSelect={(index) => select(index)}
      />
      <Box
        ref={scroll}
        inert={props.loading}
        sx={{ overflowY: 'auto', minHeight: 0, mt: 6, pr: 2 }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={10}
          alignItems="flex-start"
        >
          <Box sx={{ width: { xs: '100%', md: 240 }, flexShrink: 0 }}>
            <Annex13SubTimeline
              step={step}
              stepLabel={HEAT_WIZARD_STEPS[step].label}
              sections={sections[step]}
              active={section}
              disabled={props.loading}
              onSelect={(id) => select(step, id)}
            />
          </Box>
          <Stack
            component="section"
            aria-label={current.title}
            spacing={8}
            sx={{ minWidth: 0, flex: 1, width: '100%', pb: 8, pt: 4 }}
          >
            <Typography
              ref={heading}
              component="h2"
              tabIndex={-1}
              sx={{
                fontSize: 18,
                fontWeight: 700,
                outline: 'none',
              }}
            >
              {step + 1}.{sections[step].indexOf(current) + 1} {current.title}
              {section === 'readings' && (
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                  sx={{ ml: 4, display: 'inline-block' }}
                >
                  {datesValid && measuredOn
                    ? 'Coleta em ' + measuredOn.split('-').reverse().join('/')
                    : 'Data da coleta pendente em 1.1'}
                </Typography>
              )}
            </Typography>
            {section === 'identification' &&
              (data.heatNewFieldSheet || editingName ? (
                <TextField
                  id="heat-sheet-name"
                  label="Nome da ficha"
                  required
                  fullWidth
                  autoFocus
                  value={
                    editingName ? nameDraft : data.heatFieldSourceName || ''
                  }
                  onBlur={() => {
                    if (editingName) commitName();
                  }}
                  onKeyDown={(event) => {
                    if (!editingName) return;
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      commitName();
                    }
                    if (event.key === 'Escape') {
                      event.preventDefault();
                      event.stopPropagation();
                      setEditingName(false);
                    }
                  }}
                  inputProps={{ maxLength: 160 }}
                  onChange={(event) => {
                    if (editingName) {
                      setNameDraft(event.target.value);
                      return;
                    }
                    props.setData((old) => ({
                      ...old,
                      heatFieldSourceName: event.target.value,
                    }));
                  }}
                  sx={{
                    '& input': {
                      color: 'primary.border',
                      fontWeight: 700,
                      fontSize: 18,
                    },
                  }}
                />
              ) : (
                <Typography
                  data-heat-sheet-name
                  component={data.heatIndependent && !readOnly ? 'button' : 'p'}
                  type={
                    data.heatIndependent && !readOnly ? 'button' : undefined
                  }
                  onClick={
                    data.heatIndependent && !readOnly
                      ? () => {
                          setNameDraft(data.heatFieldSourceName || '');
                          setEditingName(true);
                        }
                      : undefined
                  }
                  aria-label={
                    data.heatIndependent && !readOnly
                      ? 'Editar nome da ficha'
                      : undefined
                  }
                  sx={{
                    background: 'none',
                    border: 0,
                    padding: 0,
                    textAlign: 'left',
                    cursor:
                      data.heatIndependent && !readOnly ? 'pointer' : 'default',
                    color: 'primary.border',
                    fontWeight: 700,
                    fontSize: 18,
                    mt: '-8px',
                  }}
                >
                  {data.heatFieldSourceName ||
                    data.risk?.name ||
                    'Coleta de calor'}
                  {data.heatIndependent && !readOnly && (
                    <EditOutlined
                      aria-hidden="true"
                      sx={{
                        ml: 3,
                        fontSize: 16,
                        verticalAlign: 'middle',
                        opacity: 0.75,
                      }}
                    />
                  )}
                </Typography>
              ))}
            {section === 'identification' && (
              <Stack spacing={4}>
                <IdentificationHeading
                  title="1.1.1 Vínculos"
                  hint={
                    data.heatIndependent && !readOnly ? 'opcionais' : undefined
                  }
                />
                {bindingField}
              </Stack>
            )}
            {current.help &&
              section !== 'identification' &&
              section !== 'binding' &&
              (section !== 'pending' ||
                !!result?.missing.length ||
                !!result?.nr15.scopeMissing.length) && (
                <Typography variant="body2">{current.help}</Typography>
              )}
            {readOnly &&
              section === 'readings' &&
              data.heatAssessment?.situations.some(
                (s) => s.mode === 'DETAILED' || s.mode === 'VARIABLE',
              ) && (
                <SActionButton
                  aria-pressed={summaryView}
                  onClick={() => setSummaryView(!summaryView)}
                >
                  {summaryView ? 'Ver detalhes' : 'Resumir leituras'}
                </SActionButton>
              )}
            {readOnly &&
            ![
              'calculation',
              'nr15',
              'nr9',
              'nho06',
              'comparison',
              'pending',
              ...(data.heatIndependent ? ['consent'] : []),
              'binding',
              'summary',
              'history',
            ].includes(section) ? (
              <Box
                component="fieldset"
                disabled
                sx={{
                  border: 0,
                  p: 0,
                  m: 0,
                  minWidth: 0,
                  '& input, & button, & [role=combobox], & .MuiFormControlLabel-root':
                    { pointerEvents: 'none' },
                }}
              >
                {panel}
              </Box>
            ) : (
              panel
            )}
          </Stack>
        </Stack>
      </Box>
      {discardState !== 'closed' && (
        <Dialog open maxWidth="sm" fullWidth aria-labelledby="heat-discard-title" onClose={cancelDiscard}>
          <DialogTitle id="heat-discard-title" sx={{ color: 'text.primary', fontSize: 18, fontWeight: 600 }}>Descartar rascunho?</DialogTitle>
          <DialogContent sx={{ color: 'text.primary' }}>
            {discardState === 'error' ? <Alert severity="error">Não foi possível confirmar o descarte. Atualize a tabela e confira a ficha antes de tentar novamente.</Alert> : <>
              {repeat ? 'O rascunho da nova medição será descartado. A medição anterior será aberta para consulta.'
                : 'Você voltará à revisão oficial ' + collectionRevision + ' desta medição.'}
              {' '}As alterações do rascunho, inclusive as ainda não salvas, serão perdidas.
              O histórico e os vínculos serão mantidos. Nenhuma revisão será criada.
            </>}
          </DialogContent>
          <SModalButtons sx={{ m: 0, p: 4 }} buttons={discardState === 'error'
            ? [{ text: 'Fechar', appearance: 'glass', onClick: cancelDiscard }]
            : [
              { text: 'Cancelar', appearance: 'brand-light', disabled: discardState === 'busy', onClick: cancelDiscard },
              { text: 'Descartar rascunho', appearance: 'brand-heavy', disabled: discardState === 'busy', onClick: discardDraft },
            ]} />
        </Dialog>
      )}
      {confirmRevision && (
        <Dialog open maxWidth="sm" fullWidth aria-labelledby="heat-official-title" onClose={() => setConfirmRevision(false)}>
          <DialogTitle id="heat-official-title" sx={{ color: 'text.primary', fontSize: 18, fontWeight: 600 }}>Criar a revisão oficial {nextOfficial}?</DialogTitle>
          <DialogContent sx={{ color: 'text.primary' }}>
            Esta será a revisão {nextOfficial} da medição{measuredOn ? ' de ' + measuredOn.split('-').reverse().join('/') : ''}.
            Para continuar editando depois, volte e clique em “Salvar rascunho” ou “Salvar e fechar”. O rascunho ficará disponível sem criar uma revisão.
          </DialogContent>
          <SModalButtons sx={{ m: 0, p: 4 }} buttons={[
            { text: 'Voltar', appearance: 'brand-light', onClick: () => setConfirmRevision(false) },
            { text: 'Criar revisão ' + nextOfficial, appearance: 'brand-heavy', disabled: reviewDisabled,
              onClick: () => { setConfirmRevision(false); requestSave('review'); } },
          ]} />
        </Dialog>
      )}
      {finalReview && !readOnly && (
        <Alert severity="info" sx={{ color: 'text.primary' }}>
          {applyOnly ? <strong>Será aplicada a Rev. {collectionRevision} desta medição. O histórico de aplicações será atualizado sem criar outra revisão.{data.heatDraft && ' O rascunho será mantido.'}</strong> : createsOfficial ? <strong>“Salvar avaliação revisada” criará a revisão oficial {nextOfficial} desta medição.</strong>
            : <strong>Sem alterações na medição, a revisão oficial {collectionRevision} será mantida.</strong>}
          {' '}Para continuar depois, use “Salvar rascunho” ou “Salvar e fechar”. O rascunho não cria revisão nem aplica resultados.
          {reviewPending && ' Ao fechar, as marcações ainda não formalizadas serão perdidas.'}
        </Alert>
      )}
      {repeat && (
        <Typography variant="body2" color="text.primary">
          Dados da coleta anterior reaproveitados. Revise as condições, informe a nova data e preencha as leituras de IBUTG.
          O resultado anterior continua aplicado até a confirmação da nova medição.
        </Typography>
      )}
      {linkedId && !revisionNotice && (
        <Typography variant="body2" color="text.primary">
          {editUrl ? 'Somente consulta. Para alterar a medição, abra a ficha de campo vinculada em outra aba.' : 'Somente consulta. Não foi possível identificar o estabelecimento da ficha vinculada.'}
        </Typography>
      )}
      {readOnly && data.heatAssessment && !savedResult && (
        <Alert severity="info">
          Resultado original incompleto. Os valores exibidos foram recalculados para consulta.
        </Alert>
      )}
      {!readOnly &&
        timingError &&
        section !== 'readings' &&
        section !== 'pending' && (
          <Alert severity="error">
            1.3 Estabilização e medições — {timingError}
          </Alert>
        )}
      {!sendHere && reviewPending && section !== 'summary' && (
        <Typography variant="body2" role="status">
          Revisão marcada e ainda não salva. Confira os vínculos em 4.3 e use
          “Salvar avaliação revisada” em 4.4. Para salvar como rascunho,
          use “Salvar rascunho”. As marcações ficam nesta sessão.
        </Typography>
      )}
      {sendHere && (
        <Typography variant="body2" role="status">
          {applyOnly && applicationError ? applicationError :
            'Envio direto da Rev. ' + collectionRevision + ' · ' + heatDate(measuredOn) + '. A revisão profissional já foi confirmada.'}
        </Typography>
      )}
      {!sendHere && pendingDecisions && section !== 'summary' && (
        <Typography variant="caption">
          {requiresFinalReview || reviewPending
            ? 'Confira as alterações no item 4.4 para salvar a avaliação revisada.'
            : 'Avance diretamente para 4.4 para confirmar a aplicação aos cargos.'}
        </Typography>
      )}
      {!!props.measurementError && (
        <Alert severity="error" sx={{ mt: 4 }}>
          {props.measurementError}
        </Alert>
      )}
      {!datesValid && (
        <Alert severity="error" sx={{ mt: 4 }}>
          Corrija a data incompleta ou inválida em Coleta → Identificação, ou
          deixe-a em branco para salvar a ficha.
        </Alert>
      )}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="flex-end"
        flexWrap="wrap"
        gap={5}
        sx={{ flexShrink: 0, mt: 6 }}
      >
        <SModalButtons
          loading={props.loading}
          onClose={props.onCloseUnsaved}
          sx={{ width: 'auto', mt: 0, alignItems: 'center' }}
          buttons={buttons}
        />
        <Stack
          component="nav"
          aria-label="Navegação da ficha de calor"
          direction="row"
          gap={2}
          sx={{ borderLeft: 1, borderColor: 'divider', pl: 5 }}
        >
          {navigationArrow(-1)}
          {navigationArrow(1)}
        </Stack>
      </Stack>
      {destination !== null && warnings.length > 0 && (
        <Dialog
          open
          fullWidth
          maxWidth="sm"
          aria-labelledby="heat-warning-title"
          onClose={() => setDestination(null)}
        >
          <DialogTitle id="heat-warning-title">
            {warnings.length === 1
              ? 'Uma seção com pendências'
              : warnings.length + ' seções com pendências'}
          </DialogTitle>
          <DialogContent>
            <Typography>
              Você pode salvar um rascunho e consultar resultados preliminares.
              Avançar mantém as pendências em aberto.
            </Typography>
            {warnings.map((issue) => (
              <Box key={issue.id} sx={{ mt: 3 }}>
                <Typography fontWeight={700}>
                  {issue.step + 1}.{issue.index + 1} {issue.title}
                </Typography>
                {issue.reasons.map((reason) => (
                  <Typography key={reason} variant="body2">
                    {reason}
                  </Typography>
                ))}
              </Box>
            ))}
          </DialogContent>
          <SModalButtons
            sx={{ m: 0, p: 4 }}
            buttons={[
              {
                text: 'Resolver pendências',
                appearance: 'brand-heavy',
                onClick: () => navigate(warnings[0].step, warnings[0].id),
              },
              {
                text: 'Avançar mesmo assim',
                appearance: 'brand-light',
                onClick: () => {
                  warnings.forEach((issue) =>
                    acknowledged.current.add(issue.key),
                  );
                  const target = positions[destination];
                  navigate(target.step, target.section);
                },
              },
            ]}
          />
        </Dialog>
      )}
      {single && pendingSave && (
        <Dialog
          open
          fullWidth
          maxWidth="sm"
          aria-labelledby="manual-time-title"
          onClose={() => setPendingSave(null)}
        >
          <DialogTitle id="manual-time-title">
            Alteração de horário · Situação {single.index + 1}
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 4 }}>
              Horário salvo · {single.before} → <strong>{single.after}</strong>
            </Typography>
            <TextField
              autoFocus
              required
              fullWidth
              multiline
              minRows={2}
              label="Justificativa da alteração manual de horário"
              helperText="O motivo será registrado no histórico da ficha."
              inputProps={{ maxLength: 1000 }}
              value={
                Object.prototype.hasOwnProperty.call(
                  data.heatTimeReasons,
                  single.id,
                )
                  ? data.heatTimeReasons[single.id]
                  : ''
              }
              onChange={(e) => {
                const value = e.target.value;
                props.setData((old) => ({
                  ...old,
                  heatTimeReasons: {
                    ...old.heatTimeReasons,
                    [single.id]: value,
                  },
                }));
              }}
            />
          </DialogContent>
          <SModalButtons
            sx={{ m: 0, p: 4 }}
            buttons={[
              {
                text: 'Voltar',
                appearance: 'brand-light',
                onClick: () => setPendingSave(null),
              },
              {
                text: pendingSave.advance
                  ? (advanceAction?.text ?? 'Salvar e avançar')
                  : pendingSave.mode === 'close'
                    ? 'Salvar e fechar'
                    : pendingSave.mode === 'review'
                      ? 'Confirmar revisão'
                      : 'Salvar',
                appearance: 'brand-heavy',
                disabled: !!props.reasonError || props.loading,
                onClick: () => {
                  setPendingSave(null);
                  void submitSave(pendingSave);
                },
              },
            ]}
          />
        </Dialog>
      )}
    </SModalPaper>
  );
}


// The history dialog remains mounted so its scroll position and expanded rows survive.
function ApplicationView({parent, snapshot, close, bindingLabel}: {
  bindingLabel: string;
  parent: IUseModalQuantity;
  snapshot: ApplicationSnapshot;
  close: () => void;
}) {
  const q = snapshot.quantity;
  const source = parent.data;
  const form = useForm<any>({defaultValues: q});
  const [data, setData] = useState<IUseModalQuantity['data']>(() => ({
    ...initialQuantityState, ...q,
    risk: source.risk, type: source.type,
    heatIndependent: true, heatFieldOperation: 'VIEW',
    heatSheetId: source.heatSheetId, heatFieldSourceName: source.heatFieldSourceName,
    heatCompanyId: source.heatCompanyId, heatWorkspaceId: source.heatWorkspaceId,
    heatRevisions: source.heatRevisions, heatActors: source.heatActors,
    heatBindingLabel: bindingLabel, heatBindingIds: snapshot.bindingIds, heatCollectors: q.heatCollectors ?? [],
    heatProfessionalNotes: q.professionalReview?.notes ?? '',
    heatOriginalMeasurement: q,
  }));
  return <HeatMeasurementWizard {...parent} applicationView data={data} setData={setData}
    control={form.control} setValue={form.setValue} handleSubmit={form.handleSubmit}
    onCloseUnsaved={close} onClose={close} loading={false} measurementError=""
    heatIntent="" heatPeriodChange={{}} manualTimes={[]} reasonError=""
    submitHeat={async () => false} onSubmit={async () => undefined} />;
}
