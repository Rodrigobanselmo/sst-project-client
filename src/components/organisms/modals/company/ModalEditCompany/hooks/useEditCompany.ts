import { api } from 'core/services/apiClient';
import { newCompanyPermissions } from 'core/constants/new-company-permissions';
import { useSnackbar } from 'notistack';
/* eslint-disable @typescript-eslint/no-explicit-any */
import deepEqual from 'deep-equal';
import { useEffect, useRef, useState } from 'react';

import { CompanyTypesEnum } from 'project/enum/company-type.enum';
import { StatusEnum } from 'project/enum/status.enum';

import { ModalEnum } from 'core/enums/modal.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { ICnae } from 'core/interfaces/api/ICompany';
import { IContact } from 'core/interfaces/api/IContact';
import { IProfessional } from 'core/interfaces/api/IProfessional';
import { useMutUpsertRiskGroupData } from 'core/services/hooks/mutations/checklist/riskGroupData/useMutUpsertRiskGroupData';
import { useMutationCEP } from 'core/services/hooks/mutations/general/useMutationCep';
import { useMutationCNPJ } from 'core/services/hooks/mutations/general/useMutationCnpj';
import { useMutCreateCompany } from 'core/services/hooks/mutations/manager/company/useMutCreateCompany';
import { useMutUpdateCompany } from 'core/services/hooks/mutations/manager/company/useMutUpdateCompany';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { cleanObjectNullValues } from 'core/utils/helpers/cleanObjectValues';
import { stripFrpsPrivacyFromCompanyPayload } from 'core/utils/company/strip-frps-privacy-from-metadata';
import { useMutDeleteCompany } from 'core/services/hooks/mutations/manager/company/useMutDeleteCompany/useMutDeleteCompany';
import { useRouter } from 'next/router';
import { RoutesEnum } from 'core/enums/routes.enums';

export const initialCompanyState = {
  status: StatusEnum.ACTIVE,
  type: undefined as unknown as CompanyTypesEnum,
  name: '',
  responsibleName: '',
  cnpj: '',
  isConsulting: false,
  license: {
    status: StatusEnum.ACTIVE as StatusEnum,
  },
  fantasy: '',
  logoUrl: '',
  email: '',
  description: '',
  mission: '',
  vision: '',
  values: '',
  healthSafetyEnvironmentPolicy: '',
  id: '',
  size: '',
  primary_activity: [] as ICnae[],
  secondary_activity: [] as ICnae[],
  phone: '',
  riskDegree: '',
  operationTime: '',
  legal_nature: '',
  cadastral_situation: '',
  activity_start_date: undefined as Date | undefined,
  cadastral_situation_date: '',
  legal_nature_code: '',
  cadastral_situation_description: '',
  blockResignationExam: true,
  numAsos: 3,
  esocialSend: undefined as boolean | undefined,
  esocialStart: undefined as Date | undefined,
  ambResponsibleStart: undefined as Date | undefined,
  doctorResponsible: undefined as IProfessional | undefined,
  tecResponsible: undefined as IProfessional | undefined,
  responsibleNit: '',
  responsibleCpf: '',
  initials: '',
  unit: '',
  stateRegistration: '',
  isSavedCreation: false,
  contacts: [] as IContact[],
  permissions: [] as string[],
  metadata: {} as Record<string, any>,
  address: {
    neighborhood: '',
    number: '',
    city: '',
    street: '',
    cep: '',
    complement: '',
    state: '',
  },
};

