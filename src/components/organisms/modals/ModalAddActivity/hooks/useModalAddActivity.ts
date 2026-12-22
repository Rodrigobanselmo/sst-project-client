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
  risk: {
    stel: '',
    twa: '',
    nr15lt: '',
    vmp: '',
    activities: [] as any,
  } as IRiskFactors,
  activities: [],
  realActivity: '',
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
    reset();
  };

  const onCloseUnsaved = () => {
    // Preparing a compatible biological draft is not a user edit.
    if (biologicalCodes(data.risk).length && !isDirty) {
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
    if (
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
    const submit = {
      benzeneAssessment: dataFrom.benzeneAssessment,
      benzenePrevention: dataFrom.benzenePrevention,
      activities: biologicalLegacyActivities(
        data.risk,
        dataFrom.activities || [],
      ).map((activity) => ({
        ...activity,
      })),
      realActivity: dataFrom.realActivity,
      periculosidadeInterpretation: (initialDataRef.current as any)
        .periculosidadeInterpretation,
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
    data.onCreate &&
      data.onCreate(
        next,
        next.biologicalConditions
          ? biologicalExposureFromActivities(next)
          : undefined,
      );

    onClose();
  };

  return {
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
    loading: updateMutation.isLoading,
    loadingCep: cepMutation.isLoading,
    control,
    handleSubmit,
    data,
    setData,
    modalName,
    setValue,
    watch,
  };
};

export type IUseModalActivity = ReturnType<typeof useModalAddActivity>;
