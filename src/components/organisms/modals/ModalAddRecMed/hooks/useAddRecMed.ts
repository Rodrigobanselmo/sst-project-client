/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { MedTypeEnum } from 'project/enum/medType.enum';
import { RecTypeEnum } from 'project/enum/recType.enum';
import { StatusEnum } from 'project/enum/status.enum';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { IRecMed, IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { useMutCreateRecMed } from 'core/services/hooks/mutations/checklist/recMed/useMutCreateRecMed';
import { useMutDeleteRecMed } from 'core/services/hooks/mutations/checklist/recMed/useMutDeleteRecMed';
import { useMutUpdateRecMed } from 'core/services/hooks/mutations/checklist/recMed/useMutUpdateRecMed';
import { recMedSchema } from 'core/utils/schemas/recMed.schema';
import { recMedScopesIncludeRisk } from 'core/utils/rec-med-catalogue-scope.util';
import { queryClient } from 'core/services/queryClient';
import { QueryEnum } from 'core/enums/query.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';

export const initialAddRecMedState = {
  status: StatusEnum.ACTIVE,
  recName: '',
  medName: '',
  id: '',
  localId: '' as string | number,
  risk: {} as IRiskFactors,
  riskSubTypeId: null as number | null,
  riskScopes: [] as { riskId: string; riskSubTypeId: number | null }[],
  riskIds: [] as (string | number)[],
  hasSubmit: false,
  passDataBack: false,
  edit: false,
  medType: null as MedTypeEnum | null | '',
  recType: null as RecTypeEnum | null | '',
  companyId: null as string | null | '',
  onCreate: (value: IRecMed | null) => {},
  onUseExisting: undefined as
    | undefined
    | ((value: IRecMed, close: () => void) => string | void),
  onlyInput: '' as 'rec' | 'eng' | 'adm' | '',
};

export const useAddRecMed = () => {
  const { companyId: catalogueCompanyId } = useGetCompanyId(true);
  const { registerModal, getModalData } = useRegisterModal();
  const { onCloseModal } = useModal();
  const initialDataRef = useRef(initialAddRecMedState);

  const { handleSubmit, control, reset, getValues, setValue, setError } =
    useForm();

  const createRecMedMut = useMutCreateRecMed();
  const updateRecMedMut = useMutUpdateRecMed();
  const deleteMedMut = useMutDeleteRecMed();

  const { preventUnwantedChanges, preventDelete } = usePreventAction();

  const [recMedData, setRecMedData] = useState({
    ...initialAddRecMedState,
  });

  useEffect(() => {
    const initialData = getModalData<Partial<typeof initialAddRecMedState>>(
      ModalEnum.ENG_MED_ADD,
    );

    // eslint-disable-next-line prettier/prettier
    if (
      initialData &&
      Object.keys(initialData)?.length &&
      !(initialData as any).passBack
    ) {
      setRecMedData((oldData) => {
        const newData = {
          ...oldData,
          ...initialData,
        };

        initialDataRef.current = newData;

        return newData;
      });
    }
  }, [getModalData]);

  const onClose = (data?: any) => {
    onCloseModal(ModalEnum.ENG_MED_ADD, data);
    setRecMedData(initialAddRecMedState);
    reset();
  };

  const onRemove = async () => {
    if (recMedData.passDataBack)
      onCloseModal(ModalEnum.ENG_MED_ADD, {
        remove: true,
        isAddRecMed: true,
        localId: recMedData.localId,
      });
    else {
      try {
        await deleteMedMut.mutateAsync(recMedData.id);
        onClose();
      } catch {
        return;
      }
    }

    setRecMedData(initialAddRecMedState);
    reset();
  };

  const onSubmit: SubmitHandler<{
    recName: string;
    medName: string;
    medType: string;
    recType: string;
  }> = async (data) => {
    let isError = false;
    if (data.recName && !data.recType) {
      isError = true;
      setError('recType', { message: 'Campo obrigatório' });
    }
    if (data.medName && !data.medType) {
      isError = true;
      setError('medType', { message: 'Campo obrigatório' });
    }

    if (data.medType && !data.medName) {
      isError = true;
      setError('medName', { message: 'Campo obrigatório' });
    }

    if (data.recType && !data.recName) {
      isError = true;
      setError('recName', { message: 'Campo obrigatório' });
    }

    if (isError) return;

    if (recMedData.passDataBack)
      return onClose({
        status: recMedData.status,
        isAddRecMed: true,
        edit: recMedData.edit,
        localId: recMedData?.localId,
        ...data,
      });

    if (!recMedData.risk.id) return;

    const submitData = {
      status: recMedData.status,
      riskId: recMedData.risk.id,
      riskSubTypeId: recMedData.riskSubTypeId,
      ...(recMedData.riskScopes?.length && {
        riskScopes: recMedData.riskScopes,
      }),
      ...data,
    };

    try {
      if (recMedData.id == '') {
        const result = await createRecMedMut.mutateAsync(submitData);
        if (!result) return;
        if (result) {
          const initialRisk = initialDataRef.current.risk;
          const catalogue =
            queryClient.getQueryData<IRiskFactors[]>([
              QueryEnum.RISK,
              catalogueCompanyId,
            ]) || [];
          if (
            !result.riskScopes?.length ||
            !initialRisk?.id ||
            recMedScopesIncludeRisk(result.riskScopes, initialRisk, catalogue)
          ) {
            recMedData.onCreate(result);
          }
        }
      } else {
        const result = await updateRecMedMut.mutateAsync({
          ...submitData,
          companyId: recMedData.companyId || undefined,
          id: recMedData.id,
        });
        if (!result) return;
      }
    } catch {
      return;
    }

    onClose();
  };

  const useExisting = (
    existing: IRecMed,
    role: 'recommendation' | 'control',
  ) => {
    if (recMedData.edit || recMedData.passDataBack || !recMedData.onUseExisting)
      return false;
    const name = role === 'recommendation' ? 'recName' : 'medName';
    const type = role === 'recommendation' ? 'recType' : 'medType';
    if (
      !existing.id ||
      existing.status !== StatusEnum.ACTIVE ||
      !existing[name]?.trim() ||
      existing[type] !== getValues(type)
    )
      return false;
    const initialRisk = initialDataRef.current.risk;
    const catalogue =
      queryClient.getQueryData<IRiskFactors[]>([
        QueryEnum.RISK,
        catalogueCompanyId,
      ]) || [];
    const scopes = existing.riskScopes?.length
      ? existing.riskScopes
      : [
          {
            riskId: existing.riskId,
            riskSubTypeId: existing.riskSubTypeId ?? null,
          },
        ];
    if (
      initialRisk?.id &&
      !recMedScopesIncludeRisk(scopes, initialRisk, catalogue)
    ) {
      setError(name, {
        message:
          'Este cadastro não se aplica ao fator de risco de origem. Mantenha um escopo compatível antes de selecionar.',
      });
      return false;
    }
    // Reuse the selector's normal path, including correspondence guards and
    // engineering details, rather than the new-record callback.
    const blocked = recMedData.onUseExisting(existing, onClose);
    if (blocked) {
      setError(name, { message: blocked });
      return false;
    }
    return true;
  };

  const onCloseUnsaved = () => {
    const values = getValues();
    if (
      preventUnwantedChanges(
        { ...recMedData, ...values },
        initialDataRef.current,
        onClose,
      )
    )
      return;
    onClose();
  };

  return {
    registerModal,
    getValues,
    useExisting,
    onCloseUnsaved,
    onSubmit,
    onClose,
    loading:
      createRecMedMut.isLoading ||
      updateRecMedMut.isLoading ||
      deleteMedMut.isLoading,
    recMedData,
    setRecMedData,
    control,
    handleSubmit,
    onRemove: () => preventDelete(onRemove),
    setValue,
  };
};
