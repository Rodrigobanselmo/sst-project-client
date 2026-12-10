import { useCallback } from 'react';

import { useOpenRiskTool } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/hooks/useOpenRiskTool';
import { ViewsDataEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/utils/view-data-type.constant';
import { ViewTypeEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/utils/view-risk-type.constant';
import { initialClinicSelectState } from 'components/organisms/modals/ModalSelectClinics';
import { initialDocPgrSelectState } from 'components/organisms/modals/ModalSelectDocPgr';
import { initialDocumentModelsViewState } from 'components/organisms/modals/ModalViewDocumentModels/ModalViewDocumentModels';
import { useRouter } from 'next/router';
import { DocumentTypeEnum } from 'project/enum/document.enums';

import { useAppRouter } from '@v2/hooks/useAppRouter';
import { ModalEnum } from 'core/enums/modal.enums';
import { RoutesEnum } from 'core/enums/routes.enums';
import { ICompany } from 'core/interfaces/api/ICompany';
import { IRiskGroupData } from 'core/interfaces/api/IRiskData';
import { useMutSetClinicsCompany } from 'core/services/hooks/mutations/manager/company/useMutSetClinicsCompany';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { IQueryDocumentModels } from 'core/services/hooks/queries/useQueryDocumentModels/useQueryDocumentModels';
import { useCharacterizationActions } from './useCharacterizationActions';
import { useCompanyActions } from './useCompanyActions';
import { useEmployeeActions } from './useEmployeeActions';
import { PageRoutes } from '@v2/constants/pages/routes';

export const usePushRoute = () => {
  const { data: company } = useQueryCompany();
  const router = useAppRouter();
  const { push, asPath, query } = useRouter();
  const { onOpenRiskToolSelected, onStackOpenModal } = useOpenRiskTool();
  const { onImportEmployee } = useEmployeeActions();
  const { onEditApplyServiceCompany, onAddWorspace } = useCompanyActions();
  const { onViewCharacterization } = useCharacterizationActions();

  const setClinicsMutation = useMutSetClinicsCompany();

  const handleAddEmployees = useCallback(() => {
    if (!company.employeeCount && !company.hierarchyCount) {
      onImportEmployee({ shouldPush: false });
    } else {
      push({
        pathname: RoutesEnum.EMPLOYEES.replace(':companyId', company.id),
      });
    }
  }, [
    company.employeeCount,
    company.hierarchyCount,
    company.id,
    onImportEmployee,
    push,
  ]);

  const handleAddClinic = useCallback(
    (_company?: ICompany) => {
      const __company = _company || company;

      onStackOpenModal(ModalEnum.CLINIC_SELECT, {
        title: 'Selecione as Clinicas',
        ...(__company?.clinicsAvailable?.length && {
          query: { companyToClinicsId: __company.id },
        }),
        selected:
          __company.clinicsAvailable?.map((clinics) => ({
            id: clinics.clinicId,
          })) || [],
        onSelect: (clinics: ICompany[]) =>
          setClinicsMutation.mutate(
            [...(clinics.length ? clinics : [__company])].map((clinic) => ({
              clinicId: clinic.id,
              companyId: __company.id,
            })),
          ),
        multiple: true,
      } as Partial<typeof initialClinicSelectState>);
    },
    [company, onStackOpenModal, setClinicsMutation],
  );

  const handleEditDocumentModel = (
    companyId: string,
    query?: IQueryDocumentModels,
    options?: { initialDocumentType?: DocumentTypeEnum },
  ) => {
    onStackOpenModal(ModalEnum.DOCUMENTS_MODEL_VIEW, {
      companyId: companyId,
      title: 'Modelo Documento',
      initialDocumentType: options?.initialDocumentType,
      query: {
        companyId: companyId,
        ...query,
      },
    } as typeof initialDocumentModelsViewState);
  };

  const handleGoToRisk = () => {
    const split = asPath.split('?');
    const pathname = split[0];
    const query = split[1] ? '&' + split[1] : '';
    onStackOpenModal(ModalEnum.DOC_PGR_SELECT, {
      title:
        'Selecione para qual Sistema de Gestão SST deseja adicionar os fatores de risco',
      onSelect: (docPgr: IRiskGroupData) => {
        push(pathname + '/?riskGroupId=' + docPgr.id + query, undefined, {
          shallow: true,
        });
      },
    } as Partial<typeof initialDocPgrSelectState>);
  };

  const openAddRiskModal = useCallback(
    (byRiskV2: boolean) => {
      onStackOpenModal(ModalEnum.DOC_PGR_SELECT, {
        title:
          'Selecione para qual Sistema de Gestão SST deseja adicionar os fatores de risco',
        onSelect: (docPgr: IRiskGroupData) =>
          onOpenRiskToolSelected({
            riskGroupId: docPgr.id,
            viewsDataInit: byRiskV2
              ? ViewsDataEnum.GSE
              : ViewsDataEnum.HIERARCHY,
            viewTypeInit: byRiskV2
              ? ViewTypeEnum.SIMPLE_BY_RISK
              : ViewTypeEnum.SIMPLE_BY_GROUP,
            ...(byRiskV2 ? { byRiskV2: true } : {}),
          }),
      } as Partial<typeof initialDocPgrSelectState>);
    },
    [onOpenRiskToolSelected, onStackOpenModal],
  );

  const handleOpenAddRiskModal = useCallback(
    () => openAddRiskModal(false),
    [openAddRiskModal],
  );
  const handleOpenAddRiskModalByRiskV2 = useCallback(
    () => openAddRiskModal(true),
    [openAddRiskModal],
  );

  const handleDocumentControl = useCallback(() => {
    const pathname = PageRoutes.DOCUMENTS.LIST.replace(
      '[companyId]',
      company.id,
    );
    const tabWorkspaceId = query.tabWorkspaceId as string | undefined;

    if (tabWorkspaceId) {
      push({
        pathname,
        query: { tabWorkspaceId },
      });
      return;
    }

    push({ pathname });
  }, [company.id, push, query.tabWorkspaceId]);

  return {
    handleAddCharacterization: () => onViewCharacterization({}),
    handleAddEmployees,
    handleAddWorkspace: onAddWorspace,
    handleAddClinic,
    handleSetApplyServiceCompany: onEditApplyServiceCompany,
    setClinicsMutation,
    handleEditDocumentModel,
    handleGoToRisk,
    handleOpenAddRiskModal,
    handleOpenAddRiskModalByRiskV2,
    handleDocumentControl,
  };
};
