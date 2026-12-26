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

import { heatSchema } from './../../../../../core/utils/schemas/heat.schema';
import { isSstMutationCancelled } from '@v2/features/sst-operational/mutation-decision';
import { submitQuantityCallback } from './quantity-submission';

export const initialQuantityState = {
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
  onCreate: (value: any) => {},
};

interface ISubmit {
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

  const updateMutation = useMutUpdateCompany();
  const cepMutation = useMutationCEP();

  const { preventUnwantedChanges } = usePreventAction();

  const [measurementError, setMeasurementError] = useState('');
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
      !(initialData as any).passBack
    ) {
      setData((oldData) => {
        const newData = {
          ...oldData,
          ...initialData,
        };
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
        initialDataRef.current = newData;

        return newData;
      });
    }
  }, [getModalData, setValue]);

  const onClose = (data?: any) => {
    onCloseModal(modalName, data);
    setMeasurementError('');
    setMeasurementChanges({});
    setData(initialQuantityState);
    reset();
  };

  const onCloseUnsaved = () => {
    const values = getValues();
    if (
      preventUnwantedChanges(
        { ...data, ...values, measurementChanges },
        { ...initialDataRef.current, measurementChanges: {} },
        onClose,
      )
    )
      return;
    onClose();
  };

  const onSubmit: SubmitHandler<ISubmit> = async (dataFrom) => {
    setMeasurementError('');
    let submit = {} as any;

    if (data.type == QuantityTypeEnum.QUI) {
      const registered = currentChemicalRecords(data.risk, data);
      const chemicalResults: Record<string, ChemicalResult> =
        Object.fromEntries(
          Object.entries(registered).map(([id, row]) => [id, row.result]),
        );
      let entered = false;
      for (const criterion of chemicalCriteria(data.risk)) {
        const draft = dataFrom.chemicalDraft?.[criterion.id];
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
      if (!entered) {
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
        chemicalResultChanges: measurementChanges,
        legacyChemicalMeasurement: legacy,
        unit: data.risk.unit || undefined,
        ...chemicalLegacyProjection(data.risk, { chemicalResults }),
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
    submit.selectedMeasurement =
      data.type === QuantityTypeEnum.QUI
        ? ''
        : dataFrom.selectedMeasurement || '';
    submit.selectionReason = dataFrom.selectionReason || '';
    await submitQuantityCallback({
      save: () => data.onCreate?.(submit),
      close: onClose,
      isCancelled: isSstMutationCancelled,
    });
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

  return {
    measurementChanges,
    chooseMeasurementChange,
    clearMeasurementError: () => setMeasurementError(''),
    catalogLoading,
    catalogError: catalogQuery.isError,
    measurementError,
    registerModal,
    onCloseUnsaved,
    onClose,
    onSubmit,
    loading: isSubmitting || updateMutation.isLoading,
    loadingCep: cepMutation.isLoading,
    control,
    handleSubmit,
    data,
    setData,
    modalName,
    setValue,
  };
};

export type IUseModalQuantity = ReturnType<typeof useModalAddQuantity>;
