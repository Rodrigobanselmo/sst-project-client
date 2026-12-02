import { initialProbState } from 'components/organisms/modals/ModalAddProbability/hooks/useProbability';
import {
  resolveProbabilityEntityContext,
  sumWorkspaceEmployees,
} from 'components/organisms/modals/ModalAddProbability/probability-count-context.util';
import { ProbabilityEstimateResult, QualitativeProbabilityCriteria, RealControlLists } from 'components/organisms/modals/ModalAddProbability/qualitative-probability.util';
import { initialEpiDataState } from 'components/organisms/modals/ModalEditEpiRiskData/hooks/useEditEpis';
import { initialExamDataState } from 'components/organisms/modals/ModalEditExamRiskData/hooks/useEditExams';
import { RiskEnum } from 'project/enum/risk.enums';
import { initialEngsRiskDataState } from 'components/organisms/modals/ModalEditMedRiskData/hooks/useEditEngsRisk';
import { useSnackbar } from 'notistack';

import { ModalEnum } from 'core/enums/modal.enums';
import { QueryEnum } from 'core/enums/query.enums';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useModal } from 'core/hooks/useModal';
import { useTabWorkspaceId } from 'core/hooks/useTabWorkspaceId';
import { ICompany } from 'core/interfaces/api/ICompany';
import { IEpi, IEpiRiskData } from 'core/interfaces/api/IEpi';
import { IExam, IExamRiskData } from 'core/interfaces/api/IExam';
import { IGho } from 'core/interfaces/api/IGho';
import { IHierarchy } from 'core/interfaces/api/IHierarchy';
import { IRiskData } from 'core/interfaces/api/IRiskData';
import {
  IEngsRiskData,
  IRecMed,
  IRiskFactors,
} from 'core/interfaces/api/IRiskFactors';
import {
  IUpsertRiskData,
  useMutUpsertRiskData,
} from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { queryClient } from 'core/services/queryClient';
import { removeDuplicate } from 'core/utils/helpers/removeDuplicate';

import { IHierarchyTreeMapObject } from '../components/RiskToolViews/RiskToolRiskView/types';

