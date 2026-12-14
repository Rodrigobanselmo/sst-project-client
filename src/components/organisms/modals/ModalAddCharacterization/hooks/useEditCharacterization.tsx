/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import deepEqual from 'deep-equal';
import {
  SubmitHandler,
  useForm,
  UseFormSetValue,
  useWatch,
} from 'react-hook-form';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { Box } from '@mui/material';
import { SDatePicker } from 'components/atoms/SDatePicker/SDatePicker';
import SFlex from 'components/atoms/SFlex';
import { useOpenRiskTool } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/hooks/useOpenRiskTool';
import { ITreeMapObject } from 'components/organisms/main/Tree/OrgTree/interfaces';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import { useSnackbar } from 'notistack';
import {
  CharacterizationTypeEnum,
  getIsEnvironment,
} from 'project/enum/characterization-type.enum';
import { ParagraphEnum } from 'project/enum/paragraph.enum';
import {
  parseCharacterizationItem,
  rebuildCharacterizationItems,
  setCharacterizationItemType,
} from 'components/organisms/characterization-content-editor/characterization-content.adapter';
import { StatusEnum } from 'project/enum/status.enum';

import { IdsEnum } from 'core/enums/ids.enums';
import { ModalEnum } from 'core/enums/modal.enums';
import { QueryEnum } from 'core/enums/query.enums';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import {
  buildDeleteWithCleanupMessage,
  CHARACTERIZATION_LINK_CLEANUP_TEXTS,
} from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/characterization-link-cleanup.util';
import {
  ICharacterization,
  ICharacterizationFile,
} from 'core/interfaces/api/ICharacterization';
import { ICompany, IWorkspace } from 'core/interfaces/api/ICompany';
import { IHierarchy, IHierarchyChildren } from 'core/interfaces/api/IHierarchy';
import { IRiskGroupData } from 'core/interfaces/api/IRiskData';
import { useMutAddCharacterizationPhoto } from 'core/services/hooks/mutations/manager/useMutAddCharacterizationPhoto';
import { useMutCopyCharacterization } from 'core/services/hooks/mutations/manager/useMutCopyCharacterization';
import { useMutDeleteCharacterization } from 'core/services/hooks/mutations/manager/useMutDeleteCharacterization';
import { useMutDeleteCharacterizationPhoto } from 'core/services/hooks/mutations/manager/useMutDeleteCharacterizationPhoto';
import {
  IUpdateCharacterizationPhoto,
  useMutUpdateCharacterizationPhoto,
} from 'core/services/hooks/mutations/manager/useMutUpdateCharacterizationPhoto';
import {
  IAddCharacterizationPhoto,
  IUpsertCharacterization,
  useMutUpsertCharacterization,
} from 'core/services/hooks/mutations/manager/useMutUpsertCharacterization';
import { useMutateMarkSavedCharacterizationAiAssistTrace } from '@v2/services/security/characterization/characterization/ai-characterization-assist-traceability/hooks/useMutateCharacterizationAiAssistTraceability';
import { useQueryCharacterization } from 'core/services/hooks/queries/useQueryCharacterization';
import { useQueryCharacterizations } from 'core/services/hooks/queries/useQueryCharacterizations';
import { useQueryGHOAll } from 'core/services/hooks/queries/useQueryGHOAll';
import { useMutSelectCharacterizationHierarchies } from 'core/services/hooks/mutations/manager/useMutSelectCharacterizationHierarchies';
import { queryClient } from 'core/services/queryClient';
import { cleanObjectNullValues } from 'core/utils/helpers/cleanObjectValues';
import { removeDuplicate } from 'core/utils/helpers/removeDuplicate';
import { urlToFile } from 'core/utils/helpers/urlToFile.utils';
import { characterizationSchema } from 'core/utils/schemas/characterization.schema';
import { sortDate } from 'core/utils/sorts/data.sort';

import { ViewsDataEnum } from '../../../main/Tree/OrgTree/components/RiskTool/utils/view-data-type.constant';
import { initialBlankState } from '../../ModalBlank/ModalBlank';
import { initialCharacterizationSelectState } from '../../ModalSelectCharacterization';
import { initialCompanySelectState } from '../../ModalSelectCompany';
import { initialDocPgrSelectState } from '../../ModalSelectDocPgr';
import { initialHierarchySelectState } from '../../ModalSelectHierarchy';
import { initialWorkspaceSelectState } from '../../ModalSelectWorkspace';
import { initialInputModalState } from '../../ModalSingleInput';
import { initialPhotoState } from '../../ModalUploadPhoto';
import { useQueryRiskGroupData } from 'core/services/hooks/queries/useQueryRiskGroupData';
import { getCurrentRiskGroupId } from '../utils/get-current-risk-group-id.util';
import { decideCharacterizationPropsHydration } from './characterization-props-hydration';
import {
  canHydrateCharacterizationField,
  mergeCharacterizationDraft,
} from './characterization-draft-hydration';
import {
  buildCharacterizationHierarchySelection,
  CharacterizationHierarchySnapshotError,
  commitCharacterizationHierarchySelection,
} from './commit-characterization-hierarchy-selection';
import { useStartEndDate } from './useStartEndDate';
import { useCharacterizationAiRiskAnalysisState } from './useCharacterizationAiRiskAnalysisState';
import {
  getCharacterizationEditorSnapshot,
  isCharacterizationEditorDirty,
} from './characterization-editor-dirty';

export const initialCharacterizationState = {
  id: '',
  name: '',
  description: '',
  riskInventorySummary: '',
  order: 0,
  noiseValue: '',
  temperature: '',
  luminosity: '',
  moisturePercentage: '',
  companyId: '',
  profileParentId: '',
  profileName: '',
  profiles: [] as ICharacterization[],
  workspaceId: '',
  parentId: '',
  startDate: undefined as Date | undefined,
  endDate: undefined as Date | undefined,
  status: undefined as StatusEnum | undefined,
  type: '' as CharacterizationTypeEnum, //? missing
  parentCharacterizationId: '', //? missing
  photos: [] as IAddCharacterizationPhoto[],
  hierarchies: [] as (IHierarchy | ITreeMapObject)[],
  paragraphs: [] as string[],
  considerations: [] as string[],
  activities: [] as string[],
  files: [] as ICharacterizationFile[],
};

