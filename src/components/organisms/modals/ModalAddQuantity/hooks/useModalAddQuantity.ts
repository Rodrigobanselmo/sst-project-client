import { heatDraftBaselineAction, canRestoreHeatChecks, canSaveHeatDraft, heatEditKey } from '../components/HeatForm/heat-edit-state';
import { heatEngineChanged } from 'core/utils/heat-engine-change';
import { heatChangeError, type HeatChange } from 'core/utils/heat-validity';
import { manualHeatTimes } from 'core/utils/heat-manual-times';
import type { JobEdit, Adoption, Withdrawal } from '@v2/pages/companies/ho-monitoring/ho-heat-records';
import { api } from 'core/services/apiClient';
import { queryClient } from 'core/services/queryClient';
import { officialHeatApplication, type IndependentHeatSheet } from '@v2/pages/companies/ho-monitoring/ho-heat-records';
import { heatAssessmentForSave, heatSaveBehavior, heatDraftSession } from '../components/HeatForm/heat-wizard-flow';
import { HEAT_ENGINE_VERSION, HeatAssessment, emptyHeatAssessment, calculateHeat, heatNumber, heatSequenceError } from 'core/utils/heat-assessment';
import { hasHeatMeasurement, heatMeasurement, heatMeasurementChanges, heatMeasurementFingerprint } from 'core/utils/heat-measurement-history';
import { emptyAnnex5Assessment, Annex5RadiologicalAssessment } from 'core/utils/annex5-radiological-assessment';
import { VibrationMeasurementTimeline, hasVibrationMeasurement, vibrationMeasurementFingerprint } from 'core/utils/vibration-measurement-history';
import { RadiationMeasurementTimeline, hasRadiationMeasurement, radiationMeasurementFingerprint, radiationMeasurementChanges } from 'core/utils/radiation-measurement-history';
import {expandChemicalSample,sampleAffectsNr15Journey} from 'core/utils/chemical-sample';
import {Annex11Journey,validAnnex11Journey} from 'core/utils/annex11-journey';
import {
  currentChemicalRecords,
  measurementFingerprint,
  MeasurementChange,
  MeasurementTimeline,
} from 'core/utils/chemical-measurement-history';
import { useQueryRisk } from 'core/services/hooks/queries/useQueryRisk/useQueryRisk';
import {
  chemicalCriteria,
  chemicalLegacyProjection,
  ChemicalResult,
  sameCriterion,
  resultNumber,
} from 'core/utils/chemical-measurement';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';

import { QuantityTypeEnum } from 'core/constants/maps/quantity-risks';
import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { useMutationCEP } from 'core/services/hooks/mutations/general/useMutationCep';
import { useMutUpdateCompany } from 'core/services/hooks/mutations/manager/company/useMutUpdateCompany';

import { heatSchema } from './../../../../../core/utils/schemas/heat.schema';
import { isSstMutationCancelled } from '@v2/features/sst-operational/mutation-decision';
import { submitQuantityCallback } from './quantity-submission';

