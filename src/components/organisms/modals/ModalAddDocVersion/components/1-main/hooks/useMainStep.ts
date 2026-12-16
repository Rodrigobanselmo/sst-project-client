import { useFetch } from '@v2/hooks/api/useFetch';
import { browseAllDocumentApplications } from '@v2/components/organisms/forms/FormApplicationBrowseAutocomplete/form-application-options.service';
import { useQueryDocumentModels } from 'core/services/hooks/queries/useQueryDocumentModels/useQueryDocumentModels';
import {
  documentApplicationRequirement,
  documentModelEstablishmentDisabledReason,
  documentModelApplicationDisabledReason,
} from '../../../helpers/document-application-policy';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import clone from 'clone';
import dayjs from 'dayjs';
import { useSnackbar } from 'notistack';

import {
  FormApplicationPickerStatus,
  documentTypeBindsFormApplication,
  resolveFormApplicationIdForCreate,
  resolveFormApplicationIdForRegenerate,
} from '@v2/components/organisms/forms/FormApplicationBrowseAutocomplete/form-application-binding.util';
import { useConfirmationModal } from '@v2/components/organisms/SModal/hooks/useConfirmationModal';
import { IProfessional } from 'core/interfaces/api/IProfessional';
import {
  IUpsertPGRDocumentData,
  useMutUpsertPGRDocumentData,
} from 'core/services/hooks/mutations/checklist/documentData/useMutUpsertPGRDocumentData/useMutUpsertPGRDocumentData';
import { useMutUpsertPCSMODocumentData } from 'core/services/hooks/mutations/checklist/documentData/useMutUpsertPCSMOODocumentData/useMutUpsertPCSMODocumentData';
import { useMutUpsertPERICULOSIDADEDocumentData } from 'core/services/hooks/mutations/checklist/documentData/useMutUpsertPERICULOSIDADEDocumentData/useMutUpsertPERICULOSIDADEDocumentData';
import { useMutUpsertLTCATDocumentData } from 'core/services/hooks/mutations/checklist/documentData/useMutUpsertLTCATDocumentData/useMutUpsertLTCATDocumentData';
import { useMutUpsertINSALUBRIDADEDocumentData } from 'core/services/hooks/mutations/checklist/documentData/useMutUpsertINSALUBRIDADEDocumentData/useMutUpsertINSALUBRIDADEDocumentData';
import { useMutUpsertFRPSDocumentData } from 'core/services/hooks/mutations/checklist/documentData/useMutUpsertFRPSDocumentData/useMutUpsertFRPSDocumentData';
import { useMutAddQueueDocs } from 'core/services/hooks/mutations/checklist/documentData/useMutAddQueueDocs/useMutAddQueueDocs';
import { useMutRegenerateDocVersion } from 'core/services/hooks/mutations/checklist/documentData/useMutRegenerateDocVersion/useMutRegenerateDocVersion';
import { queryDocVersions } from 'core/services/hooks/queries/useQueryDocVersions/useQueryDocVersions';
import { queryGroupDocumentData } from 'core/services/hooks/queries/useQueryDocumentData/useQueryDocumentData';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { dateFormat } from 'core/utils/date/date-format';
import { removeDuplicate } from 'core/utils/helpers/removeDuplicate';
import { DocumentTypeEnum } from 'project/enum/document.enums';

