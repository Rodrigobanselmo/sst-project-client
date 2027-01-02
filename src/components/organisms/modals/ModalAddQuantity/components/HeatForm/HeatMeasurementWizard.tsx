import { ThemeProvider } from '@mui/material/styles';
import { heatContrastTheme, heatTechnicalColor } from './heat-technical-color';
import { applicationSelection } from '@v2/pages/companies/ho-monitoring/HeatApplicationSummary';
import { collectionStyles, resultStyles, reviewStyles, technicalStyles } from './heat-collection-styles';
import { heatMeasurementChanges } from 'core/utils/heat-measurement-history';
import { heatImpactLinks, HeatReadingPosition, rememberHeatView, restoreHeatView } from './heat-reading-position';
import { canSaveHeatDraft, heatDraftReviewLabels, heatEditChanges } from './heat-edit-state';
import { Explain } from './HeatResultComparison';
import { bindingParts } from '@v2/pages/companies/ho-monitoring/HeatBindingReview';
import { heatPendingPart, heatShortcuts, HeatShortcut } from './heat-navigation';
import { HeatNavigationStatus } from './HeatNavigationStatus';
import { checklist, reviewNotices, newCollectionHint } from './heat-review';
import { HeatComparison } from './HeatComparison';
import { comparisonParts } from './HeatCriteriaPanel';
import { HeatNhoResult, nhoParts } from './HeatNhoResult';
import { HeatNr9Result, nr9Parts } from './HeatNr9Result';
import { HeatNr15Result, nr15Parts } from './HeatNr15Result';
import { HeatCalculation, calculationParts } from './HeatCalculation';
import { HeatCollectionGuide } from './HeatCollectionGuide';
import { HeatIdentificationLines } from './HeatIdentificationLines';
import { heatApplicationIssues, applicationIssueCount } from './heat-application-issues';
import { HeatApplicationIssues } from './HeatApplicationIssues';
import { heatEngineComparison } from 'core/utils/heat-engine-change';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { ButtonBase, Modal } from '@mui/material';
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
import { heatDate, heatPeriod, heatScheduled } from 'core/utils/heat-validity';
import { HeatValidity } from './HeatValidity';
import { HeatHistory } from './HeatHistory';
import { HeatCollectors } from './HeatCollectors';
import { HeatFinalReview } from './HeatFinalReview';
import { HeatProfessionalReview, professionalParts } from './HeatProfessionalReview';
import { HeatReview, reviewParts } from './HeatReview';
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
  collectorMessage,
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
      sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4 }}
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
  const resetting = useRef(false);
  const decisionBasis = heatApplicationBasis(data.heatAssessment, measuredOn);
  const priorDecisionBasis = useRef(decisionBasis);
  useEffect(() => {
    if (priorDecisionBasis.current === decisionBasis) return;
    priorDecisionBasis.current = decisionBasis;
    if (resetting.current) return;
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
    if (resetting.current) return;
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
  useEffect(()=>{resetting.current=false;});
  const independentEdit = !!data.heatIndependent && !readOnly;
  const dirty = independentEdit && props.heatChanged(measuredOn,collectionNote);
  const draftChanges = independentEdit && props.heatChanged(measuredOn,collectionNote,false);
  const newCollection = data.heatNewFieldSheet || data.heatFieldOperation==='NEW_MEASUREMENT';
  const canDraft = canSaveHeatDraft(data, draftChanges);
  const emptySheet = independentEdit && data.heatNewFieldSheet && !data.heatDraft && !canDraft;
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
  const unchanged = independentEdit && !newCollection && !!originRevision &&
    !data.heatDraft && !data.heatEngineChanged && !dirty && !pendingDecisions &&
    !reviewPending && data.heatTechnicalAction==='KEEP' &&
    !!original?.heatAssessment?.reviewed===!!data.heatAssessment?.reviewed;
  const official = unchanged && !!(technical || data.heatAssessment?.reviewed);
  // Compare against the session baseline even if automatic invalidation
  // still makes the draft look different after the last value is restored.
  useEffect(() => {
    if (!independentEdit || !dirty || newCollection || !originRevision || !original) return;
    if (!props.canRestoreHeat(measuredOn, collectionNote)) return;
    resetting.current = true;
    props.resetHeatEdits();
  }, [data, dirty, measuredOn, collectionNote]);
  const impactFields = dirty && original?.heatAssessment && !newCollection
    ? heatMeasurementChanges(original, { ...original, heatAssessment: data.heatAssessment, measuredOn })
        .map(change => change.field) : [];
  if (dirty && !newCollection && (pendingDecisions || (data.heatOfficialBindings &&
      JSON.stringify(data.heatOfficialBindings) !== JSON.stringify(data.heatBindingIds))))
    impactFields.push('heatBindingIds');
  const impacts = heatImpactLinks(impactFields);
  const adjustmentChanged = impactFields.some(field => ['heatAssessment.clothing', 'heatAssessment.hood'].includes(field));
  if (dirty && (data.heatTechnicalAction === 'CLEAR' ||
    (original?.heatAssessment?.reviewed && !data.heatAssessment?.reviewed)))
    impacts.push({step: 3, id: 'consent', label: '4.2 Confirmações profissionais'});
  const changes = independentEdit && !newCollection && (dirty || data.heatDraft)
    ? heatEditChanges(data, measuredOn, collectionNote) : [];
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
  const repeat = data.heatIndependent && !data.heatNewFieldSheet && data.heatFieldOperation === 'NEW_MEASUREMENT';
  const createsOfficial = data.heatDraft || data.heatEngineChanged || !originRevision || repeat || reviewPending ||
    JSON.stringify(data.heatAssessment) !== JSON.stringify(original?.heatAssessment) || measuredOn !== original?.measuredOn ||
    collectionNote !== (original?.selectionReason ?? '');
  const collectorMissing = independentEdit &&
    (createsOfficial || !!original?.heatCollectors?.length) &&
    !data.heatCollectors.some(p => Number.isSafeInteger(p.id) && p.id > 0 && p.name?.trim());
  const sections = heatWizardSections(
    data.heatAssessment,
    editingName
      ? nameDraft
      : data.heatIndependent || data.heatNewFieldSheet
        ? data.heatFieldSourceName
        : data.heatFieldSourceName || data.risk?.name || 'Coleta de calor',
    datesValid,
    {
      collectorMissing,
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
      statusLabel: official ? 'Sem alterações pendentes' : pendingDecisions || dirty ? 'Alterações a salvar' : statusLabel,
      state:
        pending || pendingDecisions
          ? 'pending'
          : technical || data.heatAssessment.reviewed
            ? 'complete'
            : 'info',
    };
  }
  const reviewAllowed =
    sections[0][0].state === 'complete' &&
    !!result &&
    (result.nr15.outOfScope ||
      (result.valid && !result.nr15.scopeMissing.length && !!measuredOn));
  const editingDraft = independentEdit && data.heatDraft && !newCollection && !!originRevision;
  if (editingDraft) {
    const [, professional, , summary] = sections[3];
    const labels = heatDraftReviewLabels(
      professional.statusLabel, dirty, pendingDecisions, reviewPending,
    );
    professional.statusLabel = labels.professional;
    summary.statusLabel = labels.summary;
  }
  const history = data.heatMeasurementTimeline?.history ?? [];
  const collectionRevision = data.heatIndependent
    ? history.slice(history.map((entry: any) => entry.change).lastIndexOf('NEW_MEASUREMENT') + 1).length + 1
    : data.heatMeasurementTimeline?.revision;
  const officialRevision = repeat || !originRevision ? undefined : collectionRevision;
  const priorVersions = collectionVersions(data.heatMeasurementTimeline).reverse().slice(0, -1);
  const revisionCount = !repeat && data.heatIndependent && originRevision
    ? Math.max(data.heatRevisionIds?.length ?? 0, collectionRevision) : 0;
  const destinations = useHeatSources(repeat || revisionCount || data.heatAdoptions.length ? data.heatCompanyId : '', data.heatWorkspaceId);
  const applicationIssues = readOnly ? [] : heatApplicationIssues(
    data.heatAdoptions, destinations.data, destinations.isError,
  );
  const applicationError = applicationIssues.length ? applicationIssueCount(applicationIssues.length) : '';
  if (applicationError) {
    const [overview, , binding, summary] = sections[3];
    if (overview.state !== 'pending') overview.statusLabel = 'Ver aplicações pendentes';
    binding.state = 'pending';
    binding.statusLabel = 'Conferir aplicações';
    summary.state = 'pending';
    summary.statusLabel = 'Aplicação bloqueada';
  }
  if (collectorMissing) {
    for (const item of [sections[3][1], sections[3][3]]) {
      item.state = 'pending';
      item.statusLabel = 'Verifique o item 1.1.3';
    }
  }
  const current = sections[step].find(item => item.id === section) || sections[step][0];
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
  const shortcut = useRef<HeatShortcut | undefined>(undefined);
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
  const [editingNotes, setEditingNotes] = useState(false);
  const [selectedPart, setDetail] = useState<string | number>('');
  const [expanded, setExpanded] = useState(true);
  const planning = section === 'planning' && !!data.heatAssessment;
  const readings = section === 'readings' && !!data.heatAssessment;
  const activities = section === 'activities' && !!data.heatAssessment;
  const equipment = section === 'equipment' && !!data.heatAssessment;
  const environment = section === 'environment' && !!data.heatAssessment;
  const clothing = section === 'clothing' && !!data.heatAssessment;
  const procedure = section === 'procedure' && !!data.heatAssessment;
  const calculation = section === 'calculation' && !!data.heatAssessment;
  const nr15 = section === 'nr15' && !!data.heatAssessment;
  const nr9 = section === 'nr9' && !!data.heatAssessment;
  const nho = section === 'nho06' && !!data.heatAssessment;
  const PreventiveResult = nho ? HeatNhoResult : HeatNr9Result;
  const comparing = section === 'comparison' && !!data.heatAssessment;
  const reviewing = section === 'pending' && !!data.heatAssessment;
  const professional = section === 'consent' && !!data.heatIndependent && !!data.heatAssessment;
  const initialBindings = useRef(data.heatBindingIds);
  const bindingReview = section === 'binding' && data.heatIndependent && !readOnly && !!result && !!data.heatAssessment;
  const finalReview = section === 'summary' && data.heatIndependent && !!result;
  const historyPanel = section === 'history' && data.heatIndependent;
  const parts = historyPanel ? [
    '4.5.1 Identificação e rastreabilidade',
    '4.5.2 Linha do tempo',
    '4.5.3 Alterações e impactos técnicos',
    '4.5.4 Entenda as correções e o histórico',
  ] : finalReview ? [
    '4.4.1 Síntese da coleta',
    '4.4.2 Resultados por finalidade',
    '4.4.3 Confirmações profissionais',
    '4.4.4 Abrangência e aplicação dos resultados',
    ...(readOnly ? [] : ['4.4.5 O que acontecerá ao salvar']),
  ] : bindingReview ? bindingParts : professional ? professionalParts : reviewing ? reviewParts : comparing ? comparisonParts : nho ? nhoParts : nr9 ? nr9Parts : nr15 ? nr15Parts : calculation ? calculationParts(data.heatAssessment!) : procedure ? [
    '2.4.1 Verificações automáticas',
    '2.4.2 Procedimento de medição',
    '2.4.3 Representatividade dos 60 minutos',
  ] : clothing ? [
    '2.3.1 Vestimenta',
    '2.3.2 Utilização de capuz',
    '2.3.3 Aclimatização',
  ] : environment ? [
    '2.2.1 Tipo de ambiente',
    '2.2.2 Fonte artificial de calor',
    '2.2.3 Condição da exposição',
  ] : equipment ? [
    '2.1.1 Medidor',
    '2.1.2 Certificado de calibração',
    '2.1.3 Incerteza do IBUTG médio',
  ] : activities ? data.heatAssessment!.situations.flatMap((_, i) => {
    const prefix = '1.4.' + (i + 1);
    return [
      prefix + ' Situação ' + (i + 1),
      prefix + '.1 Atividade real observada',
      prefix + '.2 Atividade análoga e taxa metabólica',
    ];
  }) : readings ? data.heatAssessment!.situations.flatMap((s, i) => {
    const prefix = '1.3.' + (i + 1);
    return [prefix + ' Situação ' + (i + 1), prefix + '.1 Configuração', prefix + '.2 Estabilização preliminar',
      prefix + '.3 Horários das leituras', prefix + '.4 Leituras', prefix + '.5 ' + (s.mode === 'DETAILED' ? 'Estabilidade dos sensores' :
        s.mode === 'VARIABLE' ? 'Amostragem' : 'Declaração de estabilidade')];
  }) : planning
    ? data.heatAssessment!.situations.map((_, i) => 'Situação ' + (i + 1))
    : ['Vínculos', 'Data da coleta', ...(data.heatIndependent ? ['Profissionais da coleta'] : []), 'Observações da coleta'];
  const connected = (section === 'identification' || planning || readings || activities || equipment || environment || clothing || procedure || calculation || nr15 || nr9 || nho || comparing || reviewing || professional || bindingReview || finalReview || historyPanel) && expanded;
  const detail = typeof selectedPart === 'number' ? parts[selectedPart - 1] || '' : selectedPart;
  const activeRoute = parts.indexOf(detail) + 1;
  const showPart = (name: string) => !detail || detail === name;
  const [trail, setTrail] = useState<HeatReadingPosition[]>([]);
  const previous = trail[trail.length - 1];
  type Travel = 'normal' | 'jump' | 'return';
  const queuedTravel = useRef<Travel>('normal');
  const restoring = useRef<HeatReadingPosition | null>(null);
  const [jump, setJump] = useState(0);
  const navigate = (index: number, id: string, target?: HeatShortcut, travel: Travel = 'jump') => {
    setDestination(null);
    const back = travel === 'return' ? previous : undefined;
    if (back) {
      restoring.current = back;
      setTrail(trail.slice(0, -1));
    } else if (travel === 'jump' && scroll.current &&
      (id !== section || (target?.part ?? 0) !== activeRoute || target?.field)) {
      const number = (step + 1) + '.' + (sections[step].indexOf(current) + 1);
      setTrail([...trail.slice(-19), {
        step, section, detail, expanded, label: detail || number + ' ' + current.title,
        ...rememberHeatView(scroll.current),
      }]);
    } else if (travel === 'normal') setTrail([]);
    setJump(value => travel === 'normal' ? 0 : value + 1);
    setDetail(back?.detail ?? target?.part ?? '');
    setExpanded(back?.expanded ?? true);
    setStep(index);
    if (id === 'history') setHistoryViewed(true);
    setSection(id);
    setFocusField(target?.field ?? '');
  };
  const select = (index: number, id = sections[index][0].id, target?: HeatShortcut, travel: Travel = target ? 'jump' : 'normal') => {
    shortcut.current = target;
    queuedTravel.current = travel;
    const to = positions.findIndex(
      (item) => item.step === index && item.section === id,
    );
    if (warningsFor(to).length) return setDestination(to);
    navigate(index, id, target, travel);
  };
  const reviewApplication = (id: string) => navigate(3, 'binding', {
    step: 3, id: 'binding', part: 3, field: 'application-' + id, label: bindingParts[2],
  });
  const applicationPanel = applicationIssues.length ? (
    <HeatApplicationIssues issues={applicationIssues} onReview={reviewApplication} />
  ) : null;
  const follow = (index: number, id: string) => select(index, id, undefined, 'jump');
  const locate = (field: string) => {
    const target = heatFieldTarget(field);
    navigate(target.step, target.section, {step: target.step, id: target.section,
      label: field, field, part: heatPendingPart(field)});
  };
  useEffect(() => {
    const root = scroll.current;
    const saved = restoring.current;
    restoring.current = null;
    if (saved && root) {
      restoreHeatView(root, saved);
      const frame = requestAnimationFrame(() => { root.scrollTop = saved.top; });
      return () => cancelAnimationFrame(frame);
    }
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
    if (!jump || !root) return;
    const panel = root.querySelector<HTMLElement>('section');
    const destinationNode = (focusField && document.getElementById('heat-' + focusField)) ||
      panel?.querySelector<HTMLElement>(`[data-heat-target="${activeRoute}"]`) ||
      panel?.querySelector<HTMLElement>('[data-heat-target]') || panel;
    if (!destinationNode) return;
    destinationNode.setAttribute('data-heat-arrival', '');
    if (panel && (!focusField || !document.getElementById('heat-' + focusField)) && panel.getBoundingClientRect().top >= root.getBoundingClientRect().bottom)
      panel.scrollIntoView({ block: 'start' });
    const clear = () => destinationNode.removeAttribute('data-heat-arrival');
    const timer = window.setTimeout(clear, 2200);
    return () => { clear(); window.clearTimeout(timer); };
  }, [step, section, focusField, jump]);
  type SaveRequest = { mode: 'stay' | 'close' | 'review'; advance: boolean };
  const [pendingSave, setPendingSave] = useState<SaveRequest | null>(null);
  const single =
    props.manualTimes.length === 1 ? props.manualTimes[0] : undefined;
  const next = positions[position + 1];
  const submitSave = async ({ mode, advance }: SaveRequest) => {
    if (mode === 'review' && collectorMissing) return locate('heatCollectors');
    if (mode === 'review' && applicationError) return reviewApplication(applicationIssues[0].id);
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
  // Reuse the review panel's findings without adding any new blocking conditions.
  const alerts = result && data.heatAssessment
    ? reviewNotices(data.heatAssessment, result, measuredOn).alerts : [];
  const checks = result && data.heatAssessment
    ? checklist(sections, result, data.heatAssessment, !readOnly && timingError ? String(timingError) : undefined, collectorMissing) : [];
  const shortcuts = heatShortcuts(sections, checks, alerts, datesValid, applicationIssues);
  const navigationStatus = (index: number, itemId?: string, complete?: boolean) => {
    const group = sections[index];
    const item = group.find(entry => entry.id === itemId);
    const matches = (target: HeatShortcut) => !itemId || target.id === itemId;
    const pending = shortcuts[index].pending.filter(matches);
    const technicalAlerts = shortcuts[index].alerts.filter(matches);
    const context = item?.title ?? (complete === undefined ? 'Resumo · ' : '') + HEAT_WIZARD_STEPS[index].label;
    const status = item
      ? item.state === 'pending' && item.statusLabel === 'Necessário para concluir' ? undefined
        : item.state === 'optional' && item.statusLabel !== 'Opcional' ? 'Opcional · ' + item.statusLabel
        : item.statusLabel
      : complete === undefined ? 'Etapa ' + (index + 1) + (pending.length ? '' : ' · Sem pendências')
        : pending.length ? undefined : complete ? 'Concluída' : 'Consulta';
    return <HeatNavigationStatus context={context} status={status} pending={pending} alerts={technicalAlerts}
      disabled={props.loading} open={target => select(target.step, target.id, target)} />;
  };
  const requiresFinalReview = !!(
    data.heatWithdrawals.length || data.heatJobEdits.length
  );
  const saveDisabled =
    !canDraft || props.loading || !datesValid || requiresFinalReview || !!timingError;
  const save = () => {
    if (reviewPending && !data.heatIndependent) return select(3, 'summary');
    if (!saveDisabled && !readOnly)
      requestSave(data.heatFieldOperation ? 'stay' : 'close');
  };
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
  const title = official ? 'Avaliação de calor' : repeat ? 'Nova medição de calor' : readOnly
    ? 'Consultar ficha de calor'
    : data.heatFieldOperation === 'CORRECTION'
      ? 'Corrigir coleta de calor'
      : data.heatFieldOperation === 'NEW_MEASUREMENT'
        ? 'Nova coleta de calor'
        : 'Ficha de calor';
  const reviewAction =
    step === 3 &&
    ((section === 'consent' && !data.heatIndependent) || section === 'summary');
  const reviewOnly = reviewPending || (finalReview && pendingDecisions);
  const showDraftActions = (canDraft || emptySheet) && (data.heatIndependent || !reviewOnly);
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
  const applyBlocked = props.loading || !datesValid || !!timingError || !applyOnly ||
    !!applicationError;
  const reviewDisabled =
    props.loading || !datesValid || collectorMissing || !canSubmitReview || !!timingError || !!applicationError;
  const directReview = data.heatIndependent && section === 'binding';
  const sendHere = directReview && directApplication && applyOnly;
  const gotoReview = !sendHere && (directReview || (reviewPending && section !== 'summary'));
  const buttons: IModalButton[] = [];
  if (readOnly || unchanged) {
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
    if (dirty) buttons.push({
      text:'Desfazer alterações', appearance:'glass', disabled:props.loading,
      onClick:()=>{resetting.current=true;setEditingName(false);props.resetHeatEdits();},
    });
    if (!dirty && independentEdit && !canDraft) buttons.push({
      text:'Fechar',appearance:'glass',disabled:props.loading,onClick:props.onCloseUnsaved,
    });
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
    if (showDraftActions)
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
    if (showDraftActions && data.heatFieldOperation)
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
    if (!data.heatIndependent && !directReview && advanceAction)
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
            appearance={back ? 'brand-light' : 'glass'}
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
        procedureRoute={procedure ? activeRoute : undefined}
        clothingRoute={clothing ? activeRoute : undefined}
        environmentRoute={environment ? activeRoute : undefined}
        equipmentRoute={equipment ? activeRoute : undefined}
        activityRoute={activities ? activeRoute : undefined}
        readingRoute={readings ? activeRoute : undefined}
        readingDate={datesValid && measuredOn ? measuredOn.split('-').reverse().join('/') : 'Data da coleta pendente em 1.1'}
        planningRoute={activeRoute}
        planningExpanded={expanded}
        showAllSituations={() => { setDetail(''); setExpanded(true); }}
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
        context43={bindingReview && result && data.heatAssessment ? {
          applicationIssues, route:activeRoute, measuredOn, revision: officialRevision,
          initialIds:initialBindings.current, officialIds:data.heatOfficialBindings, navigate, assessment:data.heatAssessment,result
        }:undefined}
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
        spacing={6}
        sx={{ display: section === 'identification' ? 'flex' : 'none' }}
      >
        <Stack data-heat-target="2" spacing={4} sx={{ display: showPart('Data da coleta') ? 'flex' : 'none' }}>
          {!detail && <IdentificationHeading
            title="Data da coleta"
            hint={repeat ? 'obrigatória para nova medição' : 'opcional para salvar'}
          />}
          {!measuredOn && !readOnly && detail === 'Data da coleta' && <Typography variant="caption">{repeat ? 'Obrigatória para nova medição' : 'Opcional para salvar'}</Typography>}
          <Controller
            name="measuredOn"
            control={control}
            defaultValue={data.measuredOn}
            render={({ field }) => (
              <SstDateField
                compactCalendar
                disabled={readOnly}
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
          {!measuredOn && connected && !detail && !readOnly && <Typography variant="caption" sx={{ display: { xs: 'none', md: 'block' } }}>
            {repeat ? 'Obrigatória para nova medição' : 'Opcional para salvar'}
          </Typography>}
          {!measuredOn && !readOnly && !repeat && <Typography variant="caption">
            A data pode ser exigida para aplicar o resultado.
          </Typography>}
        </Stack>
        {data.heatIndependent && (
          <Stack data-heat-target="3" spacing={4} sx={{ display: showPart('Profissionais da coleta') ? 'flex' : 'none' }}>
            {!detail && <IdentificationHeading
              title="Profissionais que realizaram a coleta"
              hint={readOnly ? undefined : 'obrigatório para oficializar'}
            />}
            {!readOnly && (
              <Typography variant="body2">
                Selecione ao menos uma pessoa que realizou a coleta para oficializar a medição.
                Você pode salvar o rascunho sem essa identificação.
              </Typography>
            )}
            {readOnly ? (
              <Typography>
                {data.heatCollectors.map((p) => p.name).join(' · ') ||
                  'Não identificado nesta versão da ficha.'}
              </Typography>
            ) : (
              <HeatCollectors data={data} setData={props.setData} />
            )}
          </Stack>
        )}
        <Stack data-heat-target={parts.length} spacing={4} sx={{ display: showPart('Observações da coleta') ? 'flex' : 'none' }}>
          {!detail && <IdentificationHeading
            title="Observações da coleta" hint="opcional" />}
          <Controller
            name="selectionReason"
            control={control}
            defaultValue={data.selectionReason}
            render={({ field }) => !editingNotes || readOnly ? (
              <Typography component="div" sx={{ fontSize: 14, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {field.value?.trim() ? field.value : 'Sem observações'}
                {!readOnly && (
                  <Tooltip title="Editar observações da coleta" arrow>
                    <SActionButton
                      type="button"
                      appearance="command"
                      aria-label="Editar observações da coleta"
                      onClick={() => setEditingNotes(true)}
                      sx={{ minWidth: 32, width: 32, height: 32, p: 0, ml: 2, verticalAlign: 'middle' }}
                    >
                      <EditOutlined sx={{ fontSize: 16 }} />
                    </SActionButton>
                  </Tooltip>
                )}
              </Typography>
            ) : (
              <TextField
                {...field}
                autoFocus
                onBlur={() => {
                  field.onBlur();
                  setEditingNotes(false);
                }}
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
            <HeatProfessionalReview currentRevision={createsOfficial ? officialRevision : undefined} markHeatDecision={props.markHeatDecision} route={activeRoute} measuredOn={measuredOn}
              data={data}
              setData={props.setData}
              result={result}
              select={follow}
              technical={technical}
              technicalAllowed={technicalAllowed}
              legalAllowed={reviewAllowed}
              legalPending={legalPending}
              readOnly={readOnly}
            />
          ) : comparing && result && data.heatAssessment ? (
            <HeatComparison data={data} measuredOn={measuredOn} a={data.heatAssessment}
              r={result} route={activeRoute} navigate={(index,id)=>{
                navigate(index,id);
                if (id === 'equipment') setDetail('2.1.3 Incerteza do IBUTG médio');
              }} />
          ) : (nr9 || nho) && result && data.heatAssessment ? (
            <PreventiveResult key={activeRoute} a={data.heatAssessment} result={result}
              route={activeRoute} navigate={navigate}
              technicalReviewed={data.heatIndependent
                ? data.heatTechnicalAction === 'KEEP' && !!data.professionalReview?.audit
                : data.heatAssessment.reviewed} />
          ) : nr15 && result && data.heatAssessment ? (
            <HeatNr15Result key={activeRoute} a={data.heatAssessment} result={result}
              route={activeRoute} navigate={navigate} readOnly={readOnly} />
          ) : calculation && result && data.heatAssessment ? (
            <HeatCalculation key={activeRoute} a={data.heatAssessment} result={result}
              route={activeRoute} preliminary={current.state !== 'complete' || !!timingError}
              navigate={navigate} />
          ) : section === 'pending' && result && data.heatAssessment ? (
            <HeatReview collectorMissing={collectorMissing} applicationPanel={applicationPanel} key={activeRoute} route={activeRoute} measuredOn={measuredOn}
              sections={sections}
              a={data.heatAssessment}
              result={result}
              readOnly={readOnly}
              select={follow}
              locate={locate}
              timingError={
                !readOnly && timingError ? String(timingError) : undefined
              }
              needsDate={!measuredOn && !result.nr15.outOfScope}
            />
          ) : section === 'history' && data.heatIndependent ? (
            <HeatHistory revisions={data.heatRevisions} route={activeRoute}
              measuredOn={measuredOn} responsible={data.heatCollectors.map(p => p.name).join(' · ')}
              revision={revisionCount ? officialRevision : undefined}
              uses={revisionCount && destinations.data && !destinations.isError ? usersByRevision.get(originRevision)?.length ?? 0 : undefined} />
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
          {!applicationError && !directApplication && !!data.heatAdoptions.length && (
            <Typography>
              {applicationSelection(data.heatAdoptions.length)} · Confirme em “Salvar avaliação revisada”.
            </Typography>
          )}
          {(readOnly || !data.heatIndependent) && current.help && (
            <Typography variant="body2">{current.help}</Typography>
          )}
        </Stack>
      )}
      {finalReview && result ? (
        <HeatFinalReview
          markHeatDecision={props.markHeatDecision}
          setData={props.setData}
          data={data}
          result={result}
          measuredOn={measuredOn}
          technical={technical}
          legalPending={legalPending}
          readOnly={readOnly}
          select={follow}
          route={activeRoute}
          currentRevision={officialRevision}
          newRevision={!applyOnly && createsOfficial ? nextOfficial : undefined}
          applicationPanel={applicationPanel}
          technicalAllowed={technicalAllowed}
          legalAllowed={reviewAllowed}
          applyOnly={applyOnly}
          unchanged={unchanged}
          blocked={applyOnly ? applyBlocked : reviewDisabled}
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
    <ThemeProvider theme={heatContrastTheme}>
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
        '&& [data-identification] [data-heat-binding-name]': { fontSize: 14 },
        // Vertical step buttons extend into the scroll clip. Draw around their content.
        '&& nav button:focus-visible:not(.MuiStepButton-vertical), && nav .MuiStepButton-vertical:focus-visible::after': {
          outline: '2px solid',
          outlineColor: heatTechnicalColor,
          outlineOffset: '2px',
        },
        '&& nav button': { scrollMarginBlock: '6px' },
        '&& nav button:focus-visible:not(.MuiButton-root)': { borderRadius: '4px' },
        '&& nav .MuiStepButton-vertical:focus-visible::after': {
          content: '""',
          position: 'absolute',
          inset: '4px 8px',
          pointerEvents: 'none',
          borderRadius: '4px',
        },
        '&& nav .MuiStepButton-root[aria-current] .MuiStepLabel-label, && nav .MuiStep-root:has([aria-current] > [data-heat-link]) > .MuiStepButton-root .MuiStepLabel-label, && [aria-current="step"] > [data-heat-link]': {
          color: heatTechnicalColor,
          textDecorationColor: (theme) => theme.palette.primary.main,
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
      <Box sx={{ overflowY: 'auto', overflowX: 'hidden', maxHeight: '40dvh', flexShrink: 0,
        overflowWrap: 'anywhere', '& > .MuiBox-root': { mb: 3 },
        '& > .MuiAlert-root': { py: 0, px: 4, alignItems: 'center', mb: 2 },
        '& > .MuiAlert-root .MuiAlert-icon, & > .MuiAlert-root .MuiAlert-message': { py: 2 },
      }}>
        <SModalHeader
          onClose={props.onCloseUnsaved}
          title={
            <Stack spacing={1} sx={{ pr: 18, minWidth: 0, width: '100%' }}>
              <Typography component="h1" sx={{ fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.3 }}>
                {title} · {data.heatFieldSourceName || data.risk?.name || 'Calor'}
              </Typography>
              <Stack direction="row" flexWrap="wrap" alignItems="center" columnGap={5} rowGap={1}>
                <Typography variant="body2">
                  Medição {measuredOn ? heatDate(measuredOn) : 'sem data'}
                  {editingDraft && ' · Rascunho de edição'}
                  {!editingDraft && !repeat && !!originRevision && ' · Rev. ' + collectionRevision}
                  {official && ' · Oficializada'}
                  {dirty && ' · Alterações não salvas'}
                  {!editingDraft && !dirty && !repeat && (data.heatDraft || (data.heatIndependent && !originRevision)) && ' · Rascunho'}
                  {repeat && (data.heatDraft ? ' · Rascunho de nova medição' : ' · Nova coleta ainda não salva')}
                  {!data.heatIndependent && data.heatMeasurementTimeline && (heatScheduled(data.heatMeasurementTimeline) ? ' · Programada · ' : ' · ') + heatPeriod(data.heatMeasurementTimeline)}
                </Typography>
                {editingDraft && (
                  <Typography variant="body2">
                    Revisão oficial {collectionRevision}
                    {original?.professionalReview?.audit?.actorId && original?.heatReviewAudit?.actorId && original?.heatAssessment?.reviewed
                      ? ' · Revisão técnica confirmada e conclusão da NR-15 adotada'
                      : ''}
                  </Typography>
                )}
                {!!changes.length && <Box sx={{maxWidth:'100%', overflowWrap:'anywhere',color:'text.primary','& summary, & summary::marker':{color:'text.primary'}}}>
                  <Explain title="O que mudou em relação à revisão oficial?">
                    {changes.map((text,index)=><Typography key={index} variant="body2">{text}</Typography>)}
                  </Explain>
                </Box>}
                {unchanged && <Typography variant="body2" role="status">Sem alterações pendentes</Typography>}
                {!dirty && !unchanged && !!data.heatSavedAt && (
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
        <Stack direction="row" alignItems="center" flexWrap="wrap" gap={3} sx={{ mb: 3 }}>
          <Box component="strong" sx={{ fontSize: 13 }}>Revisões</Box>
          <Box sx={{ order: 1, ml: { sm: 'auto' } }}>
            <CollectionHistoryButton inspect={inspect} companyId={data.heatCompanyId} workspaceId={data.heatWorkspaceId}
              sheetId={data.heatSheetId} revisions={data.heatRevisions} users={usersByRevision}
              rows={destinations.isError ? undefined : destinations.data}
              versions={[...priorVersions, originRevision, ...(data.heatRevisionIds ?? []).slice(collectionRevision)]} />
          </Box>
        <Stack direction="row" alignItems="center" gap={5} role="list"
          aria-label="Revisões desta medição" sx={{ minWidth: 0, flexWrap: 'wrap', rowGap: 2 }}>
          {Array.from({ length: revisionCount }, (_, i) => i + 1).map(number => {
            const active = number === collectionRevision;
            const versionId = active ? originRevision : priorVersions[number - 1] ?? data.heatRevisionIds?.[number - 1];
            const url = !active && versionId ? revisionUrl(versionId) : undefined;
            const count = usersByRevision.get(versionId)?.length ?? 0;
            const label = count === 1 ? '1 vínculo em uso' : count + ' vínculos em uso';
            return (
              <Stack key={number} role="listitem" aria-current={active ? 'step' : undefined}
                ref={active ? activeRevisionRef : undefined} direction="row" alignItems="center" flexWrap="wrap" gap={2}
                sx={{ maxWidth: '100%', minWidth: 52, color: 'text.primary', fontSize: 13 }}>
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
                    {number}{active && number !== revisionCount && ' · Você está aqui'}{number === revisionCount && ' · Mais recente'}
                  </Box>
                )}
                {destinations.isError || !destinations.data ? (
                  <Box component="span">{destinations.isError ? 'Indisponível' : '…'}</Box>
                ) : (
                  <Tooltip arrow title={label + ' na revisão ' + number}>
                    {count ? (
                  <SActionButton type="button" appearance="brand-light" aria-haspopup="dialog"
                    aria-label={label + ' na revisão ' + number}
                    sx={{ minWidth: 0, minHeight: 24, height: 24, px: active ? 6 : 2, py: 0, lineHeight: 1.25, fontSize: 12 }}
                    onClick={() => setShownRevision({ number, id: versionId })}>
                    {label}
                  </SActionButton>
                    ) : <Box component="span" tabIndex={0} sx={{ fontSize: 12, color: 'text.secondary' }}>{label}</Box>}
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
            <Box sx={{maxHeight: '20vh', overflowY: 'auto', overflowX: 'hidden', overflowWrap: 'anywhere', my: 1,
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
      </Box>
      <Annex13Timeline
        compact
        matchSubstepMarkers
        renderStepStatus={(index, complete) => navigationStatus(index, undefined, complete)}
        label="Etapas da ficha de calor"
        steps={HEAT_WIZARD_STEPS}
        step={step}
        accessible={3}
        sections={sections}
        completion={heatStepCompletion(sections)}
        disabled={props.loading}
        onSelect={(index) => select(index)}
      />
      {(previous || impacts.length > 0) && (
        <Stack direction="row" alignItems="center" flexWrap="wrap" gap={3}
          sx={{ mt: 2, flexShrink: 0, maxHeight: '18dvh', overflowY: 'auto', overflowX: 'hidden' }}>
          {previous && <SActionButton type="button" appearance="command" startIcon={<ArrowBack />}
            disabled={props.loading} sx={{ maxWidth: '100%', whiteSpace: 'normal', textAlign: 'left' }}
            onClick={() => select(previous.step, previous.section, undefined, 'return')}>
            Voltar para {previous.label}
          </SActionButton>}
          {impacts.length > 0 && <Box component="details" sx={{ color: 'text.primary', fontSize: 13 }}>
            <Box component="summary" sx={{ cursor: 'pointer', fontWeight: 600, color: 'text.primary' }}>
              {adjustmentChanged ? 'Vestimenta ou capuz alterado · Conferir ajustes e resultados' : 'Conferir possíveis impactos das alterações'} ({impacts.length})
            </Box>
            {impacts.some(link => link.id === 'consent') && (
              <Typography variant="body2">Confira em 4.2 quais confirmações profissionais precisam ser revistas.</Typography>
            )}
            <Stack direction="row" flexWrap="wrap" gap={3}>
              {impacts.map(link => <SActionButton key={link.id} type="button" appearance="command"
                disabled={props.loading} onClick={() => follow(link.step, link.id)}>
                {link.label} →
              </SActionButton>)}
            </Stack>
          </Box>}
        </Stack>
      )}
      <Box
        ref={scroll}
        inert={props.loading}
        sx={{ '& [data-heat-arrival]': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '-2px', borderRadius: 1 },
          overflowY: 'auto', overflowX: 'hidden', overscrollBehaviorX: 'none', minWidth: 0, minHeight: 0, mt: 3, pr: 2, overflowWrap: 'anywhere' }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          gap={10}
          alignItems="flex-start"
          sx={connected ? (theme) => ({
            position: 'relative',
            [theme.breakpoints.up('md')]: {
              columnGap: `clamp(72px, 9vw, ${Math.min(156, 96 + parts.length * 6)}px)`,
              '& [data-heat-target] > h3': { display: 'none' },
              '& [data-heat-target] > h3 + *': { mt: '0 !important' },
              ...Object.fromEntries([0, ...parts.map((_, i) => i + 1)].map(i => {
                const origin = i ? `[data-heat-origin="${i}"]` : 'nav .MuiStepButton-root[aria-current]';
                return [`&:has(:is(${origin}, [data-heat-target="${i}"]):is(:hover, :focus-within)) path[data-route="${i}"]`,
                  { opacity: 1, strokeWidth: 1.6 }];
              })),
            },
          }) : undefined}
        >
          <Box sx={{ width: { xs: '100%', md: 240 }, flexShrink: 0 }}>
            <Annex13SubTimeline
              step={step}
              stepLabel={HEAT_WIZARD_STEPS[step].label}
              sections={sections[step]}
              summary={navigationStatus(step)}
              renderItemStatus={item => navigationStatus(step, item.id)}
              active={detail || section}
              renderDetails={(id) => (id === 'identification' || planning || readings || activities || equipment || environment || clothing || procedure || calculation || nr15 || nr9 || nho || comparing || reviewing || professional || bindingReview || finalReview || historyPanel) && section === id && (
                <Stack sx={{ ml: '30px', mt: 3 }}>
                  <ButtonBase
                    disabled={props.loading}
                    aria-expanded={expanded}
                    onClick={() => { setExpanded(!expanded); setDetail(''); }}
                    sx={{ alignSelf: 'flex-start', fontSize: 12, color: 'text.secondary', py: 2 }}
                  >
                    {expanded ? <ExpandMore fontSize="small" /> : <ChevronRight fontSize="small" />}
                    Subitens
                  </ButtonBase>
                  {expanded && parts.map((name, index) => (
                    <ButtonBase
                      key={name}
                      disabled={props.loading}
                      data-heat-origin={index + 1}
                      aria-current={detail === name ? 'step' : undefined}
                      onClick={() => {
                        setDetail(name);
                        scroll.current?.scrollTo({ top: 0 });
                      }}
                      sx={{
                        justifyContent: 'flex-start', textAlign: 'left', py: 3, pl: 4,
                        fontSize: 13, fontWeight: detail === name ? 700 : 400,
                        borderLeft: '2px solid', borderColor: detail === name ? 'primary.main' : 'divider',
                        '&:hover, &:focus-visible': { bgcolor: 'action.hover' },
                      }}
                    >
                      <span data-heat-link={index + 1}>{readings || activities || equipment || environment || clothing || procedure || calculation || nr15 || nr9 || nho || comparing || reviewing || professional || bindingReview || finalReview || historyPanel ? name : (planning ? '1.2' : '1.1') + '.' + (index + 1) + ' ' + name}</span>
                    </ButtonBase>
                  ))}
                </Stack>
              )}
              disabled={props.loading}
              onSelect={(id) => select(step, id)}
            />
          </Box>
          <Stack
            component="section"
            aria-label={detail || current.title}
            data-identification={section === 'identification' || undefined}
            spacing={6}
            sx={{ minWidth: 0, flex: 1, width: '100%', pb: 8, pt: 4, ...(step === 0 ? collectionStyles : step === 1 ? technicalStyles : step === 2 ? resultStyles : reviewStyles) }}
          >
            <Typography
              ref={heading}
              component="h2"
              tabIndex={-1}
              sx={{
                display: section === 'identification' || planning || readings || activities || equipment || environment || clothing || procedure || calculation || nr15 || nr9 || nho || comparing || reviewing || professional || bindingReview || finalReview || historyPanel ? 'none' : undefined,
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
            {section === 'identification' && !detail &&
              <Box data-heat-target="0">
              {data.heatNewFieldSheet || editingName ? (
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
                      color: (theme) => theme.palette.mode === 'dark' ? 'primary.main' : 'text.primary',
                      fontWeight: 700,
                      fontSize: 14,
                    },
                  }}
                />
              ) : (
                <Typography
                  title={data.heatIndependent && !readOnly ? 'Editar nome da ficha' : undefined}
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
                    color: (theme) => theme.palette.mode === 'dark' ? 'primary.main' : 'text.primary',
                    fontWeight: 700,
                    fontSize: 14,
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
              )}</Box>}
            {section === 'identification' && (
              <Stack data-heat-target="1" spacing={4} sx={{ display: showPart('Vínculos') ? 'flex' : 'none' }}>
                {!detail && <IdentificationHeading
                  title="Vínculos"
                  hint={
                    data.heatIndependent && !readOnly ? 'opcionais' : undefined
                  }
                />}
                {bindingField}
              </Stack>
            )}
            {current.help && !planning && !readings && !activities && !equipment && !environment && !clothing && !procedure && !calculation && !nr15 && !nr9 && !nho && !comparing && !reviewing && !professional &&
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
                  appearance="command"
                  startIcon={summaryView ? <ChevronRight /> : <ExpandMore />}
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
            {step === 0 && (
              <HeatCollectionGuide key={section + detail} section={section} detail={detail}
                route={activeRoute} assessment={data.heatAssessment} independent={!!data.heatIndependent} />
            )}
          </Stack>
          {connected && <HeatIdentificationLines key={activeRoute} activeRoute={activeRoute} />}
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
      {finalReview && !readOnly && !unchanged && !applicationError && (
        <Alert severity="info" sx={{ color: 'text.primary' }}>
          {applyOnly ? <strong>Será aplicada a Rev. {collectionRevision} desta medição. O histórico de aplicações será atualizado sem criar outra revisão.{data.heatDraft && ' O rascunho será mantido.'}</strong> : createsOfficial ? <strong>“Salvar avaliação revisada” criará a revisão oficial {nextOfficial} desta medição.</strong>
            : <strong>Sem alterações na medição, a revisão oficial {collectionRevision} será mantida.</strong>}
          {canDraft && ' Para continuar depois, use “Salvar rascunho” ou “Salvar e fechar”. O rascunho não cria revisão nem aplica resultados.'}
          {reviewPending && ' Ao fechar, as marcações ainda não formalizadas serão perdidas.'}
        </Alert>
      )}
      {repeat && (
        <Typography variant="body2" color="text.primary">
          {newCollectionHint({
            date: measuredOn,
            readingsPending: checks.some(item => item.id === 'readings' && item.problems.length > 0),
            applied: !destinations.isError && !!destinations.data && usersByRevision.size > 0,
          })}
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
      {collectorMissing && (professional || finalReview) && (
        <Alert severity="warning">
          {collectorMessage}{' '}
          <SActionButton type="button" appearance="glass" onClick={() => locate('heatCollectors')}>
            Ir para 1.1.3
          </SActionButton>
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
          “Salvar avaliação revisada” em 4.4. As marcações ficam nesta sessão até a confirmação.
        </Typography>
      )}
      {emptySheet && (
        <Typography role="status" variant="body2" color="text.primary">
          Preencha pelo menos uma informação para salvar o rascunho.
        </Typography>
      )}
      {applicationError && (finalReview || directReview) && (
        <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap" role="status">
          <Typography variant="body2" color="text.primary">
            {applicationError} · {applicationIssues[0].message}
          </Typography>
          <SActionButton type="button" appearance="command" onClick={() => reviewApplication(applicationIssues[0].id)}>
            <ArrowForward fontSize="small" /> Conferir em 4.3.3
          </SActionButton>
        </Stack>
      )}
      {sendHere && !applicationError && (
        <Typography variant="body2" role="status">
          {applicationSelection(data.heatAdoptions.length)} · {'Envio direto da Rev. ' + collectionRevision + ' · ' + heatDate(measuredOn) + '. A revisão profissional já foi confirmada.'}
        </Typography>
      )}
      {!sendHere && !applicationError && pendingDecisions && section !== 'summary' && (
        <Typography variant="caption">
          {requiresFinalReview || reviewPending
            ? 'Confira as alterações propostas no item 4.4 antes de salvar a avaliação revisada.'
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
          {applicationError ? 'Confira as datas da coleta e de vigência em 4.3.3.' :
            'Corrija a data incompleta ou inválida em Coleta → Identificação, ou deixe-a em branco para salvar a ficha.'}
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
                  navigate(target.step, target.section, shortcut.current, queuedTravel.current);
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
    </ThemeProvider>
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