export const initialQuantityState = {
  heatSavedAt: '',
  heatSavedReview: false,
  heatIndependent: false,
  heatSelection: undefined as undefined | (() => import('react').ReactNode),
  heatOpenRevision: undefined as undefined | ((id: number) => void),
  heatOlderNotice: '', heatRevisionIds: [] as number[],
  heatOtherDays: [] as string[],
  fieldOrigin: undefined as { revision?: number; id?: string; workspaceId?: string } | undefined,
  heatTechnicalAction: 'KEEP' as 'KEEP' | 'CONFIRM' | 'CLEAR',
  heatProfessionalNotes: '',
  heatCollectors: [] as {id:number;name:string}[],
  professionalReview: undefined as {notes:string; audit?:{actorId:number; reviewedAt:string}|null; notesAudit?:{actorId:number; reviewedAt:string}|null} | undefined,
  heatNewFieldSheet: false,
  heatDraft: false,
  heatOfficialName: '',
  heatOfficialBindings: [] as string[],
  heatDiscardDraft: undefined as undefined | ((newMeasurement: boolean) => Promise<void>),
  heatCollective: false,
  heatSharedReason: '',
  heatTimeReasons: {} as Record<string,string>,
  heatTimeConfirmations: [] as { userId?: number; confirmedAt: string; index: number | null; rows: { id: string; from: number | null; count: number }[] }[],
  heatActors: {} as Record<number,string>,
  heatRevisions: [] as IndependentHeatSheet['revisions'],
  heatBindingIds: [] as string[], heatAdoptions: [] as Adoption[], heatWithdrawals: [] as Withdrawal[], heatJobEdits: [] as JobEdit[], heatSheetId: '',
  heatCompanyId: '',
  heatWorkspaceId: '',
  heatBindingLabel: undefined as string | undefined,
  heatOpenHistory: false,
  heatFieldOperation: undefined as 'NEW_MEASUREMENT' | 'CORRECTION' | 'VIEW' | undefined,
  heatFieldSourceName: undefined as string | undefined,
  heatEngineChanged: false,
  heatOriginalMeasurement: undefined as any,
  heatScenarioContext: undefined as string | undefined,
  heatScenarioContextCurrent: undefined as string | undefined,
  heatResult: undefined as ReturnType<typeof calculateHeat> | undefined,
  heatAssessment: undefined as HeatAssessment | undefined,
  heatMeasurementTimeline: undefined as any,
  homogeneousGroupId: '',
  vibrationMeasurementTimeline: undefined as VibrationMeasurementTimeline | undefined,
  radiologicalAssessment: undefined as Annex5RadiologicalAssessment | undefined,
  radiationMeasurementTimeline: undefined as RadiationMeasurementTimeline | undefined,
  annex11Journey: undefined as Annex11Journey|undefined,
  chemicalMeasurementTimeline: undefined as MeasurementTimeline | undefined,
  chemicalMeasurementVersion: undefined as number | undefined,
  chemicalResults: {} as Record<string, ChemicalResult>,
  legacyChemicalMeasurement: undefined as Record<string, unknown> | undefined,
  id: '',
  risk: {
    stel: '',
    twa: '',
    nr15lt: '',
    vmp: '',
  } as IRiskFactors,

  shortDuration: false,
  longDuration: false,

  stelValue: '',
  twaValue: '',
  vmpValue: '',
  nr15ltValue: '',

  ltcatq3: '',
  ltcatq5: '',
  nr15q5: '',
  impactPeak: '',
  impactCircuit: '' as '' | 'FAST_C' | 'LINEAR',
  impactMethod: '' as '' | 'NR15' | 'NHO01',
  impactCount: '',

  aren: '',
  vdvr: '',

  doseFB: '',
  doseEye: '',
  doseSkin: '',
  doseHand: '',
  doseFBPublic: '',
  doseEyePublic: '',
  doseSkinPublic: '',

  ibtug: '',
  mw: '',
  isAcclimatized: false,
  clothesType: '' as number | '',

  type: '',
  measuredOn: '',
  selectedMeasurement: '',
  selectionReason: '',

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onCreate: (value: any, metadata?: { saveMode: 'DRAFT' | 'REVIEW'; name: string; riskDataIds: string[]; pendingAdoptions?:Adoption[];adoptions:Adoption[];withdrawals:Withdrawal[];jobEdits:JobEdit[] }): unknown => undefined,
};

interface ISubmit {
  radiologicalAssessment?: Annex5RadiologicalAssessment;
  chemicalDraft?: Record<string, { value?: string; evidence?: string }>;
  measuredOn?: string;
  selectedMeasurement?: string;
  selectionReason?: string;
  stel?: string;
  vmp?: string;
  twa?: string;
  nr15lt?: string;
  stelValue?: string;
  twaValue?: string;
  vmpValue?: string;
  nr15ltValue?: string;
  unit?: string;

  ltcatq3?: string;
  ltcatq5?: string;
  nr15q5?: string;
  impactPeak?: string;
  impactCircuit?: 'FAST_C' | 'LINEAR' | '';
  impactMethod?: 'NR15' | 'NHO01' | '';
  impactCount?: string;

  aren?: string;
  vdvr?: string;

  doseFB?: string;
  doseEye?: string;
  doseSkin?: string;
  doseHand?: string;
  doseFBPublic?: string;
  doseEyePublic?: string;
  doseSkinPublic?: string;

  ibtug?: string;
  mw?: string;
  clothesType?: number;

  type: QuantityTypeEnum;
}

const modalName = ModalEnum.QUANTITY_ADD;

