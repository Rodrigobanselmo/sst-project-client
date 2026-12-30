import { isPhysicalQuantitativeNr15Risk, quantitativeNr15ReviewDraft } from 'core/utils/nr15-editor-scope';
import {isAnnex8Risk} from 'core/utils/annex8-assessment';
import {isNr15ActivityRisk} from 'core/utils/nr15-activity-review';
import { isRadiationReviewRisk, radiationReviewAccepted } from 'core/utils/radiation-review';
import { isAnnex6Risk, annex6ReviewAccepted } from 'core/utils/annex6-review';
import { isAnnex5Risk, annex5ReviewAccepted } from 'core/utils/annex5-review';
import { isAnnex4Risk, annex4ReviewAccepted } from 'core/utils/annex4-review';
import { isAnnex3Risk, annex3ReviewAccepted } from 'core/utils/annex3-review';
import { isAnnex2Risk, annex2ReviewAccepted } from 'core/utils/annex2-review';
import { isAnnex1Risk, annex1ReviewAccepted } from 'core/utils/annex1-review';
import { Annex13Declaration, annex13DeclarationError } from 'core/utils/annex13-declaration';
import { prepareActivityDraftForSave, persistActivityDraft } from 'core/utils/save-activity-draft';
import {
  BenzeneAssessment,
  BenzenePrevention,
  benzeneValidationError,
} from 'core/utils/benzene-assessment';
import {
  biologicalLegacyActivities,
  biologicalLegacyActivityDraft,
} from 'core/utils/biological-legacy-activities';
import {
  BiologicalConditions,
  validBiologicalActivities,
  biologicalCodes,
  biologicalReviewAccepted,
  biologicalExposureFromActivities,
} from 'core/utils/biological-annex14';
import type { RadiationConditions } from 'core/utils/radiation-conditions';
import type { TrafficAgentConditions } from 'core/utils/traffic-agent-conditions';
import type { MotorcycleConditions } from 'core/utils/motorcycle-conditions';
import type { RobberyConditions } from 'core/utils/robbery-conditions';
import type { FlammablesConditions } from 'core/utils/flammables-conditions';
import type { ExplosivesOperationConditions } from 'core/utils/explosives-operations';
import type { ExplosivesLoadingConditions } from 'core/utils/explosives-loading';
import type { ExplosivesPrimingConditions } from 'core/utils/explosives-priming';
import type { ExplosivesTransportConditions } from 'core/utils/explosives-transport';
import type { ExplosivesStorageConditions } from 'core/utils/explosives-storage';
import {
  ElectricityConditions,
  normalizeElectricityConditionsDraft,
} from 'core/utils/electricity-conditions';
import { useEffect, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';

import { QuantityTypeEnum } from 'core/constants/maps/quantity-risks';
import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { useMutationCEP } from 'core/services/hooks/mutations/general/useMutationCep';
import { useMutUpdateCompany } from 'core/services/hooks/mutations/manager/company/useMutUpdateCompany';

import { heatSchema } from '../../../../../core/utils/schemas/heat.schema';

export const initialActivityState = {
  assessmentScope: undefined as 'NR15' | undefined,
  onOpenQuantity: undefined as (() => void) | undefined,
  annex7Assessment: undefined as import('core/utils/annex7-assessment').Annex7Assessment | undefined,
  annex8Assessment: undefined as import('core/utils/annex8-assessment').Annex8Assessment | undefined,
  annex9Assessment: undefined as import('core/utils/annex9-assessment').Annex9Assessment | undefined,
  annex10Assessment: undefined as import('core/utils/annex10-assessment').Annex10Assessment | undefined,
  nr15ActivityReview: undefined as import('core/utils/nr15-activity-review').Nr15ActivityReview | undefined,
  risk: {
    stel: '',
    twa: '',
    nr15lt: '',
    vmp: '',
    activities: [] as any,
  } as IRiskFactors,
  activities: [],
  realActivity: '',
  radiationReview: undefined as import('core/utils/radiation-review').RadiationReview | undefined,
  annex6Review: undefined as import('core/utils/annex6-review').Annex6Review | undefined,
  annex5Review: undefined as import('core/utils/annex5-review').Annex5Review | undefined,
  annex4Review: undefined as import('core/utils/annex4-review').Annex4Review | undefined,
  annex3Review: undefined as import('core/utils/annex3-review').Annex3Review | undefined,
  annex2Review: undefined as import('core/utils/annex2-review').Annex2Review | undefined,
  annex1Review: undefined as import('core/utils/annex1-review').Annex1Review | undefined,
  annex13Declaration: undefined as Annex13Declaration | undefined,
  epis: [] as any[],
  occupationalRiskData: undefined as any,
  biologicalConditions: undefined as BiologicalConditions | undefined,
  benzeneAssessment: undefined as BenzeneAssessment | undefined,
  benzenePrevention: undefined as BenzenePrevention | undefined,
  radiationConditions: undefined as RadiationConditions | undefined,
  trafficAgentConditions: undefined as TrafficAgentConditions | undefined,
  motorcycleConditions: undefined as MotorcycleConditions | undefined,
  robberyConditions: undefined as RobberyConditions | undefined,
  flammablesConditions: undefined as FlammablesConditions | undefined,
  explosivesStorageConditions: undefined as
    | ExplosivesStorageConditions
    | undefined,
  explosivesTransportConditions: undefined as
    | ExplosivesTransportConditions
    | undefined,
  explosivesPrimingConditions: undefined as
    | ExplosivesPrimingConditions
    | undefined,
  explosivesLoadingConditions: undefined as
    | ExplosivesLoadingConditions
    | undefined,
  explosivesOperationConditions: undefined as
    | ExplosivesOperationConditions
    | undefined,
  electricityConditions: undefined as ElectricityConditions | undefined,
  exposure: undefined as string | undefined,
  onCreate: (value: any, exposure?: string | null) => {},
};

interface ISubmit {
  annex7Assessment?: import('core/utils/annex7-assessment').Annex7Assessment;
  annex8Assessment?: import('core/utils/annex8-assessment').Annex8Assessment;
  annex9Assessment?: import('core/utils/annex9-assessment').Annex9Assessment;
  annex10Assessment?: import('core/utils/annex10-assessment').Annex10Assessment;
  nr15ActivityReview?: import('core/utils/nr15-activity-review').Nr15ActivityReview;
  radiationReview?: import('core/utils/radiation-review').RadiationReview;
  annex6Review?: import('core/utils/annex6-review').Annex6Review;
  annex5Review?: import('core/utils/annex5-review').Annex5Review;
  annex4Review?: import('core/utils/annex4-review').Annex4Review;
  annex3Review?: import('core/utils/annex3-review').Annex3Review;
  annex2Review?: import('core/utils/annex2-review').Annex2Review;
  annex1Review?: import('core/utils/annex1-review').Annex1Review;
  periculosidadeInterpretation?: import('core/interfaces/api/IRiskData').PericulosidadeInterpretation;
  annex13Declaration?: Annex13Declaration;
  benzeneAssessment?: BenzeneAssessment;
  benzenePrevention?: BenzenePrevention;
  biologicalConditions?: BiologicalConditions;
  radiationConditions?: RadiationConditions;
  trafficAgentConditions?: TrafficAgentConditions;
  motorcycleConditions?: MotorcycleConditions;
  robberyConditions?: RobberyConditions;
  flammablesConditions?: FlammablesConditions;
  explosivesStorageConditions?: ExplosivesStorageConditions;
  explosivesTransportConditions?: ExplosivesTransportConditions;
  explosivesPrimingConditions?: ExplosivesPrimingConditions;
  explosivesLoadingConditions?: ExplosivesLoadingConditions;
  explosivesOperationConditions?: ExplosivesOperationConditions;
  electricityConditions?: ElectricityConditions;
  activities: {
    description?: string;
    subActivity?: string;
    activityType?: string;
    optionalReferenceId?: string;
    [key: string]: any;
  }[];
  realActivity?: string;
}

const modalName = ModalEnum.ACTIVITY_ADD;

export const useModalAddActivity = () => {
  const { registerModal, getModalData } = useRegisterModal();
  const { onCloseModal } = useModal();
  const initialDataRef = useRef(initialActivityState);

  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const loadedModalDataRef = useRef<unknown>(null);
  const updateMutation = useMutUpdateCompany();
  const cepMutation = useMutationCEP();

  const [radiationDateValid, setRadiationDateValid] = useState(true);
  const [trafficAgentDateValid, setTrafficAgentDateValid] = useState(true);
  const [motorcycleDateValid, setMotorcycleDateValid] = useState(true);
  const { preventUnwantedChanges } = usePreventAction();

  const [data, setData] = useState({
    ...initialActivityState,
  });

  const {
    handleSubmit,
    control,
    reset,
    getValues,
    setFocus,
    setValue,
    watch,
    setError,
    clearErrors,
    formState: { isDirty },
  } = useForm();

  useEffect(() => {
    const initialData =
      getModalData<Partial<typeof initialActivityState>>(modalName);

    if (
      initialData &&
      Object.keys(initialData)?.length &&
      !(initialData as any).passBack
    ) {
      if (loadedModalDataRef.current === initialData) return;
      loadedModalDataRef.current = initialData;
      setData((oldData) => {
        const newData = {
          ...oldData,
          ...initialData,
        };
        initialDataRef.current = newData;

        const legacyDraft = biologicalLegacyActivityDraft(
          newData.risk,
          initialDataRef.current,
        );
        setValue('activities', legacyDraft.activities, {
          shouldDirty: legacyDraft.recovered.length > 0,
        });
        setValue('biologicalConditions', legacyDraft.conditions);
        setValue(
          'biologicalExposure',
          initialDataRef.current.exposure ??
            biologicalExposureFromActivities(initialDataRef.current),
        );
        setRadiationDateValid(true);
        setValue(
          'radiationConditions',
          initialDataRef.current.radiationConditions,
        );
        setTrafficAgentDateValid(true);
        setValue(
          'trafficAgentConditions',
          initialDataRef.current.trafficAgentConditions,
        );
        setMotorcycleDateValid(true);
        setValue(
          'motorcycleConditions',
          initialDataRef.current.motorcycleConditions,
        );
        setValue('robberyConditions', initialDataRef.current.robberyConditions);
        setValue(
          'flammablesConditions',
          initialDataRef.current.flammablesConditions,
        );
        setValue(
          'explosivesStorageConditions',
          initialDataRef.current.explosivesStorageConditions,
        );
        setValue(
          'explosivesTransportConditions',
          initialDataRef.current.explosivesTransportConditions,
        );
        setValue(
          'explosivesPrimingConditions',
          initialDataRef.current.explosivesPrimingConditions,
        );
        setValue(
          'explosivesLoadingConditions',
          initialDataRef.current.explosivesLoadingConditions,
        );
        setValue(
          'explosivesOperationConditions',
          initialDataRef.current.explosivesOperationConditions,
        );
        setValue('annex1Review', initialDataRef.current.annex1Review);
        setValue('annex2Review', initialDataRef.current.annex2Review);
        setValue('annex3Review', initialDataRef.current.annex3Review);
        setValue('annex7Assessment', initialDataRef.current.annex7Assessment);
        setValue('annex8Assessment', initialDataRef.current.annex8Assessment);
        setValue('annex9Assessment', initialDataRef.current.annex9Assessment);
        setValue('annex10Assessment', initialDataRef.current.annex10Assessment);
        setValue('nr15ActivityReview', initialDataRef.current.nr15ActivityReview);
        setValue('radiationReview', initialDataRef.current.radiationReview);
        setValue('annex6Review', initialDataRef.current.annex6Review);
        setValue('annex5Review', initialDataRef.current.annex5Review);
        setValue('annex4Review', initialDataRef.current.annex4Review);
        setValue('periculosidadeInterpretation', (initialDataRef.current as any).periculosidadeInterpretation);
        setValue('annex13Declaration', initialDataRef.current.annex13Declaration);
        setValue('realActivity', initialDataRef.current.realActivity);
        setValue('benzeneAssessment', initialDataRef.current.benzeneAssessment);
        setValue('benzenePrevention', initialDataRef.current.benzenePrevention);
        setValue(
          'electricityConditions',
          initialDataRef.current.electricityConditions,
        );

        return newData;
      });
    }
  }, [getModalData, setValue]);

  const onClose = (data?: any) => {
    onCloseModal(modalName, data);
    setData(initialActivityState);
    loadedModalDataRef.current = null;
    setSubmitError('');
    reset();
  };

  const assessmentEditor = (isNr15ActivityRisk(data.risk) || data.risk?.id === '576dbd4f-314f-4d33-b6db-8937661d3fff' || biologicalCodes(data.risk).length || isAnnex1Risk(data.risk) || isAnnex2Risk(data.risk) || isAnnex3Risk(data.risk) || isAnnex4Risk(data.risk) || isAnnex5Risk(data.risk) || isAnnex6Risk(data.risk) || isRadiationReviewRisk(data.risk));

  const onCloseUnsaved = () => {
    if (saving) return;
    // Preparing a compatible biological draft is not a user edit.
    if (assessmentEditor && !isDirty) {
      onClose();
      return;
    }
    const values = getValues();
    if (
      preventUnwantedChanges(
        { ...data, ...values },
        initialDataRef.current,
        onClose,
      )
    )
      return;
    onClose();
  };

  const onSubmit: SubmitHandler<ISubmit> = async (dataFrom) => {
    if (saving) return;
    setSubmitError('');
    dataFrom = prepareActivityDraftForSave(dataFrom, data.risk, data.occupationalRiskData, data.exposure);
    if (isPhysicalQuantitativeNr15Risk(data.risk) &&
        (data.assessmentScope === 'NR15' || !isRadiationReviewRisk(data.risk))) {
      // No activity editing in this flow. Keep the complete saved NR-16/NR-15 payload.
      const next = quantitativeNr15ReviewDraft(data.occupationalRiskData?.activities || { realActivity: initialDataRef.current.realActivity, activities: initialDataRef.current.activities }, dataFrom.nr15ActivityReview);
      if (!next.nr15ActivityReview?.accepted) {
        setSubmitError('Revise e confirme a avaliação quantitativa antes de salvar.'); return;
      }
      setSaving(true);
      const result = await persistActivityDraft(() => data.onCreate?.(next), () => reset(dataFrom));
      setSaving(false);
      if (!result.ok) setSubmitError('Não foi possível salvar a avaliação. A revisão foi mantida para você tentar novamente.');
      return;
    }

    if (
      !isAnnex8Risk(data.risk) &&
      dataFrom.activities?.some((a) => a.optionalReferenceId) &&
      !dataFrom.realActivity?.trim()
    ) {
      setError('realActivity', {
        type: 'required',
        message:
          'Descreva a atividade real e a justificativa para as referências selecionadas.',
      });
      return;
    }
    clearErrors('realActivity');
    if (!radiationDateValid || !motorcycleDateValid || !trafficAgentDateValid) {
      setError('realActivity', {
        type: 'validate',
        message: 'Complete uma data de referência válida.',
      });
      return;
    }
    let electricityConditions: ElectricityConditions | undefined;
    try {
      electricityConditions = normalizeElectricityConditionsDraft(
        dataFrom.electricityConditions,
        dataFrom.activities || [],
        data.exposure,
      );
    } catch (error) {
      setError('realActivity', {
        type: 'validate',
        message: (error as Error).message,
      });
      return;
    }
    const benzeneError = benzeneValidationError(dataFrom);
    if (benzeneError) {
      setError('realActivity', { type: 'validate', message: benzeneError });
      return;
    }
    const declarationError = annex13DeclarationError(dataFrom);
    if (declarationError) { setError('realActivity', {type:'validate',message:declarationError}); return; }
    const submit = {
      annex7Assessment: dataFrom.annex7Assessment,
      annex8Assessment: dataFrom.annex8Assessment,
      annex9Assessment: dataFrom.annex9Assessment,
      annex10Assessment: dataFrom.annex10Assessment,
      nr15ActivityReview: dataFrom.nr15ActivityReview,
      annex13Declaration: dataFrom.annex13Declaration,
      benzeneAssessment: dataFrom.benzeneAssessment,
      benzenePrevention: dataFrom.benzenePrevention,
      activities: biologicalLegacyActivities(
        data.risk,
        dataFrom.activities || [],
      ).map((activity) => ({
        ...activity,
      })),
      realActivity: dataFrom.realActivity,
      periculosidadeInterpretation: (isAnnex1Risk(data.risk) || isAnnex2Risk(data.risk) || isAnnex3Risk(data.risk) || isAnnex4Risk(data.risk) || isAnnex5Risk(data.risk) || isAnnex6Risk(data.risk) || isRadiationReviewRisk(data.risk)) ? dataFrom.periculosidadeInterpretation : (initialDataRef.current as any).periculosidadeInterpretation,
      ...(isAnnex1Risk(data.risk) ? {annex1Review:dataFrom.annex1Review} : {}),
      ...(isAnnex2Risk(data.risk) ? {annex2Review:dataFrom.annex2Review} : {}),
      ...(isAnnex3Risk(data.risk) ? {annex3Review:dataFrom.annex3Review} : {}),
      ...(isRadiationReviewRisk(data.risk) ? {radiationReview:dataFrom.radiationReview} : {}),
      ...(isAnnex6Risk(data.risk) ? {annex6Review:dataFrom.annex6Review} : {}),
      ...(isAnnex5Risk(data.risk) ? {annex5Review:dataFrom.annex5Review} : {}),
      ...(isAnnex4Risk(data.risk) ? {annex4Review:dataFrom.annex4Review} : {}),
      electricityConditions,
      radiationConditions: dataFrom.radiationConditions
        ? {
            ...dataFrom.radiationConditions,
            operations: dataFrom.radiationConditions.operations.filter((o) =>
              dataFrom.activities?.some((a) => a.normativeCode === o.code),
            ),
          }
        : undefined,
      trafficAgentConditions: dataFrom.trafficAgentConditions,
      motorcycleConditions: dataFrom.motorcycleConditions,
      robberyConditions: dataFrom.robberyConditions,
      flammablesConditions: dataFrom.flammablesConditions,
      explosivesOperationConditions: dataFrom.explosivesOperationConditions,
      explosivesStorageConditions: dataFrom.explosivesStorageConditions,
      explosivesTransportConditions: dataFrom.explosivesTransportConditions,
      explosivesPrimingConditions: dataFrom.explosivesPrimingConditions,
      explosivesLoadingConditions: dataFrom.explosivesLoadingConditions,
    };

    const conditions = dataFrom.biologicalConditions;
    const next = {
      ...submit,
      ...(conditions
        ? {
            biologicalConditions: {
              ...conditions,
              operations: conditions.operations.filter((o) =>
                submit.activities.some((a) => a.normativeCode === o.code),
              ),
            },
          }
        : {}),
    };
    if (!validBiologicalActivities(next, data.risk)) {
      setError('realActivity', {
        type: 'validate',
        message:
          'Condições do Anexo 14 inválidas. Revise as atividades e os campos.',
      });
      return;
    }
    if(next.biologicalConditions && !biologicalReviewAccepted(data.risk,{...data.occupationalRiskData,epis:data.epis,exposure:biologicalExposureFromActivities(next),activities:next})){setSubmitError('Confirme o aceite profissional para o cenário atual antes de salvar.');return;}
    if (isAnnex1Risk(data.risk) && !annex1ReviewAccepted(data.risk,{...data.occupationalRiskData,exposure:data.exposure,activities:next})) {setSubmitError('Confirme o aceite profissional para o cenário atual.');return;}
    if (isAnnex2Risk(data.risk) && !annex2ReviewAccepted(data.risk,{...data.occupationalRiskData,exposure:data.exposure,activities:next})) {setSubmitError('Confirme o aceite profissional para o cenário atual.');return;}
    if (isAnnex3Risk(data.risk) && !annex3ReviewAccepted(data.risk,{...data.occupationalRiskData,exposure:data.exposure,activities:next})) {setSubmitError('Confirme o aceite profissional para o cenário atual.');return;}
    if (isRadiationReviewRisk(data.risk) && !radiationReviewAccepted(data.risk,{...data.occupationalRiskData,exposure:data.exposure,activities:next})) {setSubmitError('Confirme o aceite profissional para o cenário atual.');return;}
    if (isAnnex6Risk(data.risk) && !annex6ReviewAccepted(data.risk,{...data.occupationalRiskData,exposure:data.exposure,activities:next})) {setSubmitError('Confirme o aceite profissional para o cenário atual.');return;}
    if (isAnnex5Risk(data.risk) && !annex5ReviewAccepted(data.risk,{...data.occupationalRiskData,exposure:data.exposure,activities:next})) {setSubmitError('Confirme o aceite profissional para o cenário atual.');return;}
    if (isAnnex4Risk(data.risk) && !annex4ReviewAccepted(data.risk,{...data.occupationalRiskData,exposure:data.exposure,activities:next})) {setSubmitError('Confirme o aceite profissional para o cenário atual.');return;}
    setSaving(true);
    const result = await persistActivityDraft(
      () => data.onCreate?.(
        next,
        next.biologicalConditions
          ? biologicalExposureFromActivities(next)
          : undefined,
      ),
      assessmentEditor
        ? () => reset(dataFrom)
        : onClose,
    );
    setSaving(false);
    if (!result.ok) {
      const error = result.error as any;
      const apiMessage = error?.response?.data?.message;
      const message = typeof apiMessage === 'string'
        ? apiMessage
        : 'Não foi possível salvar a atividade. O texto foi mantido para você tentar novamente.';
      setSubmitError(message);
      setError('realActivity', { type: 'server', message });
      setFocus('realActivity');
    }
  };

  return {
    submitError,
    clearErrors,
    radiationDateValid,
    setRadiationDateValid,
    trafficAgentDateValid,
    setTrafficAgentDateValid,
    motorcycleDateValid,
    setMotorcycleDateValid,
    registerModal,
    onCloseUnsaved,
    onClose,
    onSubmit,
    isDirty,
    loading: saving || updateMutation.isLoading,
    loadingCep: cepMutation.isLoading,
    control,
    handleSubmit,
    data,
    setData,
    modalName,
    setValue,
    setFocus,
    watch,
  };
};

export type IUseModalActivity = ReturnType<typeof useModalAddActivity>;