interface ISubmit {
  name: string;
  profileName: string;
  description: string;
  riskInventorySummary: string;
  noiseValue: string;
  temperature: string;
  luminosity: string;
  moisturePercentage: string;
  type: CharacterizationTypeEnum;
}

const modalNameInit = ModalEnum.CHARACTERIZATION_ADD;
type CharacterizationArrayField =
  | 'considerations'
  | 'activities'
  | 'paragraphs';

const isExistingCharacterizationId = (id?: string) => !!id && id !== 'new';

interface IUseEditCharacterizationOptions {
  initialData?: Partial<typeof initialCharacterizationState>;
  onCloseOverride?: () => void;
  companyId?: string;
  workspaceId?: string;
}

export const useEditCharacterization = (
  modalName = modalNameInit,
  options: IUseEditCharacterizationOptions = {},
) => {
  const {
    initialData: propsInitialData,
    onCloseOverride,
    companyId: contextCompanyId,
    workspaceId: contextWorkspaceId,
  } = options;
  const { registerModal, getModalData } = useRegisterModal();
  const [isLoading, setIsLoading] = useState(false);
  const { onCloseModal, onStackOpenModal } = useModal();
  const isHydratingRef = useRef(true);
  const emptyEditorBaseline = getCharacterizationEditorSnapshot({
    current: initialCharacterizationState,
  });
  const [editorBaseline, setEditorBaseline] = useState(emptyEditorBaseline);
  const didHydratePropsInitialDataRef = useRef<string>('');
  const saveRef = useRef<boolean | string>(false);
  const aiAssistAppliedTraceIdsRef = useRef<Set<string>>(new Set());
  const { query, push, asPath } = useRouter();
  const { selectStartEndDate } = useStartEndDate();
  const { data: ghoQuery, isLoading: ghoLoading } = useQueryGHOAll();
  const dispatch = useAppDispatch();
  const characterizationListQuery =
    contextCompanyId && contextWorkspaceId
      ? {
          companyId: contextCompanyId,
          workspaceId: contextWorkspaceId,
          strictContext: true,
        }
      : undefined;
  const { data: characterizationsQuery, isFetched: characterizationsFetched } =
    useQueryCharacterizations(1, characterizationListQuery ?? {});
  const { enqueueSnackbar } = useSnackbar();

  const {
    handleSubmit,
    control,
    setFocus,
    reset,
    getValues,
    setValue,
    setError,
    watch,
  } = useForm<any>({
    resolver: yupResolver(characterizationSchema),
  });

  // InputForm/SelectForm reaplicam defaultValue quando uma aba remonta. Esses
  // defaults só podem hidratar campos que continuam iguais ao baseline remoto.
  const hydrateFormValue = useCallback<UseFormSetValue<any>>(
    (name, value, config) => {
      if (
        canHydrateCharacterizationField(
          getValues(name),
          (editorBaseline as Record<string, unknown>)[name],
        )
      )
        setValue(name, value, config);
    },
    [editorBaseline, getValues, setValue],
  );

  const copyMutation = useMutCopyCharacterization();
  const deleteMutation = useMutDeleteCharacterization();
  const upsertMutation = useMutUpsertCharacterization();
  const hierarchySelectionMutation = useMutSelectCharacterizationHierarchies();
  const markSavedAiAssistTraceMutation =
    useMutateMarkSavedCharacterizationAiAssistTrace();
  const addPhotoMutation = useMutAddCharacterizationPhoto();
  const deletePhotoMutation = useMutDeleteCharacterizationPhoto();
  const updatePhotoMutation = useMutUpdateCharacterizationPhoto();

  const isRiskOpen = query.riskGroupId;

  const { preventDiscardIf, preventDelete } = usePreventAction();
  const { onOpenSelected } = useOpenRiskTool();

  const [characterizationData, setCharacterizationData] = useState({
    ...initialCharacterizationState,
  });

  const {
    data: characterizationDataQuery,
    isLoading: characterizationLoading,
    isFetching: characterizationDetailFetching,
    isError: characterizationDetailError,
    refetch: refetchCharacterization,
  } = useQueryCharacterization(
    characterizationData.profileParentId || characterizationData.id,
    {
      companyId: contextCompanyId,
      workspaceId: contextWorkspaceId,
    },
  );

  const characterizationQuery = characterizationData.profileParentId
    ? characterizationDataQuery.profiles?.find(
        (profile) => profile.id === characterizationData.id,
      ) || ({} as ICharacterization)
    : characterizationDataQuery;

  const entityId =
    characterizationData.profileParentId || characterizationData.id;

  /** Modo edição: id válido vindo de rota/props (não depende do detail já carregado). */
  const isEdit = isExistingCharacterizationId(entityId);

  const isDetailLoaded =
    isEdit &&
    !!characterizationQuery?.id &&
    characterizationQuery.id === entityId;

  const isDetailLoading =
    isEdit &&
    (characterizationLoading || characterizationDetailFetching) &&
    !isDetailLoaded;

  const isDetailError =
    isEdit && characterizationDetailError && !isDetailLoading;
  const principalProfile = characterizationDataQuery;
  const profiles = characterizationDataQuery?.profiles ?? [];
  const manyProfiles =
    (principalProfile?.profiles?.length ?? 0) >= 1 ||
    !!characterizationData.profileParentId;
  const notPrincipalProfile =
    manyProfiles && !!characterizationData.profileParentId;
  const photos = notPrincipalProfile
    ? (characterizationDataQuery?.photos ?? [])
    : (characterizationData.photos ?? []);
  const isPrincipalNew = !characterizationData.id && !manyProfiles;

  const watchedForm = useWatch({ control }) || {};
  const characterizationForm = {
    name: watchedForm?.name,
    description: watchedForm?.description,
    type: watchedForm?.type,
    profileName: watchedForm?.profileName,
    riskInventorySummary: watchedForm?.riskInventorySummary,
    noiseValue: watchedForm?.noiseValue,
    temperature: watchedForm?.temperature,
    luminosity: watchedForm?.luminosity,
    moisturePercentage: watchedForm?.moisturePercentage,
  };

  const hasUnsavedChanges = isCharacterizationEditorDirty({
    current: characterizationData,
    baseline: editorBaseline,
    form: characterizationForm,
    photoCount: photos?.length,
    baselinePhotoCount:
      typeof (editorBaseline as { photos?: unknown }).photos === 'number'
        ? (editorBaseline as { photos: number }).photos
        : undefined,
  });

  useEffect(() => {
    if (!isHydratingRef.current) return;
    if (isEdit && !isDetailLoaded) return;

    const form = getValues();
    const formName = form.name || '';
    const dataName = characterizationData.name || '';
    if (formName && dataName && formName !== dataName) {
      isHydratingRef.current = false;
      return;
    }

    setEditorBaseline((prev) => {
      const next = getCharacterizationEditorSnapshot({
        current: characterizationData,
        form,
        photoCount: photos?.length,
      });
      return deepEqual(prev, next) ? prev : next;
    });

    if (dataName && formName === dataName) {
      isHydratingRef.current = false;
    }
  }, [
    characterizationData,
    characterizationForm,
    getValues,
    isDetailLoaded,
    isEdit,
    photos?.length,
  ]);

  const { data: riskGroupData } = useQueryRiskGroupData(
    characterizationData.companyId || undefined,
  );
  const currentRiskGroupId = useMemo(
    () => getCurrentRiskGroupId(riskGroupData),
    [riskGroupData],
  );
  const aiRiskAnalysis = useCharacterizationAiRiskAnalysisState({
    characterizationId: characterizationData.id,
    riskGroupId: currentRiskGroupId,
    companyId: characterizationData.companyId,
    workspaceId: characterizationData.workspaceId,
  });

  useEffect(() => {
    const initialData =
      propsInitialData ??
      getModalData<Partial<typeof initialCharacterizationState>>(modalName);
    const hasInitialData = !!Object.keys(
      cleanObjectNullValues(initialData || {}),
    ).length;
    const foundCharacterization =
      characterizationsQuery?.find((c) => c.id === initialData?.id) || null;
    const decision = decideCharacterizationPropsHydration({
      hasInitialData,
      profileParentId: characterizationData.profileParentId,
      listFetched: characterizationsFetched,
      hydrationMark: didHydratePropsInitialDataRef.current,
      initialData,
      foundId: foundCharacterization?.id,
    });

    if (decision.action === 'ignore' || decision.action === 'skip') return;

    didHydratePropsInitialDataRef.current = decision.nextMark;
    if (decision.action === 'settle') return;

    let nextType: CharacterizationTypeEnum | undefined;
    setCharacterizationData((oldData) => {
      const newData = mergeCharacterizationDraft({
        current: oldData,
        baseline: editorBaseline,
        incoming: {
          ...oldData,
          ...cleanObjectNullValues(initialData),
          ...(foundCharacterization || {}),
          profileParentId: '',
        },
      });

      nextType = newData.type;
      return newData;
    });

    if (nextType !== undefined) {
      hydrateFormValue('type', nextType);
    }
    const mergedName =
      (initialData as any)?.name || foundCharacterization?.name || '';
    if (mergedName) hydrateFormValue('name', mergedName);
    if (
      (initialData as any)?.description ||
      foundCharacterization?.description
    ) {
      hydrateFormValue(
        'description',
        (initialData as any)?.description ||
          foundCharacterization?.description ||
          '',
      );
    }
    // setValue muda de identidade a cada render do React Hook Form.
    // A decisão acima retorna skip/settle antes de nova gravação, então
    // essa identidade não reabre o ciclo. Ela permanece nas dependências
    // para o efeito ver o método atual na única gravação.
  }, [
    getModalData,
    characterizationsQuery,
    characterizationsFetched,
    propsInitialData,
    modalName,
    characterizationData.profileParentId,
    editorBaseline,
    hydrateFormValue,
    setValue,
  ]);

  const didHydrateFromDetailQueryRef = useRef('');

  useEffect(() => {
    didHydrateFromDetailQueryRef.current = '';
  }, [
    propsInitialData?.id,
    propsInitialData?.workspaceId,
    propsInitialData?.companyId,
  ]);

  const detailErrorNotifiedRef = useRef('');

  useEffect(() => {
    if (!isEdit || !isDetailError) return;

    const errorKey = `${entityId}::${contextCompanyId}::${contextWorkspaceId}`;
    if (detailErrorNotifiedRef.current === errorKey) return;
    detailErrorNotifiedRef.current = errorKey;

    enqueueSnackbar(
      'Não foi possível carregar os dados da caracterização. Verifique o estabelecimento selecionado e tente novamente.',
      { variant: 'error' },
    );
  }, [
    isEdit,
    isDetailError,
    entityId,
    contextCompanyId,
    contextWorkspaceId,
    enqueueSnackbar,
  ]);

  useEffect(() => {
    if (!isExistingCharacterizationId(entityId)) return;
    if (!contextCompanyId || !contextWorkspaceId) return;
    if (characterizationLoading) return;
    if (!characterizationDataQuery?.id) return;

    const detailSource = characterizationData.profileParentId
      ? characterizationDataQuery.profiles?.find(
          (profile) => profile.id === characterizationData.id,
        ) || ({} as ICharacterization)
      : characterizationDataQuery;

    if (!detailSource?.id || detailSource.id !== entityId) return;
    if (!detailSource.type) return;
    if (didHydrateFromDetailQueryRef.current === entityId) return;

    didHydrateFromDetailQueryRef.current = entityId;

    const baselineBeforeDetail = editorBaseline;
    // The complete server record is the saved reference, never the partial list
    // or the form while its tabs are still mounting. Draft merging below still
    // preserves fields the user actually changed before this response.
    isHydratingRef.current = false;
    setEditorBaseline(
      getCharacterizationEditorSnapshot({ current: detailSource }),
    );

    setCharacterizationData((oldData) => {
      const detailValues = cleanObjectNullValues({
        ...detailSource,
        companyId: contextCompanyId || oldData.companyId,
        workspaceId: contextWorkspaceId || oldData.workspaceId,
      });

      const merged = mergeCharacterizationDraft({
        current: oldData,
        baseline: baselineBeforeDetail,
        incoming: detailValues,
      });
      merged.profileParentId = oldData.profileParentId;
      merged.id = oldData.id || detailSource.id;

      return merged;
    });

    hydrateFormValue('name', detailSource.name || '');
    hydrateFormValue('description', detailSource.description || '');
    hydrateFormValue(
      'riskInventorySummary',
      detailSource.riskInventorySummary || '',
    );
    hydrateFormValue('type', detailSource.type);
  }, [
    characterizationData.id,
    characterizationData.profileParentId,
    characterizationDataQuery,
    characterizationLoading,
    contextCompanyId,
    contextWorkspaceId,
    entityId,
    editorBaseline,
    hydrateFormValue,
    getValues,
    setValue,
  ]);

  useEffect(() => {
    queryClient.invalidateQueries([QueryEnum.ENVIRONMENT]);
    queryClient.invalidateQueries([QueryEnum.CHARACTERIZATION]);
  }, [query.riskGroupId]);

  const hierarchies = useMemo(() => {
    const data = (characterizationData.hierarchies ?? []).map((hierarch) => ({
      ...hierarch,
      id: `${String(hierarch.id).split('//')[0]}`,
    }));

    if (characterizationQuery?.hierarchies) {
      return removeDuplicate(
        [
          ...(characterizationQuery?.hierarchies || []),
          ...(isEdit ? [] : data),
        ],
        {
          removeById: 'id',
        },
      );
    }

    return removeDuplicate([...data], {
      removeById: 'id',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [characterizationData.hierarchies, characterizationQuery?.hierarchies]);

  const onClose = useCallback(
    (data?: any) => {
      if (onCloseOverride) {
        isHydratingRef.current = true;
        setEditorBaseline(
          getCharacterizationEditorSnapshot({
            current: initialCharacterizationState,
          }),
        );
        setCharacterizationData(initialCharacterizationState);
        reset();
        onCloseOverride();
        return;
      }
      onCloseModal(modalName, data);
      isHydratingRef.current = true;
      setEditorBaseline(
        getCharacterizationEditorSnapshot({
          current: initialCharacterizationState,
        }),
      );
      setCharacterizationData(initialCharacterizationState);
      reset();
      const url = new URL(window.location.href);
      url.searchParams.delete('riskGroupId');

      push(url.pathname + url.search, undefined, { shallow: true });
    },
    [modalName, onCloseModal, push, reset, onCloseOverride],
  );

  const navigateUnsaved = (navigate: () => void) => {
    const values = getValues();
    const dirty = isCharacterizationEditorDirty({
      current: characterizationData,
      baseline: editorBaseline,
      form: {
        name: values.name,
        description: values.description,
        type: values.type,
        profileName: values.profileName,
        riskInventorySummary: values.riskInventorySummary,
        noiseValue: values.noiseValue,
        temperature: values.temperature,
        luminosity: values.luminosity,
        moisturePercentage: values.moisturePercentage,
      },
      photoCount: photos?.length,
      baselinePhotoCount:
        typeof (editorBaseline as { photos?: unknown }).photos === 'number'
          ? (editorBaseline as { photos: number }).photos
          : undefined,
    });
    if (preventDiscardIf(dirty, navigate)) return;
    navigate();
  };

  const onCloseUnsaved = () => navigateUnsaved(onClose);

  const changeProfile = () => {
    const profileSource =
      principalProfile?.profiles?.find(
        (profile) => profile.id === saveRef.current,
      ) || principalProfile;

    if (
      !profileSource ||
      (!(profileSource as any)?.id && !principalProfile?.id)
    ) {
      return;
    }

    setValue('moisturePercentage', profileSource.moisturePercentage || '');
    setValue('type', characterizationData.type);
    setValue('name', characterizationData.name);
    setValue('description', profileSource.description || '');
    setValue('riskInventorySummary', profileSource.riskInventorySummary || '');
    setValue('luminosity', profileSource.luminosity || '');
    setValue('temperature', profileSource.temperature || '');
    setValue('noiseValue', profileSource.noiseValue || '');
    setValue('profileName', profileSource.profileName || '');

    return setCharacterizationData((oldData) => ({
      ...oldData,
      ...(profileSource as any),
      activities: profileSource.activities ?? oldData.activities ?? [],
      considerations:
        profileSource.considerations ?? oldData.considerations ?? [],
      paragraphs: profileSource.paragraphs ?? oldData.paragraphs ?? [],
      photos: (profileSource as any).photos ?? oldData.photos ?? [],
      hierarchies:
        (profileSource as any).hierarchies ?? oldData.hierarchies ?? [],
      profiles: (profileSource as any).profiles ?? oldData.profiles ?? [],
      temperature: profileSource.temperature,
      luminosity: profileSource.luminosity,
      noiseValue: profileSource.noiseValue,
      moisturePercentage: profileSource.moisturePercentage,
      description: profileSource.description,
      riskInventorySummary: profileSource.riskInventorySummary || '',
      type: principalProfile?.type ?? oldData.type,
      name: principalProfile?.name ?? oldData.name,
      companyId: oldData.companyId || contextCompanyId || '',
      workspaceId: oldData.workspaceId || contextWorkspaceId || '',
    }));
  };

  const onSubmit: SubmitHandler<ISubmit> = async (data) => {
    const clickOnSameProfile = saveRef.current === characterizationData.id;
    if (clickOnSameProfile) return;
    if (notPrincipalProfile && !data.profileName) {
      setFocus('profileName');
      return setError('profileName', { message: 'Campo obrigatório' });
    }

    if (!characterizationData.type) {
      return setError('type', { message: 'Campo obrigatório' });
    }

    if (notPrincipalProfile && data.profileName === data.name) {
      setFocus('profileName');
      return setError('profileName', {
        message: 'Nome de perfil precisa ser diferente do nome principal',
      });
    }

    const submitData: IUpsertCharacterization = {
      name: notPrincipalProfile
        ? `${data.name} (${data.profileName})`
        : data.name,
      description: data.description,
      riskInventorySummary: data.riskInventorySummary ?? '',
      noiseValue: data.noiseValue,
      moisturePercentage: data.moisturePercentage,
      temperature: data.temperature,
      luminosity: data.luminosity,
      profileName: data.profileName,
      startDate: characterizationData.startDate,
      type: characterizationData.type,
      activities: characterizationData.activities,
      considerations: characterizationData.considerations,
      paragraphs: characterizationData.paragraphs,
      companyId: characterizationData.companyId,
      workspaceId: characterizationData.workspaceId,
      order: characterizationData.order,
      photos: characterizationData.photos,
      status: characterizationData.status,
      profileParentId: characterizationData.profileParentId,
      id: characterizationData.id || undefined,
      hierarchyIds: hierarchies.map(
        (hierarchy) => String(hierarchy.id).split('//')[0],
      ),
    };

    if (isEdit) delete submitData.photos;
    if (isEdit) delete submitData.hierarchyIds;

    await upsertMutation
      .mutateAsync(submitData)
      .then(async (characterization) => {
        try {
          const pendingTraceIds = Array.from(
            aiAssistAppliedTraceIdsRef.current,
          );
          if (pendingTraceIds.length) {
            await Promise.allSettled(
              pendingTraceIds.map((traceId) =>
                markSavedAiAssistTraceMutation.mutateAsync({
                  companyId: characterizationData.companyId,
                  workspaceId: characterizationData.workspaceId,
                  characterizationId: characterization.id,
                  traceId,
                }),
              ),
            );
            aiAssistAppliedTraceIdsRef.current.clear();
          }

          if (!characterizationData.id)
            queryClient.invalidateQueries([QueryEnum.GHO]);

          const isString = typeof saveRef.current === 'string';

          // is add profile
          if (isString && saveRef.current === 'add-profile') {
            const profileParentId = isPrincipalNew
              ? characterization.id
              : principalProfile.id;
            const type = isPrincipalNew
              ? characterization.type
              : principalProfile.type;
            const name = isPrincipalNew
              ? characterization.name
              : principalProfile.name;

            reset();

            setValue('type', type);
            setValue('name', name);

            return setCharacterizationData({
              ...initialCharacterizationState,
              name: data.name,
              workspaceId: characterizationData.workspaceId,
              companyId: characterizationData.companyId,
              type: characterizationData.type,
              profileParentId: profileParentId,
              activities: characterizationData.activities ?? [],
              considerations: characterizationData.considerations ?? [],
              paragraphs: characterizationData.paragraphs ?? [],
              photos: characterizationData.photos ?? [],
              hierarchies: characterizationData.hierarchies ?? [],
              profiles: characterizationData.profiles ?? [],
            });
          }

          // is add risks
          if (isString && saveRef.current == 'risk') {
            const next = {
              ...characterizationData,
              ...data,
              id: characterization.id,
            };
            isHydratingRef.current = false;
            setEditorBaseline(
              getCharacterizationEditorSnapshot({
                current: next,
                form: data,
                photoCount: photos?.length,
              }),
            );
            setCharacterizationData({
              ...characterizationData,
              id: characterization.id,
            });
            return onAddRisk();
          }

          // is change profile
          if (isString && saveRef.current) {
            return changeProfile();
          }

          // is close and save
          if (!saveRef.current) {
            onClose();
          }

          // is only save
          if (saveRef.current) {
            const nextBaseline = {
              ...characterizationData,
              ...data,
              id: characterization.id,
            };
            isHydratingRef.current = false;
            setEditorBaseline(
              getCharacterizationEditorSnapshot({
                current: nextBaseline,
                form: data,
                photoCount: photos?.length,
              }),
            );

            setCharacterizationData({
              ...characterizationData,
              name: data.name,
              type: data.type ?? characterizationData.type,
              description: data.description ?? characterizationData.description,
              riskInventorySummary:
                data.riskInventorySummary ??
                characterizationData.riskInventorySummary,
              noiseValue: data.noiseValue ?? characterizationData.noiseValue,
              temperature: data.temperature ?? characterizationData.temperature,
              luminosity: data.luminosity ?? characterizationData.luminosity,
              moisturePercentage:
                data.moisturePercentage ??
                characterizationData.moisturePercentage,
              id: characterization.id,
            });
            reset({
              ...getValues(),
              ...data,
              name: data.name,
            });
          }
        } catch (error) {
          console.error(error);
        }
      })
      .catch((e) => {
        console.error(e);
      });
  };

  const handleAddPhoto = () => {
    const values = getValues();
    onStackOpenModal(ModalEnum.UPLOAD_PHOTO, {
      name: values?.name || '',
      enableBulkUpload: true,
      onConfirm: async (photo) => {
        const addLocalPhoto = (src?: string, data?: { id?: string }) => {
          setCharacterizationData((oldData) => ({
            ...oldData,
            photos: [
              ...(oldData.photos ?? []),
              {
                photoUrl: src || photo.src || '',
                file: photo.file,
                name: photo.name,
                ...data,
              },
            ],
          }));
        };

        if (isEdit && photo.file) {
          setIsLoading(true);

          const characterization = await addPhotoMutation
            .mutateAsync({
              file: photo.file,
              name: photo.name || '',
              companyCharacterizationId: characterizationData.id,
            })
            .catch(() => {});

          setIsLoading(false);

          if (characterization)
            setCharacterizationData((oldData) => ({
              ...oldData,
              photos: characterization.photos ?? oldData.photos ?? [],
            }));
        } else {
          addLocalPhoto();
        }
      },
      onConfirmBulk: async (photos) => {
        if (!photos.length) {
          return { successCount: 0, failedFiles: [] };
        }

        if (!isEdit) {
          setCharacterizationData((oldData) => ({
            ...oldData,
            photos: [
              ...(oldData.photos ?? []),
              ...photos.map((photo) => ({
                photoUrl: photo.src || '',
                file: photo.file,
                name: photo.name,
              })),
            ],
          }));

          enqueueSnackbar(
            photos.length === 1
              ? 'Foto incluída com sucesso'
              : `${photos.length} fotos incluídas com sucesso`,
            { variant: 'success' },
          );

          return { successCount: photos.length, failedFiles: [] };
        }

        setIsLoading(true);

        let successCount = 0;
        const failedFiles: File[] = [];
        let latestPhotos = characterizationData.photos ?? [];

        // Sequential uploads — endpoint accepts one file per request
        for (const photo of photos) {
          if (!photo.file) {
            continue;
          }

          try {
            const characterization = await addPhotoMutation.mutateAsync({
              file: photo.file,
              name: photo.name || '',
              companyCharacterizationId: characterizationData.id,
              silent: true,
            });

            successCount += 1;
            if (characterization?.photos) {
              latestPhotos = characterization.photos;
            }
          } catch {
            failedFiles.push(photo.file);
          }
        }

        setCharacterizationData((oldData) => ({
          ...oldData,
          photos: latestPhotos ?? oldData.photos ?? [],
        }));

        setIsLoading(false);

        if (failedFiles.length && successCount) {
          enqueueSnackbar(
            `${successCount} foto(s) incluída(s) e ${failedFiles.length} falha(ram). As que falharam permanecem no modal para nova tentativa.`,
            { variant: 'warning', autoHideDuration: 6000 },
          );
        } else if (failedFiles.length) {
          enqueueSnackbar(
            `Falha ao incluir ${failedFiles.length} foto(s). Tente novamente.`,
            { variant: 'error', autoHideDuration: 5000 },
          );
        } else {
          enqueueSnackbar(
            successCount === 1
              ? 'Foto incluída com sucesso'
              : `${successCount} fotos incluídas com sucesso`,
            { variant: 'success' },
          );
        }

        return { successCount, failedFiles };
      },
    } as Partial<typeof initialPhotoState>);
  };

  const handlePhotoRemove = async (index: number) => {
    const photosCopy = [...(characterizationData.photos ?? [])];
    const deletedPhoto = photosCopy.splice(index, 1);

    if (isEdit && deletedPhoto[0]?.id)
      await deletePhotoMutation
        .mutateAsync({ id: deletedPhoto[0].id })
        .catch(() => {});

    setCharacterizationData((oldData) => {
      const nextPhotos = [...(oldData.photos ?? [])];
      nextPhotos.splice(index, 1);

      return {
        ...oldData,
        photos: nextPhotos,
      };
    });
  };

  const handlePhotoUpdate = async (
    index: number,
    data: Partial<IUpdateCharacterizationPhoto>,
  ) => {
    const photosCopy = [...(characterizationData.photos ?? [])];
    const updatePhoto = photosCopy.splice(index, 1);
    setIsLoading(true);

    if (isEdit && updatePhoto[0]?.id)
      await updatePhotoMutation
        .mutateAsync({ ...data, id: updatePhoto[0].id })
        .catch(() => {});

    setCharacterizationData((oldData) => {
      const nextPhotos = (oldData.photos ?? []).map((photo, indexPhoto) => {
        if (index === indexPhoto)
          return { ...photo, ...data, updated_at: new Date() };
        return photo;
      });

      return {
        ...oldData,
        photos: nextPhotos,
      };
    });

    setIsLoading(false);
  };

  const handlePhotoName = async (index: number) => {
    const updatePhoto = (characterizationData.photos ?? [])[index];
    if (!updatePhoto) return;

    onStackOpenModal(ModalEnum.SINGLE_INPUT, {
      onConfirm: (name) => handlePhotoUpdate(index, { name: name }),
      placeholder: 'nome da foto',
      title: 'Editar Photo',
      label: 'Nome',
      name: updatePhoto.name,
    } as typeof initialInputModalState);
  };

  const handleEditPhoto = async (index: number) => {
    const updatePhoto = (characterizationData.photos ?? [])[index];
    if (!updatePhoto) return;
    const name = updatePhoto.name;

    setIsLoading(true);
    // const file = await urlToFile({ url: updatePhoto.photoUrl, name });

    onStackOpenModal(ModalEnum.UPLOAD_PHOTO, {
      name: name || '',
      id: updatePhoto.id,
      // files: [file],
      url: updatePhoto.photoUrl + `?timestamp=${updatePhoto.updated_at}`,
      onConfirm: async (photo) => {
        handlePhotoUpdate(index, { name: photo.name, file: photo.file });
      },
    } as Partial<typeof initialPhotoState>);

    setIsLoading(false);
  };

  const onAddHierarchy = async () => {
    let currentHierarchies = hierarchies;
    if (isEdit) {
      const latest = await refetchCharacterization();
      const latestElement = characterizationData.profileParentId
        ? latest.data?.profiles?.find(
            (profile) => profile.id === characterizationData.id,
          )
        : latest.data;
      if (latest.isError || latestElement?.id !== characterizationData.id) {
        enqueueSnackbar(
          'Não foi possível atualizar os vínculos. Tente abrir a seleção novamente.',
          { variant: 'error' },
        );
        return;
      }
      currentHierarchies = latestElement.hierarchies || [];
    }
    const handleSelect = async (
      selected: IHierarchyChildren[],
      startDate: Date,
      endDate: Date,
      close?: () => void,
    ) => {
      const confirmedHierarchyIds = selected.map(
        (hierarchy) => String(hierarchy.id).split('//')[0],
      );
      if (isEdit) {
        const refreshLinks = () =>
          queryClient.invalidateQueries([
            QueryEnum.CHARACTERIZATION,
            characterizationData.companyId,
            characterizationData.workspaceId,
            characterizationData.profileParentId || characterizationData.id,
          ]);
        try {
          const selection = buildCharacterizationHierarchySelection({
            hierarchies: currentHierarchies,
            confirmedHierarchyIds,
            workspaceId: characterizationData.workspaceId,
            characterizationId: characterizationData.id,
            startDate,
            endDate,
          });
          await commitCharacterizationHierarchySelection({
            selection,
            persist: (selection) =>
              hierarchySelectionMutation.mutateAsync({
                companyId: characterizationData.companyId,
                workspaceId: characterizationData.workspaceId,
                characterizationId: characterizationData.id,
                selection,
              }),
          });
          await refreshLinks();
          queryClient.invalidateQueries([QueryEnum.GHO]);
          close?.();
        } catch (error) {
          // Mantém a seleção e os campos do editor em cancelamento ou erro.
          if (error instanceof CharacterizationHierarchySnapshotError)
            enqueueSnackbar(error.message, { variant: 'error' });
        }
      } else {
        setCharacterizationData((oldData) => ({
          ...oldData,
          hierarchies: selected.map((h) => ({
            ...h,
            hierarchyOnHomogeneous: [{ startDate, endDate } as any],
          })),
          startDate,
          endDate,
        }));
        close?.();
      }
    };

    const activeHierarchyModalIds = currentHierarchies
      .filter((h) =>
        (h as any)?.hierarchyOnHomogeneous?.some(
          (hg: any) => !hg?.endDate && !hg?.deletedAt,
        ),
      )
      .map((hierarchy) =>
        String(hierarchy.id).split('//').length == 1
          ? String(hierarchy.id) + '//' + characterizationData.workspaceId
          : String(hierarchy.id),
      );

    onStackOpenModal(ModalEnum.HIERARCHY_SELECT, {
      keepOpen: true,
      title: `Selecionar cargos — ${characterizationData.name || 'Elemento'}`,
      onSelect: (hIds, onClose) =>
        selectStartEndDate((d) => {
          handleSelect(hIds, d.startDate, d.endDate, onClose);
        }),
      selectByGHO: ghoQuery.some((gho) => !gho.type),
      workspaceId: characterizationData.workspaceId,
      addSubOffice: true,
      forceCargoFilter: true,
      characterizationCargoSelect: true,
      characterizationId: characterizationData.id || '',
      hierarchiesIds: activeHierarchyModalIds,
      allHierarchiesIds: activeHierarchyModalIds,
    } as typeof initialHierarchySelectState);
  };

  const onAddArray = (
    value: string,
    type: CharacterizationArrayField = 'considerations',
    index?: number,
  ) => {
    const hasIndex = index !== undefined;

    const values = (value || '')
      .split('\n\n')
      .flat()
      .map((a) => a.split('\n'))
      .flat()
      .map((a) =>
        a
          .replace(/^>>>\s*/, '@!!!@')
          .replace(/^>>\s*/, '@!!@')
          .replace(/^>\s*/, '@!@')
          .replace(/^-\s*/, '@!@')
          .replace(/^\s\s\s\s-\s*/, '@!!@')
          .replace(/^\s*-\s*/, '@!!!@')
          .replace(/^\d+\.\s*/, '@!@')
          .replace(/^\s\s\s\s\d+\.\s*/, '@!!@')
          .replace(/^\s*\d+\.\s*/, '@!!!@')
          .replace(/^(#+\s*)(.*)/, '**$2**'),
      );

    setCharacterizationData((oldData) => {
      const currentValues = oldData[type] || [];
      const nextValues = [
        ...currentValues.slice(0, hasIndex ? index + 1 : undefined),
        ...values.map(
          (value) =>
            value.replace('@!@', '').replace('@!!@', '').replace('@!!!@', '') +
            '{type}=' +
            (values.length > 1
              ? value.includes('@!@')
                ? ParagraphEnum.BULLET_0
                : value.includes('@!!@')
                  ? ParagraphEnum.BULLET_1
                  : value.includes('@!!!@')
                    ? ParagraphEnum.BULLET_2
                    : ParagraphEnum.PARAGRAPH
              : type === 'paragraphs'
                ? ParagraphEnum.PARAGRAPH
                : ParagraphEnum.BULLET_0),
        ),
        ...(hasIndex
          ? currentValues.slice(index + 1, currentValues.length)
          : []),
      ];

      return {
        ...oldData,
        [type]: nextValues,
      };
    });
  };

  const onDeleteArray = (
    value: string,
    type: CharacterizationArrayField = 'considerations',
    index?: number,
  ) => {
    setCharacterizationData((oldData) => ({
      ...oldData,
      [type]: (oldData[type] || []).filter(
        (item: string, i: number) =>
          i !== index || item.split('{type}=')[0] !== value.split('{type}=')[0],
      ),
    }));
  };

  const onEditArray = (
    value: string,
    paragraphType: ParagraphEnum,
    type: CharacterizationArrayField = 'considerations',
    i: number,
  ) => {
    setCharacterizationData((oldData) => ({
      ...oldData,
      [type]: (oldData[type] || []).map((item: string, index?: number) => {
        if (
          i != index ||
          item.split('{type}=')[0] !== value.split('{type}=')[0]
        ) {
          return item;
        }
        const parsed = parseCharacterizationItem(item);
        if (parsed.opaque)
          return item.split('{type}=')[0] + '{type}=' + paragraphType;
        return setCharacterizationItemType(item, paragraphType);
      }),
    }));
  };

  const onEditArrayContent = (
    values: { name: string; type: ParagraphEnum }[],
    type: CharacterizationArrayField = 'considerations',
    defaultValue = ParagraphEnum.BULLET_0,
  ) => {
    setCharacterizationData((oldData) => {
      const nextValues = rebuildCharacterizationItems(
        oldData[type],
        values,
        defaultValue,
      );
      return {
        ...oldData,
        [type]: nextValues,
      };
    });
  };

  const onRemove = async () => {
    if (!characterizationData.id) {
      return changeProfile();
    }

    await deleteMutation
      .mutateAsync(characterizationData.id)
      .then(() => {
        setCharacterizationData(initialCharacterizationState);
        reset();
        onClose();
      })
      .catch(() => {});
  };

  const onAddRisk = () => {
    if (!isEdit) {
      return enqueueSnackbar('Salve antes de adicionar um risco', {
        variant: 'warning',
      });
      // return document
      //   .getElementById(IdsEnum.ADD_RISK_CHARACTERIZATION_ID)
      //   ?.click();
    }

    onStackOpenModal(ModalEnum.DOC_PGR_SELECT, {
      title:
        'Selecione para qual Sistema de Gestão SST deseja adicionar os fatores de risco',
      onSelect: (docPgr: IRiskGroupData) => {
        const url = new URL(window.location.href);
        url.searchParams.set('riskGroupId', docPgr.id);

        push(url.pathname + url.search, undefined, { shallow: true });
        const isEnvironment = getIsEnvironment(characterizationData.type);
        const viewData = isEnvironment
          ? ViewsDataEnum.ENVIRONMENT
          : ViewsDataEnum.CHARACTERIZATION;

        const foundGho = ghoQuery.find(
          (g) => g.id === characterizationQuery?.id,
        );
        if (foundGho)
          setTimeout(() => {
            onOpenSelected({
              viewData,
              ghoId: foundGho.id,
              ghoName: foundGho.description.split('(//)')[0],
            });
          }, 500);
      },
    } as Partial<typeof initialDocPgrSelectState>);
  };

  const onAddProfile = () => {
    saveRef.current = 'add-profile';
    document.getElementById(IdsEnum.ADD_PROFILE_CHARACTERIZATION_ID)?.click();
  };

  const onChangeProfile = (id: string) => {
    const profileName = getValues('profileName');
    if (!characterizationData.id && !profileName) {
      changeProfile();
    }

    saveRef.current = id;
    document.getElementById(IdsEnum.ADD_PROFILE_CHARACTERIZATION_ID)?.click();
  };

  const handleCopy = useCallback(() => {
    onStackOpenModal(ModalEnum.COMPANY_SELECT, {
      onSelect: (companySelected: ICompany) =>
        onStackOpenModal(ModalEnum.WORKSPACE_SELECT, {
          title: 'Selecione o Estabelecimento',
          companyId: companySelected.id,
          onSelect: (workspace: IWorkspace) => {
            onStackOpenModal(ModalEnum.CHARACTERIZATION_SELECT, {
              companyId: companySelected.id,
              workspaceId: workspace.id,
              multiple: true,
              onSelect: (char: ICharacterization[]) => {
                copyMutation
                  .mutateAsync({
                    companyCopyFromId: companySelected.id,
                    workspaceId:
                      characterizationData.workspaceId ||
                      (query.workspaceId as string),
                    sourceWorkspaceId: workspace.id,
                    characterizationIds: char.map((c) => c.id),
                    companyId: characterizationData.companyId,
                  })
                  .then(() => {
                    onClose();
                  });
              },
            } as Partial<typeof initialCharacterizationSelectState>);
          },
        } as typeof initialWorkspaceSelectState),
    } as Partial<typeof initialCompanySelectState>);
  }, [
    characterizationData.companyId,
    characterizationData.workspaceId,
    copyMutation,
    onClose,
    onStackOpenModal,
    query.workspaceId,
  ]);

  const registerAiAssistAppliedTrace = useCallback((traceId: string) => {
    if (!traceId) return;
    aiAssistAppliedTraceIdsRef.current.add(traceId);
  }, []);

  return {
    control,
    hydrateFormValue,
    watch,
    data: characterizationData,
    dataLoading: characterizationLoading || ghoLoading || isDetailLoading,
    isDetailLoaded,
    isDetailLoading,
    isDetailError,
    filterQuery: characterizationsQuery.filter(
      (e) => e.type === characterizationData.type,
    ),
    handleAddPhoto,
    handlePhotoName,
    handleEditPhoto,
    handlePhotoRemove,
    handlePhotoUpdate,
    handleSubmit,
    hierarchies,
    isEdit,
    isRiskOpen,
    loading:
      upsertMutation.isLoading ||
      hierarchySelectionMutation.isLoading ||
      copyMutation.isLoading,
    loadingDelete: deletePhotoMutation.isLoading,
    manyProfiles,
    modalName,
    notPrincipalProfile,
    onAddArray,
    onAddHierarchy,
    onAddProfile,
    onAddRisk,
    onChangeProfile,
    onClose,
    onCloseUnsaved,
    navigateUnsaved,
    onDeleteArray,
    onEditArray,
    onEditArrayContent,
    onRemove: () => {
      const hierarchies = (characterizationQuery?.hierarchies ||
        characterizationData.hierarchies ||
        []) as Array<{
        hierarchyOnHomogeneous?: Array<{ endDate?: Date | string | null }>;
      }>;
      const activeLinks = hierarchies.reduce((acc, hierarchy) => {
        const links = hierarchy.hierarchyOnHomogeneous;
        if (!Array.isArray(links)) return acc;
        return acc + links.filter((link) => !link.endDate).length;
      }, 0);

      if (activeLinks > 0) {
        const texts = CHARACTERIZATION_LINK_CLEANUP_TEXTS.deleteWithCleanup;
        preventDelete(
          onRemove,
          buildDeleteWithCleanupMessage({
            name: characterizationData.name || 'elemento',
            activeLinks,
          }),
          {
            title: texts.title,
            confirmText: texts.confirm,
            confirmCancel: texts.cancel,
          },
        );
        return;
      }

      preventDelete(onRemove);
    },
    onSubmit,
    photos,
    principalProfile,
    profiles,
    query: characterizationQuery,
    registerModal,
    registerAiAssistAppliedTrace,
    saveRef,
    setData: setCharacterizationData,
    setValue,
    handleCopy,
    isLoading,
    hasUnsavedChanges,
    editorBaseline,
    aiRiskAnalysis,
  };
};

export type IUseEditCharacterization = ReturnType<
  typeof useEditCharacterization
>;