export const useModalAddQuantity = () => {
  const { registerModal, getModalData } = useRegisterModal();
  const { onCloseModal } = useModal();
  const initialDataRef = useRef(initialQuantityState);
  const manualHeatDecision = useRef(false);
  const manualTechnicalWithdrawal = useRef(false);
  const markHeatDecision = (withdrawTechnical?: boolean) => {
    manualHeatDecision.current = true;
    if (withdrawTechnical !== undefined) manualTechnicalWithdrawal.current = withdrawTechnical;
  };
  const canRestoreHeat = (date: string, note: string) =>
    canRestoreHeatChecks(initialDataRef.current, data, date, note, manualHeatDecision.current);
  const heatOriginalMeasurementRef = useRef(initialQuantityState);
  const heatSaveRef = useRef<'stay' | 'close' | 'review' | 'apply' | null>(null);
  const journeyRef = useRef<Annex11Journey|undefined>(undefined);
  const initializedPayload = useRef<unknown>(undefined);

  const updateMutation = useMutUpdateCompany();
  const cepMutation = useMutationCEP();

  const { preventUnwantedChanges } = usePreventAction();

  const [measurementError, setMeasurementError] = useState('');
  const [vibrationIntent, setVibrationIntent] = useState<'' | 'CORRECTION' | 'NEW_MEASUREMENT'>('');
  const [heatPeriodChange,setHeatPeriodChange] = useState<HeatChange>({});
  const [heatIntent, setHeatIntent] = useState<'' | 'CORRECTION' | 'NEW_MEASUREMENT'>('');
  const [radiationIntent, setRadiationIntent] = useState<'' | 'CORRECTION' | 'NEW_MEASUREMENT'>('');
  const [measurementChanges, setMeasurementChanges] = useState<
    Record<string, MeasurementChange>
  >({});
  const [data, setData] = useState({
    ...initialQuantityState,
  });

  const needsCatalog =
    data.type === QuantityTypeEnum.QUI && data.risk?.json === undefined;
  const catalogQuery = useQueryRisk(
    { id: needsCatalog ? data.risk.id : '', companyId: '' },
    { staleTime: 0, refetchOnMount: 'always' },
  );
  const catalogLoading =
    needsCatalog && (catalogQuery.isFetching || !catalogQuery.data);
  useEffect(() => {
    if (
      !needsCatalog ||
      !catalogQuery.data ||
      catalogQuery.data.id !== data.risk.id
    )
      return;
    setData((old) => ({ ...old, risk: catalogQuery.data! }));
    initialDataRef.current = {
      ...initialDataRef.current,
      risk: catalogQuery.data,
    };
  }, [needsCatalog, catalogQuery.data, data.risk.id]);

  const {
    handleSubmit,
    control,
    reset,
    getValues,
    setValue,
    formState: { isSubmitting },
  } = useForm<any>({
    resolver: yupResolver(heatSchema),
  });

  useEffect(() => {
    const initialData =
      getModalData<Partial<typeof initialQuantityState>>(modalName);

    // eslint-disable-next-line prettier/prettier
    if (
      initialData &&
      Object.keys(initialData)?.length &&
      !(initialData as any).passBack && initializedPayload.current !== initialData
    ) {
      initializedPayload.current = initialData;
      journeyRef.current = undefined;
      setVibrationIntent('');
      setRadiationIntent('');
      setHeatPeriodChange({});
      const linked = initialData.type === QuantityTypeEnum.HEAT && !initialData.heatIndependent && !!initialData.fieldOrigin?.id;
      const operation = linked ? 'VIEW' : initialData.heatFieldOperation;
      setHeatIntent(operation === 'VIEW' ? '' : operation || '');
      setValue('chemicalSample', {groupId:'',value:'',evidence:''});
      setData((oldData) => {
        const newData = {
          ...(initialData.type === QuantityTypeEnum.HEAT ? initialQuantityState : oldData),
          ...initialData,
          heatFieldOperation: operation,
        };
        if(newData.heatIndependent) newData.heatProfessionalNotes = newData.professionalReview?.notes ?? "";
        if(newData.type===QuantityTypeEnum.HEAT)heatOriginalMeasurementRef.current={...(newData.heatOriginalMeasurement || newData)};
        if (newData.heatIndependent && operation === 'CORRECTION' && newData.heatAssessment &&
            heatEngineChanged(heatOriginalMeasurementRef.current)) {
          newData.heatEngineChanged = true;
          newData.heatAssessment = { ...newData.heatAssessment, reviewed: false };
          if (newData.professionalReview) newData.professionalReview = { ...newData.professionalReview, audit: null };
          if (!newData.heatDraft) newData.heatAdoptions = [];
        }
        if(newData.type===QuantityTypeEnum.HEAT && newData.heatFieldOperation !== 'VIEW' && newData.heatAssessment && newData.heatScenarioContextCurrent && newData.heatScenarioContextCurrent!==newData.heatScenarioContext)newData.heatAssessment={...newData.heatAssessment,reviewed:false};
        if (newData.type === QuantityTypeEnum.HEAT && newData.heatAssessment?.reviewed &&
            newData.heatFieldOperation !== 'VIEW' && (calculateHeat(newData.heatAssessment).nr15.reviewPending || newData.heatAssessment.clothing === 'SHORT'))
          newData.heatAssessment = { ...newData.heatAssessment, reviewed: false };
        if (newData.type === QuantityTypeEnum.HEAT && !newData.ibtug && !newData.heatAssessment) newData.heatAssessment=emptyHeatAssessment(true, 'DIRECT');
        if (newData.type === QuantityTypeEnum.HEAT && newData.heatAssessment) setValue('clothesType',0);
        if (newData.type === QuantityTypeEnum.RADIATION) setValue('radiologicalAssessment', newData.radiologicalAssessment || emptyAnnex5Assessment());
        for (const key of [
          'measuredOn',
          'selectedMeasurement',
          'selectionReason',
        ])
          setValue(key, (newData as any)[key] || '');
        (newData as any).chemicalDraft = {};
        for (const option of chemicalCriteria(newData.risk)) {
          (newData as any).chemicalDraft[option.id] = {
            value: '',
            evidence: '',
          };
          setValue(`chemicalDraft.${option.id}.value`, '');
          setValue(`chemicalDraft.${option.id}.evidence`, '');
        }
        newData.longDuration = !!newData.twaValue || !!newData.nr15ltValue;
        newData.shortDuration = !!newData.stelValue || !!newData.vmpValue;

        if (typeof newData.clothesType === 'number')
          setValue('clothesType', newData.clothesType);
        manualHeatDecision.current = false;
        manualTechnicalWithdrawal.current = false;
        initialDataRef.current = newData;

        return newData;
      });
    }
  }, [getModalData, setValue]);

  const onClose = (data?: any) => {
    onCloseModal(modalName, data);
    setMeasurementError('');
    setVibrationIntent('');
    setRadiationIntent('');
    setMeasurementChanges({});
    initializedPayload.current = undefined;
    journeyRef.current = undefined;
    setData(initialQuantityState);
    reset();
  };

  const heatChanged = (date:string,note:string,decisions=true) =>
    heatEditKey(data,date,note,decisions)!==heatEditKey(initialDataRef.current,undefined,undefined,decisions);
  const resetHeatEdits = () => {
    if (heatSaveRef.current) return;
    manualHeatDecision.current = false;
    manualTechnicalWithdrawal.current = false;
    const initial=initialDataRef.current;
    setValue('measuredOn',initial.measuredOn||'');
    setValue('selectionReason',initial.selectionReason||'');
    setData(initial);
    setMeasurementError('');
  };
  const onCloseUnsaved = () => leaveQuantity(onClose);
  const openHeatRevision = (id: number) => leaveQuantity(() => data.heatOpenRevision?.(id));
  const leaveQuantity = (leave: () => void) => {
    if (heatSaveRef.current) return;
    if (data.heatFieldOperation === 'VIEW') { leave(); return; }
    const values = getValues();
    if (data.heatFieldOperation) {
      if (data.heatIndependent && !heatChanged(values.measuredOn||'',values.selectionReason||'')) {leave();return;}
      const candidate = data.heatAssessment
        ? { ...data, measuredOn: values.measuredOn || '', selectionReason: values.selectionReason || '' }
        : { ...data, ...values };
      const comparable = (value: typeof data) => ({...heatMeasurement(value), confirmations:value.heatTimeConfirmations, ...(data.heatIndependent ? {collectorIds:value.heatCollectors.map(p=>p.id),notes:value.heatProfessionalNotes,technicalAction:value.heatTechnicalAction,name: value.heatFieldSourceName, binding: value.heatBindingIds, adoptions:value.heatAdoptions,withdrawals:value.heatWithdrawals,jobEdits:value.heatJobEdits} : {})});
      if (!preventUnwantedChanges(comparable(candidate), comparable(initialDataRef.current), leave)) leave();
      return;
    }
    if (
      preventUnwantedChanges(
        { ...data, ...values, measurementChanges, radiationIntent },
        { ...initialDataRef.current, ...(data.type === QuantityTypeEnum.RADIATION ? {radiologicalAssessment: initialDataRef.current.radiologicalAssessment || emptyAnnex5Assessment()} : {}), measurementChanges: {}, radiationIntent: '' },
        onClose,
      )
    )
      return;
    onClose();
  };

  const onSubmit = async (dataFrom: ISubmit) => {
    if (data.heatFieldOperation === 'VIEW') return;
    if (data.heatIndependent && data.heatFieldOperation &&
      heatSaveRef.current!=='review' && heatSaveRef.current!=='apply' &&
      !canSaveHeatDraft(data, heatChanged(dataFrom.measuredOn||'',dataFrom.selectionReason||'',false))) return;
    if (heatSaveRef.current === 'apply') {
      const body = officialHeatApplication(data, dataFrom.measuredOn || '', dataFrom.selectionReason || '');
      if (!body) {
        setMeasurementError('A medição mudou. Confira a revisão oficial antes de aplicar.');
        return;
      }
      if (body.adoptions.some(item => item.intent && heatChangeError(item))) {
        setMeasurementError('Confira a vigência e a justificativa de cada vínculo no item 4.3.');
        return;
      }
      const { heatCompanyId: company, heatWorkspaceId: workspace, heatSheetId: id } = data;
      setMeasurementError('');
      try {
        return await submitQuantityCallback({
          save: async () => {
            await api.post(`v2/companies/${company}/workspaces/${workspace}/ho-field-assessments/${id}/link`, body);
            await Promise.all(['ho-independent-heat','ho-heat-assessments'].map(key =>
              queryClient.invalidateQueries([key, company, workspace])));
          },
          close: () => onClose(),
          isCancelled: isSstMutationCancelled,
        });
      } catch (error: any) {
        setMeasurementError(error?.response?.data?.message || 'Não foi possível aplicar a revisão. Confira os vínculos.');
        return;
      }
    }
    const { stay, review, afterSuccess } = heatSaveBehavior(heatSaveRef.current, !!data.heatIndependent);
    const ordinary = !review;
    if (review && data.heatAdoptions.some(item => item.intent && heatChangeError(item))) {
      setMeasurementError('Confira a vigência e a justificativa de cada vínculo no item 4.3.'); return;
    }
    if (ordinary && (data.heatWithdrawals.length || data.heatJobEdits.length)) {
      setMeasurementError('Confirme as decisões de aplicação em Revisão ou desfaça as seleções antes de salvar.');
      return;
    }
    setMeasurementError('');
    if (data.heatIndependent && !data.heatFieldSourceName?.trim()) {
      setMeasurementError('Informe o nome da ficha em Coleta → Identificação.');
      return;
    }
    let submit = {} as any;

    if (data.type == QuantityTypeEnum.QUI) {
      const registered = currentChemicalRecords(data.risk, data);
      const sampleForm = (dataFrom as any).chemicalSample;
      const unified = String(data.risk?.appendix) === '11';
      const journey = journeyRef.current;
      let sampleApplication:any;
      let drafts = dataFrom.chemicalDraft || {};
      if(unified) {
        drafts = {};
        if(sampleForm?.value?.trim()) {
          sampleApplication={version:1,groupId:sampleForm.groupId,value:sampleForm.value,evidence:sampleForm.evidence||''};
          try { drafts = expandChemicalSample(data.risk,sampleApplication); }
          catch(e:any){setMeasurementError(e.message);return;}
        }
      }
      const chemicalResults: Record<string, ChemicalResult> =
        Object.fromEntries(
          Object.entries(registered).map(([id, row]) => [id, row.result]),
        );
      let entered = false;
      for (const criterion of chemicalCriteria(data.risk)) {
        const draft = drafts[criterion.id];
        if (
          draft?.value?.trim() &&
          (resultNumber(draft.value) === null || !criterion.unit)
        ) {
          setMeasurementError(
            'Confira os resultados: use número positivo ou zero (ou < limite analítico), vírgula ou ponto decimal e unidade cadastrada.',
          );
          return;
        }
        if (draft?.value?.trim()) {
          entered = true;
          if (registered[criterion.id] && !measurementChanges[criterion.id]) {
            setMeasurementError(
              'Escolha se deseja corrigir o dado atual ou adicionar uma nova medição.',
            );
            return;
          }
          chemicalResults[criterion.id] = {
            criterion,
            value: draft.value.trim().replace(',', '.'),
            evidence: draft.evidence?.trim() || '',
          };
        } else if (measurementChanges[criterion.id]) {
          setMeasurementError(
            'Informe o novo resultado para a referência selecionada.',
          );
          return;
        }
      }
      const annex11=String(data.risk?.appendix)==='11' && chemicalCriteria(data.risk).some(c=>c.field==='nr15lt'&&c.type==='JOURNEY');
      const adoptingJourney=annex11 && (!sampleApplication || sampleAffectsNr15Journey(data.risk,drafts));
      if(adoptingJourney && !validAnnex11Journey(journey)){setMeasurementError('Cadastre uma jornada completa ou confirme o aceite para prosseguir sem correção.');return;}
      const journeyChanged=adoptingJourney && (!initialDataRef.current.annex11Journey || initialDataRef.current.annex11Journey.contextFingerprint!==journey?.contextFingerprint || initialDataRef.current.annex11Journey.mode!==journey?.mode);
      if (!entered && !journeyChanged) {
        setMeasurementError(
          'Informe o resultado que deseja registrar. Os dados atuais continuam vigentes enquanto a alteração não for salva.',
        );
        return;
      }
      const legacyKeys = [
        'nr15ltValue',
        'twaValue',
        'stelValue',
        'vmpValue',
        'nr15lt',
        'twa',
        'stel',
        'vmp',
        'unit',
        'selectedMeasurement',
        'selectionReason',
        'measuredOn',
      ];
      const legacy =
        data.legacyChemicalMeasurement ||
        Object.fromEntries(
          legacyKeys
            .filter((k) => (data as any)[k] !== undefined)
            .map((k) => [k, (data as any)[k]]),
        );
      submit = {
        type: QuantityTypeEnum.QUI,
        chemicalMeasurementVersion: 1,
        chemicalResults,
        ...(annex11?{annex11Journey:journey}:{}),
        ...(unified?{chemicalSampleApplication:sampleApplication||null}:{}),
        chemicalResultChanges: measurementChanges,
        legacyChemicalMeasurement: legacy,
        unit: data.risk.unit || undefined,
        ...chemicalLegacyProjection(data.risk, { chemicalResults,annex11Journey:journey }),
      };
    }

    if (data.type == QuantityTypeEnum.NOISE) {
      submit = {
        ltcatq5: (dataFrom.ltcatq5 || '').replaceAll('.', '').replace(',', '.'),
        ltcatq3: (dataFrom.ltcatq3 || '').replaceAll('.', '').replace(',', '.'),
        nr15q5: (dataFrom.nr15q5 || '').replaceAll('.', '').replace(',', '.'),
        type: QuantityTypeEnum.NOISE,
      };

      const isImpactAppendix = String(data.risk?.appendix || '') === '2';
      if (isImpactAppendix) {
        const methodFromForm = dataFrom.impactMethod || data.impactMethod;
        const method =
          methodFromForm === 'NHO01' || methodFromForm === 'NR15'
            ? methodFromForm
            : 'NR15';

        submit.impactMethod = method;
        submit.impactPeak = (dataFrom.impactPeak || '')
          .replaceAll('.', '')
          .replace(',', '.');

        if (method === 'NHO01') {
          submit.impactCount = (dataFrom.impactCount || data.impactCount || '')
            .replaceAll('.', '')
            .replace(',', '.');
          // Circuito é LINEAR por definição na NHO 01; persistir ajuda auditoria,
          // mas a autoridade da metodologia é impactMethod (motor ignora circuit).
          submit.impactCircuit = 'LINEAR';
        } else {
          const circuit = dataFrom.impactCircuit || data.impactCircuit;
          if (circuit === 'FAST_C' || circuit === 'LINEAR') {
            submit.impactCircuit = circuit;
          }
          // NR15 não deve carregar impactCount residual
        }
      }
    }

    if (data.type == QuantityTypeEnum.HEAT) {
      submit = {
        ibtug: (dataFrom.ibtug || '').replaceAll('.', '').replace(',', '.'),
        mw: (dataFrom.mw || '').replaceAll('.', '').replace(',', '.'),
        isAcclimatized: data.isAcclimatized,
        clothesType: dataFrom.clothesType,
        type: QuantityTypeEnum.HEAT,
      };
    }

    if (data.type == QuantityTypeEnum.VFB)
      submit = {
        aren: (dataFrom.aren || '').replaceAll('.', '').replace(',', '.'),
        vdvr: (dataFrom.vdvr || '').replaceAll('.', '').replace(',', '.'),
        type: QuantityTypeEnum.VFB,
      };

    if (data.type == QuantityTypeEnum.VL)
      submit = {
        aren: (dataFrom.aren || '').replaceAll('.', '').replace(',', '.'),
        type: QuantityTypeEnum.VL,
      };

    if (data.type == QuantityTypeEnum.RADIATION)
      submit = {
        doseFB: (dataFrom.doseFB || '').replaceAll('.', '').replace(',', '.'),
        // eslint-disable-next-line prettier/prettier
        doseFBPublic: (dataFrom.doseFBPublic || '')
          .replaceAll('.', '')
          .replace(',', '.'),
        // eslint-disable-next-line prettier/prettier
        doseEye: (dataFrom.doseEye || '').replaceAll('.', '').replace(',', '.'),
        // eslint-disable-next-line prettier/prettier
        doseEyePublic: (dataFrom.doseEyePublic || '')
          .replaceAll('.', '')
          .replace(',', '.'),
        // eslint-disable-next-line prettier/prettier
        doseSkin: (dataFrom.doseSkin || '')
          .replaceAll('.', '')
          .replace(',', '.'),
        // eslint-disable-next-line prettier/prettier
        doseSkinPublic: (dataFrom.doseSkinPublic || '')
          .replaceAll('.', '')
          .replace(',', '.'),
        // eslint-disable-next-line prettier/prettier
        doseHand: (dataFrom.doseHand || '')
          .replaceAll('.', '')
          .replace(',', '.'),
        type: QuantityTypeEnum.RADIATION,
      };

    submit.measuredOn = dataFrom.measuredOn || '';
    if (data.heatIndependent && !data.heatNewFieldSheet && heatIntent === 'NEW_MEASUREMENT' &&
        !submit.measuredOn) {
      setMeasurementError('Informe a data da coleta em 1.1.');
      return;
    }
    submit.selectedMeasurement =
      data.type === QuantityTypeEnum.QUI
        ? ''
        : dataFrom.selectedMeasurement || '';
    submit.selectionReason = dataFrom.selectionReason || '';
    if (data.type === QuantityTypeEnum.HEAT) {
      submit.heatScenarioContext=data.heatScenarioContext;
      if (data.heatAssessment) {
        const { measurementUncertainty, uncertaintySource } = data.heatAssessment;
        if ((measurementUncertainty?.trim() || uncertaintySource?.trim()) &&
            ((heatNumber(measurementUncertainty) ?? 0) <= 0 || !uncertaintySource?.trim())) {
          setMeasurementError('Em Equipamentos, informe a incerteza positiva do IBUTG e sua fonte ou deixe ambos em branco.');
          return;
        }
        const orderError = heatSequenceError(data.heatAssessment);
        if (orderError) { setMeasurementError('1.3 Estabilização e medições — ' + orderError); return; }
        const result=calculateHeat(data.heatAssessment);
        submit.heatAssessment=data.heatAssessment;
        if (reasonError) { setMeasurementError('1.3 Estabilização e medições — ' + reasonError); return; }
        if (manualTimes.length) submit.heatTimeReasons = collective
          ? { mode: 'COLLECTIVE', ids: manualTimes.map(item => item.id), reason: data.heatSharedReason.trim() }
          : manualTimes.map(({id}) => ({id, reason:data.heatTimeReasons[id].trim()}));
        if (data.heatTimeConfirmations.length) submit.heatTimeConfirmations = data.heatTimeConfirmations;
        submit.heatScenarioContext=data.heatScenarioContextCurrent||data.heatScenarioContext;
        submit.selectedMeasurement='';
        submit.ibtug=result.raw===null?'':String(result.raw);
        submit.mw=result.metabolism===null?'':String(result.metabolism);
        submit.clothesType=result.adjustment??'';
        submit.isAcclimatized=data.heatAssessment.acclimatization==='YES';
        if(data.heatIndependent) {

          submit.collectorIds=data.heatCollectors.map(p=>p.id);
          submit.professionalReview={action:data.heatTechnicalAction,notes:data.heatProfessionalNotes};
        }
        if (ordinary && (!data.heatIndependent || data.heatAssessment.reviewed)) submit.heatAssessment = heatAssessmentForSave(
          data.heatAssessment, heatIntent === 'NEW_MEASUREMENT' ? undefined : heatOriginalMeasurementRef.current, submit,
        );
      }
      if (ordinary && data.heatEngineChanged && submit.heatAssessment) submit.heatAssessment = {...submit.heatAssessment, reviewed:false};
      if(hasHeatMeasurement(heatOriginalMeasurementRef.current) && (data.heatEngineChanged || heatIntent === 'NEW_MEASUREMENT' || heatMeasurementChanges(heatOriginalMeasurementRef.current,submit).length)) {
        if(!heatIntent){setMeasurementError('Escolha corrigir a medição atual ou adicionar uma nova medição.');return;}
        if (!data.heatIndependent) {
          const error = heatChangeError({...heatPeriodChange,intent:heatIntent},heatOriginalMeasurementRef.current?.heatMeasurementTimeline?.effectiveFrom);
          if(error){setMeasurementError(error);return;}
        }
        submit.heatMeasurementChange={...heatPeriodChange,...(data.heatEngineChanged && review && {reviewedEngine:HEAT_ENGINE_VERSION}),intent:heatIntent,expectedCurrent:heatMeasurementFingerprint(heatOriginalMeasurementRef.current)};
      }
    }
    if (data.type === QuantityTypeEnum.RADIATION) {
      submit.radiologicalAssessment = dataFrom.radiologicalAssessment;
      // Preserve the legacy exclusive selection only as history; it no longer determines the conclusion.
      submit.selectedMeasurement = data.selectedMeasurement || '';
      if (!hasRadiationMeasurement(submit)) { setMeasurementError('Informe ao menos um resultado de dose.'); return; }
      if (hasRadiationMeasurement(data) && radiationMeasurementChanges(data, submit).length > 0) {
        if (!radiationIntent) { setMeasurementError('Escolha corrigir o registro atual ou adicionar nova medição mantendo o histórico.'); return; }
        submit.radiationMeasurementChange = { intent: radiationIntent, expectedCurrent: radiationMeasurementFingerprint(data) };
      }
    }
    if ([QuantityTypeEnum.VL, QuantityTypeEnum.VFB].includes(data.type as QuantityTypeEnum)) {
      if (!hasVibrationMeasurement(submit)) { setMeasurementError('Informe ao menos um resultado de vibração.'); return; }
      if (hasVibrationMeasurement(data)) {
        if (!vibrationIntent) { setMeasurementError('Escolha substituir o registro atual ou adicionar nova medição mantendo o histórico.'); return; }
        submit.vibrationMeasurementChange = { intent: vibrationIntent, expectedCurrent: vibrationMeasurementFingerprint(data) };
      }
    }
    try {
      return await submitQuantityCallback({
        save: async () => {
          const saved = await data.onCreate?.(submit, data.heatIndependent ? {
            saveMode: review ? 'REVIEW' : 'DRAFT',
            name: data.heatFieldSourceName!.trim(), riskDataIds: data.heatBindingIds,
            withdrawals: data.heatWithdrawals, jobEdits: data.heatJobEdits,
            pendingAdoptions: ordinary ? data.heatAdoptions : [],
            adoptions: ordinary ? [] : data.heatAdoptions,
          } : undefined) as {quantity: any; sheet?: IndependentHeatSheet} | undefined;
          if (!stay) return;
          const quantity = saved?.quantity;
          if (!quantity || (!data.heatIndependent && heatMeasurementChanges(submit, quantity).length))
            throw Error('A gravação foi enviada, mas não foi possível conferir a versão salva. Reabra a ficha antes de continuar.');
          heatOriginalMeasurementRef.current = quantity;
          setHeatPeriodChange({});
          const drafting = ordinary && data.heatIndependent && !!quantity.draftOnly;
          const repeating = drafting && !data.heatNewFieldSheet && heatIntent === 'NEW_MEASUREMENT';
          setHeatIntent(repeating ? 'NEW_MEASUREMENT' : data.heatIndependent ? 'CORRECTION' : '');
          const patch = {
            heatDraft: drafting,
            ...(!drafting && data.heatIndependent && {
              heatOfficialName:saved?.sheet?.name ?? data.heatFieldSourceName ?? '',
              heatOfficialBindings:data.heatBindingIds,
            }),
            heatEngineChanged: drafting && data.heatEngineChanged,
            heatOriginalMeasurement: drafting ? data.heatOriginalMeasurement : quantity,
            heatCollectors: quantity.heatCollectors ?? [],
            professionalReview: quantity.professionalReview,
            heatTechnicalAction: 'KEEP' as const,
            heatProfessionalNotes: quantity.professionalReview?.notes ?? '',
            heatMeasurementTimeline: drafting ? data.heatMeasurementTimeline : quantity.heatMeasurementTimeline,
            heatCollective: false,
            heatSharedReason: '',
            heatTimeReasons: {},
            heatTimeConfirmations: [],
            heatActors: saved?.sheet ? Object.fromEntries(saved.sheet.revisions.map(r => [r.actor?.id, r.actor?.name])) : data.heatActors,
            heatFieldOperation: repeating ? 'NEW_MEASUREMENT' as const : 'CORRECTION' as const,
            heatNewFieldSheet: false,
            ...afterSuccess,
            heatSavedReview: review,
            heatSavedAt: new Date().toLocaleString('pt-BR'),
            heatRevisions: saved?.sheet?.revisions ?? [],
            heatFieldSourceName: quantity.draftName ?? saved?.sheet?.name ?? data.heatFieldSourceName,
          };
          initialDataRef.current = { ...data, ...quantity, ...patch,
            ...(drafting && {
              heatTechnicalAction: heatDraftBaselineAction(
                data.heatTechnicalAction, manualTechnicalWithdrawal.current, !!quantity.professionalReview?.audit,
              ),
            }) };
          manualHeatDecision.current = false;
          if (!drafting) manualTechnicalWithdrawal.current = false;
          setData(old => ({ ...old, ...patch,
            heatTimeConfirmations: old.heatTimeConfirmations.slice(data.heatTimeConfirmations.length),
            ibtug: quantity.ibtug, mw: quantity.mw, clothesType: quantity.clothesType,
            isAcclimatized: quantity.isAcclimatized, heatScenarioContext: quantity.heatScenarioContext,
            measuredOn: quantity.measuredOn, selectionReason: quantity.selectionReason,
            ...(drafting ? heatDraftSession(old) : {
              heatAssessment: old.heatAssessment === data.heatAssessment ? quantity.heatAssessment : old.heatAssessment,
            }),
          }));
        },
        close: () => { if (!stay) onClose(); },
        isCancelled: isSstMutationCancelled,
      });
    } catch (error: any) {
      setMeasurementError(error?.response?.data?.message || error?.message || 'Não foi possível salvar a medição. Tente novamente.');
    }
  };

  const chooseMeasurementChange = (
    id: string,
    change: Omit<MeasurementChange, 'expectedCurrent'>,
  ) => {
    const current = currentChemicalRecords(data.risk, data)[id];
    if (!current) return;
    setMeasurementChanges((old) => ({
      ...old,
      [id]: { ...change, expectedCurrent: measurementFingerprint(current) },
    }));
    setValue(
      `chemicalDraft.${id}.value`,
      change.intent === 'CORRECTION' ? current.result.value : '',
    );
    setValue(
      `chemicalDraft.${id}.evidence`,
      change.intent === 'CORRECTION' ? current.result.evidence : '',
    );
    setMeasurementError('');
  };

  const setJourney = useCallback((journey:Annex11Journey|undefined)=>{
    journeyRef.current=journey;
    setData(old=>JSON.stringify(old.annex11Journey)===JSON.stringify(journey)?old:{...old,annex11Journey:journey});
    setMeasurementError('');
  },[]);
  const resetSample = () => {setMeasurementChanges({});setMeasurementError('');setValue('chemicalSample.value','');setValue('chemicalSample.evidence','');};
  const manualTimes = heatIntent === 'NEW_MEASUREMENT' ? [] : manualHeatTimes(
    (data.heatDraft ? initialDataRef.current : heatOriginalMeasurementRef.current)?.heatAssessment?.situations, data.heatAssessment?.situations, data.heatTimeConfirmations,
  );
  const collective = manualTimes.length > 1 && data.heatCollective;
  const missingReason = manualTimes.find(item => !data.heatTimeReasons[item.id]?.trim?.());
  const reasonError = collective
    ? (data.heatSharedReason.trim() ? '' : 'Informe a justificativa coletiva dos horários alterados.')
    : missingReason ? 'Justifique a alteração manual de horário da situação ' + (missingReason.index + 1) + '.' : '';
  const submitHeat = async (mode: 'stay' | 'close' | 'review' | 'apply') => {
    if (heatSaveRef.current || data.heatFieldOperation === 'VIEW') return;
    heatSaveRef.current = mode;
    let saved = false;
    try {
      await handleSubmit(async values => { saved = (await onSubmit(values)) === 'SAVED'; })();
      return saved;
    }
    finally { heatSaveRef.current = null; }
  };
  return {
    heatChanged, resetHeatEdits, markHeatDecision, canRestoreHeat, manualTimes, reasonError, collective,
    heatHasExisting: hasHeatMeasurement(heatOriginalMeasurementRef.current),
    heatIntent, setHeatIntent, heatPeriodChange, setHeatPeriodChange,
    vibrationIntent,
    radiationIntent,
    setRadiationIntent,
    setVibrationIntent,
    measurementChanges,
    chooseMeasurementChange,
    clearMeasurementError: () => setMeasurementError(''),
    catalogLoading,
    catalogError: catalogQuery.isError,
    measurementError,
    registerModal,
    onCloseUnsaved,
    openHeatRevision,
    onClose,
    onSubmit,
    submitHeat,
    loading: isSubmitting || updateMutation.isLoading,
    loadingCep: cepMutation.isLoading,
    control,
    handleSubmit,
    data,
    setData,
    initialAnnex11Journey: initialDataRef.current.annex11Journey,
    setJourney,
    resetSample,
    modalName,
    setValue,
  };
};

export type IUseModalQuantity = ReturnType<typeof useModalAddQuantity>;