import {
  computeValidityEnd,
  CREATION_DATE_LOCKED_MESSAGE,
  DocumentVersionFamily,
  EMISSION_BEFORE_CREATION_MESSAGE,
  hasCreationDateChanged,
  isEmissionBeforeCreation,
} from '../../../helpers/document-dates.helpers';
import {
  resolveDocumentDateFromForm,
  shouldWarnRevisionDateChange,
} from '../../../helpers/document-version.helpers';
import { IUseMainActionsModal } from '../../../hooks/useMainActions';
import { useDocumentFormDates } from './useDocumentFormDates';
import {
  DocumentFilterItem,
  DocumentFilterSelection,
  emptyDocumentFilterSelection,
} from '../../last-version/document-filter.types';
import { ViewsDataEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/utils/view-data-type.constant';
import { DocumentGenerationSnapshot } from 'core/interfaces/api/document-generation-snapshot.types';
import { DocumentGenerationRiskFilter } from 'core/interfaces/api/document-generation-risk-filter.types';
import {
  getPersonProfessionalId,
  groupProfessionalsForDocumentSelection,
  isCouncilShapedProfessional,
  toDocumentProfessionalSelection,
  toDocumentProfessionalsPersistencePayload,
} from '../../../helpers/document-professional-selection.util';

const REGENERATE_CONFIRMATION_MESSAGE =
  'Esta ação irá atualizar os dados desta revisão e regerar os arquivos de download com base nas informações atuais do sistema. O número da revisão será preservado, mas os arquivos anteriores desta revisão serão substituídos. Deseja continuar?';

const EXPIRED_DOWNLOAD_REGENERATE_WARNING =
  'O arquivo anterior desta revisão de teste não está mais disponível. Ao regerar, será criado um novo arquivo com base nas informações atuais do sistema.';

const buildRegenerateConfirmationMessage = (downloadExpired?: boolean) => {
  if (downloadExpired) {
    return `${EXPIRED_DOWNLOAD_REGENERATE_WARNING}\n\n${REGENERATE_CONFIRMATION_MESSAGE}`;
  }

  return REGENERATE_CONFIRMATION_MESSAGE;
};

const REVISION_DATE_WARNING_MESSAGE = `Você está gerando uma nova revisão de um documento que possui controle de versões.

A data informada poderá ficar anterior ou posterior às revisões já existentes no documento.

Confirme que essa data está correta antes de continuar.`;

const resolveFilterViewType = (value?: string): ViewsDataEnum => {
  if (value && Object.values(ViewsDataEnum).includes(value as ViewsDataEnum)) {
    return value as ViewsDataEnum;
  }

  return ViewsDataEnum.HIERARCHY;
};

const buildFiltersFromSnapshot = (
  snapshot?: DocumentGenerationSnapshot | null,
): DocumentFilterSelection => {
  if (!snapshot?.ghoIds?.length && !snapshot?.selectedFilters?.length) {
    return emptyDocumentFilterSelection(
      resolveFilterViewType(snapshot?.filterViewType),
    );
  }

  const selecteds = snapshot?.selectedFilters?.length
    ? snapshot.selectedFilters.map((item) => ({
        id: item.id,
        name: item.name || item.id,
      }))
    : (snapshot?.ghoIds || []).map((id) => ({ id, name: id }));

  return {
    viewDataType: resolveFilterViewType(snapshot?.filterViewType),
    selecteds: selecteds as DocumentFilterItem[],
  };
};

export const useMainStep = ({
  data,
  setData,
  initialDataRef,
  doc,
  onClose,
  ...rest
}: IUseMainActionsModal) => {
  const { data: company } = useQueryCompany(data.companyId);
  const { trigger, getValues, setValue, control, setError, reset } =
    useFormContext();
  const { enqueueSnackbar } = useSnackbar();
  const { showConfirmation } = useConfirmationModal();
  const [documentFilters, setDocumentFilters] =
    useState<DocumentFilterSelection>(() => emptyDocumentFilterSelection());
  const [riskFilter, setRiskFilter] = useState<
    DocumentGenerationRiskFilter | undefined
  >(undefined);
  const [selectedFormApplicationId, setFormApplicationId] = useState<
    string | null
  >(null);
  const [formApplicationPickerStatus, setFormApplicationPickerStatus] =
    useState<FormApplicationPickerStatus>('idle');
  const applicationsQuery = useFetch({
    queryKey: ['document-available-applications', data.companyId],
    queryFn: () => browseAllDocumentApplications(data.companyId),
    enabled:
      Boolean(data.companyId) && documentTypeBindsFormApplication(data.type),
    refetchOnMount: true,
  });
  const applications = applicationsQuery.data ?? [];
  const applicationsStatus = applicationsQuery.isError
    ? ('error' as const)
    : applicationsQuery.isPending || applicationsQuery.isFetching
      ? ('loading' as const)
      : ('ready' as const);
  const modelQuery = useQueryDocumentModels(
    1,
    {
      id: data.modelId ? [data.modelId] : [],
      ...(data.workspaceId ? { workspaceId: data.workspaceId } : {}),
      type: data.type,
      search: data.modelId ? undefined : (null as unknown as string),
    },
    1,
    data.companyId,
  );
  const activeModel =
    modelQuery.data.find((model) => model.id === data.modelId) ?? data.model;
  const workspaceIsOwner = company?.workspace?.find(
    (workspace) => workspace.id === data.workspaceId,
  )?.isOwner;
  const applicationRequirement = documentApplicationRequirement(activeModel);
  const formApplicationId = applicationRequirement.excludes
    ? null
    : selectedFormApplicationId;
  const applicationValidationMessage =
    (activeModel &&
      documentModelEstablishmentDisabledReason(
        activeModel,
        workspaceIsOwner,
      )) ||
    (activeModel &&
      documentModelApplicationDisabledReason(
        activeModel,
        applications,
        applicationsStatus,
        formApplicationId,
      )) ||
    (applicationRequirement.required && !formApplicationId
      ? 'Selecione o formulário psicossocial utilizado neste documento.'
      : undefined) ||
    (formApplicationId &&
    applicationRequirement.method &&
    applications.find((a) => a.id === formApplicationId)?.method !==
      applicationRequirement.method
      ? 'O método da aplicação é incompatível com o modelo.'
      : undefined);
  const [applicationSubmitAttempted, setApplicationSubmitAttempted] =
    useState(false);

  const documentFiltersRef = useRef(documentFilters);
  const riskFilterRef = useRef(riskFilter);
  const formApplicationIdRef = useRef(formApplicationId);
  const formApplicationPickerStatusRef = useRef(formApplicationPickerStatus);
  const emissionDateManuallyEditedRef = useRef(false);

  useEffect(() => {
    documentFiltersRef.current = documentFilters;
  }, [documentFilters]);

  useEffect(() => {
    riskFilterRef.current = riskFilter;
  }, [riskFilter]);

  useEffect(() => {
    formApplicationIdRef.current = formApplicationId;
  }, [formApplicationId]);

  useEffect(() => {
    formApplicationPickerStatusRef.current = formApplicationPickerStatus;
  }, [formApplicationPickerStatus]);

  const onFamilyDefaultsApplied = useCallback(() => {
    emissionDateManuallyEditedRef.current = false;
  }, []);

  const {
    creationDateLocked,
    lockedCreationDate,
    nextVersion,
    loadingDates,
    datesError,
    retryDates,
    onVersionFamilyChange,
  } = useDocumentFormDates({
    data,
    setData,
    doc,
    onFamilyDefaultsApplied,
  });

  const updateMutation = useMutUpsertPGRDocumentData();
  const updatePcmsoMutation = useMutUpsertPCSMODocumentData();
  const updatePericulosidadeMutation = useMutUpsertPERICULOSIDADEDocumentData();
  const updateLtcatMutation = useMutUpsertLTCATDocumentData();
  const updateInsalubridadeMutation = useMutUpsertINSALUBRIDADEDocumentData();
  const updateFrpsMutation = useMutUpsertFRPSDocumentData();
  const createDoc = useMutAddQueueDocs();
  const regenerateDoc = useMutRegenerateDocVersion();
  const isRegenerateMode = Boolean(
    (data as { regenerateVersionId?: string }).regenerateVersionId,
  );
  const lockedVersion = (data as { lockedVersion?: string }).lockedVersion;
  const generationSnapshot = (
    data as {
      generationSnapshot?: DocumentGenerationSnapshot | null;
    }
  ).generationSnapshot;

  useEffect(() => {
    if (!isRegenerateMode) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydrate the external saved revision when it loads.
    setDocumentFilters(buildFiltersFromSnapshot(generationSnapshot));
    setRiskFilter(generationSnapshot?.riskFilter);
    setFormApplicationId(generationSnapshot?.formApplicationId ?? null);
  }, [generationSnapshot, isRegenerateMode]);

  const watchedCreationDate = useWatch({ control, name: 'documentCreatedAt' });
  const watchedEmissionDate = useWatch({ control, name: 'documentDate' });
  const isSyncingEmissionRef = useRef(false);

  // Primeira versão da série: emissão deve ser sempre igual à criação.
  useEffect(() => {
    if (!watchedCreationDate || creationDateLocked) return;

    if (
      !watchedEmissionDate ||
      !dayjs(watchedEmissionDate).isSame(watchedCreationDate, 'day')
    ) {
      isSyncingEmissionRef.current = true;
      setValue('documentDate', watchedCreationDate);
    }
  }, [watchedCreationDate, watchedEmissionDate, creationDateLocked, setValue]);

  // Revisões seguintes: emissão editável (padrão = hoje).
  useEffect(() => {
    if (!creationDateLocked || !watchedEmissionDate) return;

    if (isSyncingEmissionRef.current) {
      isSyncingEmissionRef.current = false;
      return;
    }

    if (
      watchedCreationDate &&
      !dayjs(watchedEmissionDate).isSame(watchedCreationDate, 'day')
    ) {
      emissionDateManuallyEditedRef.current = true;
    }
  }, [creationDateLocked, watchedCreationDate, watchedEmissionDate]);

  const fields = [
    'name',
    'doc_description',
    'approvedBy',
    'elaboratedBy',
    'revisionBy',
    'coordinatorBy',
    'legalResponsibleBy',
    'versionFamily',
    'version',
    'documentCreatedAt',
    'documentDate',
    'validityYears',
    'validityMonths',
  ];

  const onCloseUnsaved = async () => {
    rest.onCloseUnsaved();
    reset();
  };

  const onSubmit = async () => {
    if (!isRegenerateMode && (loadingDates || datesError || !nextVersion)) {
      return enqueueSnackbar(
        datesError
          ? 'Falha ao consultar a próxima revisão. Tente novamente.'
          : 'Aguarde a consulta da próxima revisão.',
        { variant: 'error' },
      );
    }
    const isValid = await trigger(fields);
    if (!isValid) return;

    const {
      name,
      doc_description,
      approvedBy,
      elaboratedBy,
      revisionBy,
      coordinatorBy,
      legalResponsibleBy,
      documentCreatedAt,
      documentDate,
      validityYears,
      validityMonths,
      version,
    } = getValues();

    const creationDate =
      documentCreatedAt instanceof Date
        ? documentCreatedAt
        : new Date(documentCreatedAt);

    if (
      creationDateLocked &&
      lockedCreationDate &&
      hasCreationDateChanged(lockedCreationDate, creationDate)
    ) {
      return enqueueSnackbar(CREATION_DATE_LOCKED_MESSAGE, {
        variant: 'error',
      });
    }

    if (isEmissionBeforeCreation(documentCreatedAt, documentDate)) {
      return enqueueSnackbar(EMISSION_BEFORE_CREATION_MESSAGE, {
        variant: 'error',
      });
    }

    if (!data.modelId)
      return setError('model', { message: 'Campo obrigatório' });

    setApplicationSubmitAttempted(true);
    if (documentTypeBindsFormApplication(data.type)) {
      if (modelQuery.isLoading || modelQuery.isError || !activeModel) {
        return enqueueSnackbar(
          modelQuery.isError
            ? 'Não foi possível validar o modelo. Use Tentar novamente abaixo do modelo selecionado.'
            : 'Aguarde a validação do modelo de documento.',
          { variant: 'error' },
        );
      }
      if (applicationRequirement.excludes && formApplicationIdRef.current) {
        return enqueueSnackbar(
          'Remova a aplicação psicossocial para utilizar o modelo Sem FRPS.',
          { variant: 'error' },
        );
      }
      if (applicationValidationMessage)
        return enqueueSnackbar(applicationValidationMessage, {
          variant: 'error',
        });
      if (applicationRequirement.required && !formApplicationIdRef.current) {
        return enqueueSnackbar(
          'Selecione uma aplicação psicossocial antes de gerar.',
          { variant: 'error' },
        );
      }
      if (
        formApplicationIdRef.current &&
        !applications.some((a) => a.id === formApplicationIdRef.current)
      ) {
        return enqueueSnackbar(
          'A aplicação não está disponível para esta empresa. Selecione novamente.',
          { variant: 'error' },
        );
      }
    }

    // Um vínculo selecionado/herdado exige hidratação bem-sucedida.

    if (
      documentTypeBindsFormApplication(data.type) &&
      Boolean(formApplicationIdRef.current) &&
      formApplicationPickerStatusRef.current !== 'ready'
    ) {
      return enqueueSnackbar(
        formApplicationPickerStatusRef.current === 'loading'
          ? 'Aguarde o carregamento da aplicação psicossocial vinculada.'
          : 'Não é possível continuar: falha ao carregar a aplicação psicossocial vinculada.',
        { variant: 'error' },
      );
    }

    const emissionIso = resolveDocumentDateFromForm(documentDate);
    const activeDocumentFilters = documentFiltersRef.current;
    const activeRiskFilter = riskFilterRef.current;
    const ghoIds = activeDocumentFilters.selecteds.length
      ? activeDocumentFilters.selecteds.map((group) => group.id)
      : undefined;
    const selectedFilters = activeDocumentFilters.selecteds.map((group) => ({
      id: group.id,
      name: 'name' in group ? group.name : undefined,
    }));
    const professionalSignatures = toDocumentProfessionalsPersistencePayload(
      (data.professionals || []).filter(
        (professional): professional is IProfessional =>
          !!professional && 'name' in (professional as object),
      ),
    );

    if (isRegenerateMode) {
      const regenerateVersionId = (data as { regenerateVersionId?: string })
        .regenerateVersionId;

      if (!regenerateVersionId) return;

      if (
        !(await showConfirmation({
          title: 'Editar revisão',
          message: buildRegenerateConfirmationMessage(
            (data as { downloadExpired?: boolean }).downloadExpired,
          ),
          confirmText: 'Continuar',
          cancelText: 'Cancelar',
          variant: 'warning',
        }))
      ) {
        return;
      }

      try {
        // Sync DocumentData professionals (council FKs) before regenerating,
        // otherwise reopen only shows stale DocumentData links and snapshot
        // would keep person ids if we skip this.
        const upsertMutation =
          data.type == DocumentTypeEnum.PCSMO
            ? updatePcmsoMutation
            : data.type == DocumentTypeEnum.PERICULOSIDADE
              ? updatePericulosidadeMutation
              : data.type == DocumentTypeEnum.LTCAT
                ? updateLtcatMutation
                : data.type == DocumentTypeEnum.INSALUBRIDADE
                  ? updateInsalubridadeMutation
                  : data.type == DocumentTypeEnum.FRPS
                    ? updateFrpsMutation
                    : updateMutation;

        await upsertMutation.mutateAsync({
          id: data.id,
          companyId: data.companyId,
          workspaceId: data.workspaceId,
          name,
          modelId: data.modelId,
          professionals: data.professionals,
          approvedBy,
          elaboratedBy,
          revisionBy,
          coordinatorBy,
          json: {
            ...(data as any)?.json,
            legalResponsibleBy: legalResponsibleBy?.trim() || undefined,
          },
        });

        await regenerateDoc.mutateAsync({
          documentVersionId: regenerateVersionId,
          companyId: data.companyId,
          name,
          description: doc_description,
          documentDate: emissionIso,
          approvedBy,
          elaboratedBy,
          revisionBy,
          coordinatorBy,
          legalResponsibleBy: legalResponsibleBy?.trim() || undefined,
          modelId: data.modelId,
          ghoIds,
          filterViewType: activeDocumentFilters.viewDataType,
          selectedFilters,
          riskFilter: activeRiskFilter,
          formApplicationId: resolveFormApplicationIdForRegenerate(
            formApplicationIdRef.current,
          ),
          json: {
            ...(data as any)?.json,
            legalResponsibleBy: legalResponsibleBy?.trim() || undefined,
          },
          professionalSignatures,
        });
        onClose();
      } catch {
        // mutation já exibe snackbar de erro
      }

      return;
    }

    const validityEnd = computeValidityEnd(
      creationDate,
      Number(validityYears),
      Number(validityMonths),
    );

    const submitData: IUpsertPGRDocumentData = {
      id: data.id,
      companyId: data.companyId,
      workspaceId: data.workspaceId,
      name,
      modelId: data.modelId,

      validityStart: dateFormat(creationDate.toISOString()),
      validityEnd: dateFormat(validityEnd.toISOString()),
      validityYears: Number(validityYears),
      validityMonths: Number(validityMonths),
      professionals: data.professionals,

      approvedBy,
      elaboratedBy,
      revisionBy,
      coordinatorBy,
      json: {
        ...(data as any)?.json,
        legalResponsibleBy: legalResponsibleBy?.trim() || undefined,
      },
    };

    const upsertMutation =
      data.type == DocumentTypeEnum.PCSMO
        ? updatePcmsoMutation
        : data.type == DocumentTypeEnum.PERICULOSIDADE
          ? updatePericulosidadeMutation
          : data.type == DocumentTypeEnum.LTCAT
            ? updateLtcatMutation
            : data.type == DocumentTypeEnum.INSALUBRIDADE
              ? updateInsalubridadeMutation
              : data.type == DocumentTypeEnum.FRPS
                ? updateFrpsMutation
                : updateMutation;

    let documentDataId = data.id;

    try {
      const response = await upsertMutation.mutateAsync(submitData);
      documentDataId = response?.id as string;

      const emissionIso = resolveDocumentDateFromForm(documentDate);

      const normalizedVersion = String(version || nextVersion).replace(
        '+ ',
        '',
      );

      const previousVersionsResponse = documentDataId
        ? await queryDocVersions(
            { take: 50, skip: 0 },
            {
              companyId: data.companyId,
              documentDataId: [documentDataId],
              type: data.type,
            },
          )
        : {
            data: [] as {
              version: string;
              documentDate?: string | null;
              created_at: Date;
            }[],
          };

      const documentData =
        data.workspaceId && data.type
          ? await queryGroupDocumentData({
              companyId: data.companyId,
              workspaceId: data.workspaceId,
              type: data.type,
            })
          : undefined;

      if (
        shouldWarnRevisionDateChange(
          normalizedVersion,
          emissionIso,
          previousVersionsResponse.data,
          documentData?.officialRevisionSeries ?? 1,
        ) &&
        !(await showConfirmation({
          title: 'Atenção',
          message: REVISION_DATE_WARNING_MESSAGE,
          confirmText: 'Continuar',
          cancelText: 'Cancelar',
          variant: 'warning',
        }))
      ) {
        return;
      }

      if (data.type) {
        await createDoc.mutateAsync({
          version: normalizedVersion,
          description: doc_description,
          name,
          companyId: data.companyId,
          workspaceId: data.workspaceId,
          workspaceName: data.workspaceName,
          documentDataId,
          type: data.type,
          ghoIds,
          filterViewType: activeDocumentFilters.viewDataType,
          selectedFilters,
          riskFilter: activeRiskFilter,
          documentDate: emissionIso,
          formApplicationId: resolveFormApplicationIdForCreate(
            formApplicationIdRef.current,
          ),
        });
      }

      onClose();
    } catch {
      // mutations já exibem snackbar de erro
    }
  };

  const onAddArray = (professional: IProfessional, type: 'professionals') => {
    const rows = Array.isArray(professional) ? professional : [professional];
    const value = rows.map((p) =>
      toDocumentProfessionalSelection(p, {
        preferredCouncilId:
          p.professionalDocumentDataSignature?.professionalId ??
          (isCouncilShapedProfessional(p) ? p.id : null),
        isSigner: true,
        isElaborator: true,
      }),
    );

    setData({
      ...data,
      [type]: groupProfessionalsForDocumentSelection([
        ...((data as any)[type] || []),
        ...value,
      ]),
    });
  };

  const onDeleteArray = (value: IProfessional, type: 'professionals') => {
    const personId = getPersonProfessionalId(value);
    setData({
      ...data,
      [type]: [
        ...(data as any)[type].filter(
          (item: IProfessional) => getPersonProfessionalId(item) !== personId,
        ),
      ],
    });
  };

  const onAddSigner = (
    professional: IProfessional,
    check: boolean,
    type: 'professionals',
  ) => {
    const dataCopy = clone(data);
    const personId = getPersonProfessionalId(professional);

    const value = toDocumentProfessionalSelection(professional, {
      preferredCouncilId:
        professional.professionalDocumentDataSignature?.professionalId,
      isSigner: check,
      isElaborator:
        professional.professionalDocumentDataSignature?.isElaborator,
    });

    const index = dataCopy[type]?.findIndex(
      (item) => getPersonProfessionalId(item) === personId,
    );
    if (index != -1) {
      dataCopy[type][index] = value;
    }

    setData({
      ...dataCopy,
    });
  };

  const onAddElaborator = (
    professional: IProfessional,
    check: boolean,
    type: 'professionals',
  ) => {
    const dataCopy = clone(data);
    const personId = getPersonProfessionalId(professional);

    const value = toDocumentProfessionalSelection(professional, {
      preferredCouncilId:
        professional.professionalDocumentDataSignature?.professionalId,
      isSigner: professional.professionalDocumentDataSignature?.isSigner,
      isElaborator: check,
    });

    const index = dataCopy[type]?.findIndex(
      (item) => getPersonProfessionalId(item) === personId,
    );
    if (index != -1) {
      dataCopy[type][index] = value;
    }

    setData({
      ...dataCopy,
    });
  };

  const clearDocumentFilters = useCallback(() => {
    setDocumentFilters(
      emptyDocumentFilterSelection(documentFilters.viewDataType),
    );
  }, [documentFilters.viewDataType]);

  const clearRiskFilter = useCallback(() => {
    setRiskFilter(undefined);
  }, []);

  const removeDocumentFilterItem = useCallback(
    (item: DocumentFilterSelection['selecteds'][number]) => {
      setDocumentFilters((current) => ({
        ...current,
        selecteds: current.selecteds.filter(
          (selected) => selected.id !== item.id,
        ),
      }));
    },
    [],
  );

  return {
    onSubmit,
    loading:
      updateMutation.isLoading ||
      updatePcmsoMutation.isLoading ||
      updateFrpsMutation.isLoading ||
      createDoc.isLoading ||
      regenerateDoc.isLoading,
    control,
    onCloseUnsaved,
    onAddArray,
    onDeleteArray,
    onAddSigner,
    onAddElaborator,
    data,
    setData,
    initialDataRef,
    setValue,
    company,
    creationDateLocked,
    lockedCreationDate,
    nextVersion,
    loadingDates,
    datesError,
    retryDates,
    onVersionFamilyChange,
    documentFilters,
    setDocumentFilters,
    clearDocumentFilters,
    removeDocumentFilterItem,
    riskFilter,
    setRiskFilter,
    clearRiskFilter,
    formApplicationId,
    setFormApplicationId,
    activeModel,
    modelValidationError: !!data.modelId && modelQuery.isError,
    validatingModel: modelQuery.isFetching,
    retryModelValidation: modelQuery.refetch,
    workspaceIsOwner,
    applications,
    applicationsStatus,
    retryApplications: applicationsQuery.refetch,
    applicationRequirement,
    applicationValidationMessage,
    applicationSubmitAttempted,
    formApplicationPickerStatus,
    setFormApplicationPickerStatus,
    isRegenerateMode,
    lockedVersion,
    missingGenerationSnapshot:
      isRegenerateMode &&
      data.type === DocumentTypeEnum.PGR &&
      !generationSnapshot?.ghoIds?.length &&
      !generationSnapshot?.selectedFilters?.length,
  };
};

export type IUseMainStep = ReturnType<typeof useMainStep>;