export const useColumnAction = () => {
  const upsertRiskData = useMutUpsertRiskData();
  const { companyId } = useGetCompanyId();
  const { enqueueSnackbar } = useSnackbar();
  const { onStackOpenModal } = useModal();
  const viewData = useAppSelector((state) => state.riskAdd.viewData);
  const { workspaceId: headerWorkspaceId } = useTabWorkspaceId();

  const onHandleSelectSave = async (
    {
      recs,
      adms,
      engs,
      epis,
      generateSources,
      exams,
      ...restData
    }: IUpsertRiskData,
    riskData?: IRiskData,
    { keepEmpty } = { keepEmpty: false },
  ) => {
    const submitData = { ...restData } as IUpsertRiskData;
    Object.entries({ recs, adms, generateSources }).forEach(([key, value]) => {
      if (value?.length)
        (submitData as any)[key] = [
          ...value,
          ...((riskData as any)?.[key] ?? [])
            .filter((rec: any) => !!rec?.id)
            .map((rec: any) => rec.id),
        ];
    });
    if (epis && epis?.length)
      submitData.epis = removeDuplicate(
        [
          ...epis,
          ...(riskData?.epis ?? [])
            .filter((epi) => !!epi)
            .map((epi) => epi.epiRiskData),
        ].filter((i) => i),
        { removeById: 'epiId' },
      );

    if (engs && engs?.length)
      submitData.engs = removeDuplicate(
        [
          ...engs,
          ...(riskData?.engs ?? [])
            .filter((eng) => !!eng)
            .map((eng) => eng.engsRiskData),
        ].filter((i) => i),
        { removeById: 'recMedId' },
      );

    if (exams && exams?.length)
      submitData.exams = removeDuplicate(
        [
          ...exams,
          ...(riskData?.exams ?? [])
            .filter((exam) => !!exam)
            .map((exam) => exam.examsRiskData),
        ].filter((i) => i),
        { removeById: 'examId' },
      );

    return upsertRiskData.mutateAsync({
      ...submitData,
      keepEmpty,
    });
  };

  const onHandleRemoveSave = async (
    {
      recs,
      adms,
      engs,
      epis,
      exams,
      generateSources,
      ...restData
    }: Partial<IUpsertRiskData>,
    riskData?: IRiskData,
  ) => {
    const submitData = { ...restData } as IUpsertRiskData;

    Object.entries({ recs, adms, generateSources }).forEach(([key, value]) => {
      if (value?.length)
        (submitData as any)[key] = [
          ...(
            (riskData as any)?.[key]?.filter(
              (data: any) => !(value as any).includes(data.id),
            ) ?? []
          ).map((d: any) => d.id),
        ];
    });

    if (epis && epis?.length) {
      submitData.epis = [
        ...(riskData?.epis
          ?.map((epi) => epi.epiRiskData)
          .filter(
            (epi) =>
              epi && epis.find((epiDelete) => epiDelete.epiId != epi.epiId),
          ) || []),
      ];
    }

    if (engs && engs?.length) {
      submitData.engs = [
        ...(riskData?.engs
          ?.map((engs) => engs.engsRiskData)
          .filter(
            (eng) =>
              eng &&
              engs.find((engsDelete) => engsDelete.recMedId != eng.recMedId),
          ) || []),
      ];
    }

    if (exams && exams?.length) {
      submitData.exams = [
        ...(riskData?.exams
          ?.map((exams) => exams.examsRiskData)
          .filter(
            (exam) =>
              exam &&
              exams.find((examsDelete) => examsDelete.examId != exam.examId),
          ) || []),
      ];
    }

    await upsertRiskData.mutateAsync({
      ...submitData,
    });
  };

  const onHandleHelp = async ({
    gho,
    risk,
    handleSelect,
    adoptedCriteria,
    controls,
    probabilityAuthority,
    probabilityOrigin,
  }: {
    risk?: IRiskFactors;
    handleSelect: (value: ProbabilityEstimateResult) => void;
    gho: IGho | IHierarchyTreeMapObject | IHierarchy | null;
    adoptedCriteria?: QualitativeProbabilityCriteria | null;
    controls?: RealControlLists | null;
    probabilityAuthority?: 'SHARED' | 'WORKSPACE' | null;
    probabilityOrigin?: 'ESTIMATE' | 'MANUAL' | 'PROMOTION' | null;
  }) => {
    if (!gho?.id) return;

    const entity = resolveProbabilityEntityContext({
      gho,
      viewData,
      headerWorkspaceId,
    });
    if (!entity) return;

    const company = queryClient.getQueryData<ICompany>([
      QueryEnum.COMPANY,
      companyId,
    ]);

    if (!company) return;

    const workspaceEmployeesCount = sumWorkspaceEmployees({
      workspaces: company.workspace,
      workspaceIds: entity.workspaceIds,
    });

    const handleSelectSync = (value: ProbabilityEstimateResult) => {
      handleSelect(value);
      enqueueSnackbar(`A probabilidade sugerida pelo sistema é ${value.probability}`, {
        variant: 'info',
        autoHideDuration: 5000,
        style: { transform: 'translateY(70px)' },
        anchorOrigin: {
          vertical: 'top',
          horizontal: 'right',
        },
      });
    };

    onStackOpenModal(ModalEnum.PROBABILITY_ADD, {
      employeeCountGho: entity.employeeCountGho ?? '',
      hierarchyId: entity.hierarchyId,
      homogeneousGroupId: entity.homogeneousGroupId,
      riskType: risk?.type,
      employeeCountTotal: workspaceEmployeesCount,
      adoptedCriteria: adoptedCriteria ?? null,
      controls: controls ?? null,
      probabilityAuthority: probabilityAuthority ?? null,
      probabilityOrigin: probabilityOrigin ?? null,
      onCreate: handleSelectSync,
    } as typeof initialProbState);
  };

  const onHandleEditEpi = async (
    epi: IEpi,
    handleSelect: (epis: IEpiRiskData[]) => void,
  ) => {
    onStackOpenModal(ModalEnum.EPI_EPI_DATA, {
      onSubmit: (epis) => epis?.epiRiskData && handleSelect([epis.epiRiskData]),
      ...epi,
    } as Partial<typeof initialEpiDataState>);
  };

  const onHandleEditEngs = async (
    eng: IRecMed,
    handleSelect: (engs: IEngsRiskData[]) => void,
  ) => {
    onStackOpenModal(ModalEnum.EPC_RISK_DATA, {
      onSubmit: (engs) =>
        engs?.engsRiskData && handleSelect([engs.engsRiskData]),
      ...eng,
    } as Partial<typeof initialEngsRiskDataState>);
  };

  const onHandleEditExams = async (
    exam: IExam,
    handleSelect: (exams: IExamRiskData[]) => void,
    riskType?: RiskEnum,
    risk?: IRiskFactors,
  ) => {
    onStackOpenModal(ModalEnum.EXAM_RISK_DATA, {
      onSubmit: (exams) =>
        exams?.examsRiskData && handleSelect([exams.examsRiskData]),
      riskType,
      risk,
      ...exam,
      examRiskData: exam.examsRiskData,
    } as Partial<typeof initialExamDataState>);
  };

  return {
    onHandleSelectSave,
    upsertRiskData,
    onHandleHelp,
    onStackOpenModal,
    enqueueSnackbar,
    onHandleEditEngs,
    onHandleEditEpi,
    onHandleRemoveSave,
    onHandleEditExams,
  };
};