export const useEditCompany = () => {
  const { registerModal, getModalData } = useRegisterModal();
  const { onCloseModal } = useModal();
  const initialDataRef = useRef(initialCompanyState);
  const deadlineContextDraftRef = useRef<{
    companyId: string;
    revision: number;
    context: any;
  } | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  const { userCompanyId } = useGetCompanyId();
  const { push } = useRouter();
  const { data: userCompany } = useQueryCompany(userCompanyId);

  const updateCompany = useMutUpdateCompany();
  const createCompany = useMutCreateCompany();
  const deleteCompany = useMutDeleteCompany();
  const cepMutation = useMutationCEP();
  const cnpjMutation = useMutationCNPJ();
  const riskGroupMutation = useMutUpsertRiskGroupData();

  const { preventUnwantedChanges, preventDelete } = usePreventAction();

  const [companyData, setCompanyData] = useState({
    ...initialCompanyState,
  });

  const initialNavigation = getModalData<{
    initialNavigation?: { tab: number; section?: string };
  }>(ModalEnum.COMPANY_EDIT)?.initialNavigation || { tab: 0 };

  const isEdit = !!companyData.id && companyData.isSavedCreation === false;

  useEffect(() => {
    const initialData = getModalData<
      Partial<typeof initialCompanyState> & {
        initialNavigation?: { tab: number; section?: string };
      }
    >(ModalEnum.COMPANY_EDIT);
    // eslint-disable-next-line prettier/prettier
    if (initialData && !(initialData as any).passBack) {
      const { initialNavigation: navigation, ...companyInitialData } =
        initialData;
      setCompanyData((oldData) => {
        const newData = {
          ...oldData,
          ...cleanObjectNullValues(companyInitialData),
          ...(!initialData.id && {
            permissions: newCompanyPermissions(userCompany.permissions),
          }),
        };

        initialDataRef.current = newData;

        return newData;
      });
    }
  }, [getModalData, setCompanyData, userCompany]);

  const onClose = (data?: any) => {
    deadlineContextDraftRef.current = null;
    onCloseModal(ModalEnum.COMPANY_EDIT, data);
    setCompanyData(initialCompanyState);
  };

  const onCloseUnsaved = (action?: () => void) => {
    if (
      deadlineContextDraftRef.current &&
      preventUnwantedChanges({ pending: true }, { pending: false }, onClose)
    )
      return;
    if (preventUnwantedChanges(companyData, initialDataRef.current, onClose))
      return;
    onClose();
    action?.();
  };

  const onDelete = () => {
    preventDelete(() =>
      deleteCompany.mutateAsync({ companyId: companyData.id }).then(() => {
        onClose();
        push(RoutesEnum.COMPANIES);
      }),
    );
  };

  const onSubmitData = async (
    submitData: any,
    nextStep: () => void,
    { save, onlyChanges }: { save?: boolean; onlyChanges?: boolean } = {},
  ) => {
    const pendingContext = deadlineContextDraftRef.current;
    if (pendingContext) {
      try {
        if (pendingContext.companyId !== companyData.id)
          throw new Error('Empresa divergente');
        await api.put(`/company/${companyData.id}/esocial-deadline-context`, {
          revision: pendingContext.revision,
          context: pendingContext.context,
        });
        deadlineContextDraftRef.current = null;
      } catch {
        enqueueSnackbar(
          'Não foi possível salvar o contexto eSocial. Volte à aba SST e confira os dados antes de continuar.',
          { variant: 'error' },
        );
        return;
      }
    }
    // `frpsPrivacy` só muda via PATCH /frps-privacy; nunca no update genérico.
    const safeSubmitData = stripFrpsPrivacyFromCompanyPayload(submitData);

    if (!isEdit && save && !companyData.id) {
      await createCompany
        .mutateAsync(safeSubmitData)
        .then((company) => {
          nextStep();
          if (company)
            riskGroupMutation.mutate({
              id: '',
              name: 'Gestão',
              status: StatusEnum.PROGRESS,
              companyId: company.id,
            });

          setCompanyData((companyData) => ({
            ...companyData,
            ...safeSubmitData,
            ...company,
          }));
        })
        .catch(() => {});
    } else if (!isEdit) {
      nextStep();
      setCompanyData((companyData) => ({
        ...companyData,
        ...safeSubmitData,
      }));
    } else {
      const payload = onlyChanges
        ? Object.fromEntries(
            Object.entries(safeSubmitData).filter(([key, value]) => {
              if (key === 'id') return true;
              if (value === undefined) return false;
              const initial = stripFrpsPrivacyFromCompanyPayload(
                initialDataRef.current,
              )[key];
              const normalize = (item: unknown) => (item == null ? '' : item);
              if (key === 'address' && value && typeof value === 'object') {
                return Object.entries(value).some(
                  ([field, entry]) =>
                    !deepEqual(normalize(entry), normalize(initial?.[field]), {
                      strict: true,
                    }),
                );
              }
              return !deepEqual(normalize(value), normalize(initial), {
                strict: true,
              });
            }),
          )
        : safeSubmitData;
      if (onlyChanges && Object.keys(payload).every((key) => key === 'id')) {
        onClose();
        return;
      }
      await updateCompany
        .mutateAsync(payload)
        .then(() => {
          onClose();
        })
        .catch(() => {});
    }
  };

  return {
    initialNavigation,
    deadlineContextDraftRef,
    registerModal,
    getInitialCompanyData: () => initialDataRef.current,
    onCloseUnsaved,
    onClose,
    companyData,
    setCompanyData,
    createCompany,
    updateCompany,
    cepMutation,
    isEdit,
    onSubmitData,
    cnpjMutation,
    userCompany,
    loading:
      updateCompany.isLoading ||
      createCompany.isLoading ||
      cepMutation.isLoading,
    onDelete,
  };
};

export type IUseAddCompany = ReturnType<typeof useEditCompany>;
