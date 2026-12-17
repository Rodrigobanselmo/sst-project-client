import { useLayoutEffect } from 'react';
import { useStore } from 'react-redux';
import { CompanyHomeOperationalHeader } from './components/CompanyHomeOperationalHeader/CompanyHomeOperationalHeader';
import { shouldLoadSummaryMetrics } from 'core/hooks/action-steps/summary-metrics-enabled';
import { useRouter } from 'next/router';
import { Box, Icon } from '@mui/material';
import { SActionNextButton } from 'components/atoms/SActionNextButton';
import { SContainer } from 'components/atoms/SContainer';
import SFlex from 'components/atoms/SFlex';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import SIconButton from 'components/atoms/SIconButton';
import { STagButton } from 'components/atoms/STagButton';
import SText from 'components/atoms/SText';
import { ModalAddDocPCMSOVersion } from 'components/organisms/modals/ModalAddDocVersion/main/ModalAddDocPCMSOVersion';
import { ModalAddDocPGRVersion } from 'components/organisms/modals/ModalAddDocVersion/main/ModalAddDocPGRVersion';
import { ModalAddExam } from 'components/organisms/modals/ModalAddExam/ModalAddExam';
import { ModalAddExcelEmployees } from 'components/organisms/modals/ModalAddExcelEmployees';
import { ModalAddProtocol } from 'components/organisms/modals/ModalAddProtocol/ModalAddProtocol';
import { ModalAddRiskGroup } from 'components/organisms/modals/ModalAddRiskGroup';
import { ModalAddWorkspace } from 'components/organisms/modals/ModalAddWorkspace';
import { ModalEditDocumentModelData } from 'components/organisms/modals/ModalEditDocumentModel/ModalEditDocumentModel';
import { StackModalEditEmployee } from 'components/organisms/modals/ModalEditEmployee/ModalEditEmployee';
import { ModalEditExamRisk } from 'components/organisms/modals/ModalEditExamRisk/ModalEditExamRisk';
import { ModalEditProtocolRisk } from 'components/organisms/modals/ModalEditProtocolRisk/ModalEditProtocolRisk';
import { ModalImportExport } from 'components/organisms/modals/ModalImportExport';
import {
  GhoEditorProvider,
  StackModalAddGho,
} from 'components/organisms/modals/ModalAddGHO';
import { StackModalRiskTool } from 'components/organisms/modals/ModalRiskTool';
import { ModalSelectClinic } from 'components/organisms/modals/ModalSelectClinics';
import { ModalSelectDocPgr } from 'components/organisms/modals/ModalSelectDocPgr';
import { ModalSelectWorkspace } from 'components/organisms/modals/ModalSelectWorkspace';
import { ModalShowHierarchyTree } from 'components/organisms/modals/ModalShowHierarchyTree';
import { ModalSingleInput } from 'components/organisms/modals/ModalSingleInput';
import { StackModalViewDocumentModels } from 'components/organisms/modals/ModalViewDocumentModels/ModalViewDocumentModels';
import { StackModalViewDocuments } from 'components/organisms/modals/ModalViewDocuments/ModalViewDocuments';
import { ModalViewExam } from 'components/organisms/modals/ModalViewExam/ModalViewExam';
import { ModalViewProfessional } from 'components/organisms/modals/ModalViewProfessional';
import {
  ModalViewUsers,
  StackModalViewUsers,
} from 'components/organisms/modals/ModalViewUsers/ModalViewUsers';
import { EmployeesTable } from 'components/organisms/tables/EmployeesTable/EmployeesTable';
import { WorkspaceTable } from 'components/organisms/tables/WorkspaceTable';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import dynamic from 'next/dynamic';
import { NextPage } from 'next';
import { StatusEnum } from 'project/enum/status.enum';

import { SArrowNextIcon } from 'assets/icons/SArrowNextIcon';
import SPhotoIcon from 'assets/icons/SPhotoIcon';
import SUploadIcon from 'assets/icons/SUploadIcon';

import { Alert } from '@mui/material';
import { CompanyActionEnum } from 'core/enums/company-action.enum';
import { HOME_GROUP_CONSOLIDATED_STAGE_MESSAGE } from 'core/constants/home-business-group-scope.constants';
import { useCompanyStep } from 'core/hooks/action-steps/useCompanyStep';
import { useFetchFeedback } from 'core/hooks/useFetchFeedback';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
import { getCompanyName } from 'core/utils/helpers/companyName';

import { SActionButton } from '../../../../../../components/atoms/SActionButton';
import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import { CompanyHomeSummaryCards } from 'components/organisms/main/CompanyFlow/CompanyHomeSummaryCards';
import { CharacterizationRecordProvider } from 'components/organisms/main/CompanyFlow/CharacterizationRecordContext';
import { CompanyWorkspaceContextualNav } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNav';
import { principalBrandButtonSx } from 'components/organisms/main/CompanyFlow/company-flow-compact-shortcuts.styles';
import {
  CompanyWorkspaceCardsProvider,
  useCompanyWorkspaceCardsCollapsed,
} from 'core/hooks/useCompanyWorkspaceCardsCollapsed';
import { CharacterizationStage } from './components/CharacterizationStage/CharacterizationStage';
import { CompanyStage } from './components/CompanyStage/CompanyStage';
import { DocumentsStage } from './components/DocumentsStage /DocumentsStage';
import { EmployeeStage } from './components/EmployeeStage/EmployeeStage';
import { CharacterizationInlineEditorProvider } from './context/CharacterizationInlineEditorContext';
import { SCompanyPermissions } from 'components/molecules/SCompanyPermissions/SCompanyPermissions';
import { SButton } from 'components/atoms/SButton';
import { useModal } from 'core/hooks/useModal';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { ModalEnum } from 'core/enums/modal.enums';
import {
  setModalName,
  setPileModalName,
} from 'store/reducers/modal/modalSlice';

const ModalSelectCharacterization = dynamic(
  () =>
    import('components/organisms/modals/ModalSelectCharacterization').then(
      ({ ModalSelectCharacterization }) => ModalSelectCharacterization,
    ) as any,
  { ssr: false },
) as any;

const ModalSelectCompany = dynamic(
  () =>
    import('components/organisms/modals/ModalSelectCompany').then(
      ({ ModalSelectCompany }) => ModalSelectCompany,
    ) as any,
  { ssr: false },
) as any;

const ModalUploadPhoto = dynamic(
  () =>
    import('components/organisms/modals/ModalUploadPhoto').then(
      ({ ModalUploadPhoto }) => ModalUploadPhoto,
    ) as any,
  { ssr: false },
) as any;

const CompanyPage: NextPage = () => (
  <CompanyWorkspaceCardsProvider>
    <CompanyPageInner />
  </CompanyWorkspaceCardsProvider>
);

const CompanyPageInner = () => {
  const { collapsed, hydrated } = useCompanyWorkspaceCardsCollapsed();
  const { query } = useRouter();
  const props = useCompanyStep({
    loadSummaryMetrics:
      query.stage === CompanyActionEnum.HOME_PAGE &&
      shouldLoadSummaryMetrics(query.stage, collapsed, hydrated),
  });
  const pageTitle = props.isGroupConsolidated
    ? props.businessGroupName || getCompanyName(props.company)
    : getCompanyName(props.company);

  return (
    <>
      <SHeaderTag hideInitial title={pageTitle} />

      <SContainer>
        <CharacterizationRecordProvider>
          <CharacterizationInlineEditorProvider>
            <CompanyPageLayout {...props} />
          </CharacterizationInlineEditorProvider>
        </CharacterizationRecordProvider>
      </SContainer>
    </>
  );
};

const CompanyPageLayout = (props: ReturnType<typeof useCompanyStep>) => {
  const { onStackOpenModal } = useModal();
  const { query } = useRouter();
  const dispatch = useAppDispatch();
  const store = useStore<any>();
  const { collapsed: summaryCollapsed, setCollapsed } =
    useCompanyWorkspaceCardsCollapsed();

  const {
    company,
    isLoading,
    pageGroupMemo,
    launchCardsMemo,
    formsLaunchGroup,
    showFormsLaunchGroup,
    actionPlanLaunchGroup,
    showActionPlanLaunchGroup,
    stage,
    stepsActionsList,
    isGroupConsolidated,
    businessGroupName,
  } = props;

  useFetchFeedback(isLoading && !company?.id);

  useLayoutEffect(() => {
    const routeStage = Array.isArray(query.stage)
      ? query.stage[0]
      : query.stage;
    if (!routeStage || routeStage === CompanyActionEnum.SST_GROUP_PAGE) return;
    const modal = store.getState().modal;
    const current = modal?.currentModal || [];
    if (!current.some((item) => item?.name === ModalEnum.GHO_ADD)) return;
    // A sessão do editor de GSE pertence à Caracterização. Fora dela, o
    // estado global reabria o formulário vazio de criação por cima da página.
    dispatch(
      setModalName(current.filter((item) => item?.name !== ModalEnum.GHO_ADD)),
    );
    dispatch(
      setPileModalName(
        (modal?.pileModal || []).filter(
          (item) => item?.name !== ModalEnum.GHO_ADD,
        ),
      ),
    );
  }, [dispatch, query.stage, store]);
  const companyName = isGroupConsolidated
    ? businessGroupName || getCompanyName(company)
    : getCompanyName(company);

  const isCharacterizationStage = CompanyActionEnum.SST_GROUP_PAGE === stage;
  const isPrimaryCompanyStage =
    stage === CompanyActionEnum.HOME_PAGE ||
    stage === CompanyActionEnum.COMPANY_GROUP_PAGE ||
    stage === CompanyActionEnum.EMPLOYEES_GROUP_PAGE ||
    stage === CompanyActionEnum.SST_GROUP_PAGE ||
    stage === CompanyActionEnum.DOCUMENTS_GROUP_PAGE;
  const isCompanyHome = stage === CompanyActionEnum.HOME_PAGE;
  const hideHomeSummaryCards = !isCompanyHome || summaryCollapsed;
  const showCompanySummaryCardsToggle = isPrimaryCompanyStage;

  return (
    <>
      {showCompanySummaryCardsToggle && (
        <SFlex
          data-navigation-shell-row="true"
          align="center"
          justify="space-between"
          gap={8}
          sx={{ width: '100%', mb: 1, flexWrap: { xs: 'wrap', md: 'nowrap' } }}
        >
          <Box
            sx={{
              flexShrink: 1,
              minWidth: 0,
              maxWidth: '100%',
              ...((isCharacterizationStage ||
                stage === CompanyActionEnum.DOCUMENTS_GROUP_PAGE ||
                stage === CompanyActionEnum.COMPANY_GROUP_PAGE) && {
                width: '100%',
              }),
            }}
          >
            <CompanyWorkspaceContextualNav companyId={company?.id} />
          </Box>
          {isCompanyHome && (
            <>
              <SText
                sx={{
                  color: 'text.primary',
                  fontWeight: 600,
                  fontSize: 20,
                  minWidth: 0,
                  overflowWrap: 'anywhere',
                }}
              >
                {companyName}
              </SText>
              <Box sx={{ flexGrow: 1 }} />
              <SButton
                variant="outlined"
                size="small"
                onClick={() => onStackOpenModal(ModalEnum.REPORT_SELECT)}
                sx={principalBrandButtonSx}
              >
                Baixar Relatórios
              </SButton>
            </>
          )}
        </SFlex>
      )}

      {isCompanyHome && (
        <Box sx={{ mb: 6 }}>
          <RiskEditorSection
            title="Visão geral da empresa"
            expanded={!summaryCollapsed}
            onExpandedChange={(expanded) => setCollapsed(!expanded)}
          >
            {!hideHomeSummaryCards && (
              <CompanyHomeSummaryCards
                pageGroupMemo={pageGroupMemo}
                launchCardsMemo={launchCardsMemo}
                formsLaunchGroup={formsLaunchGroup}
                showFormsLaunchGroup={showFormsLaunchGroup}
                actionPlanLaunchGroup={actionPlanLaunchGroup}
                showActionPlanLaunchGroup={showActionPlanLaunchGroup}
                stage={stage}
                company={company}
                isGroupConsolidated={isGroupConsolidated}
              />
            )}
          </RiskEditorSection>
        </Box>
      )}

      {isCompanyHome && (
        <CompanyHomeOperationalHeader stepsActionsList={stepsActionsList} />
      )}

      {isGroupConsolidated &&
        !isCompanyHome &&
        stage !== pageGroupMemo[0]?.type && (
          <Alert severity="info" sx={{ mt: 2 }}>
            {HOME_GROUP_CONSOLIDATED_STAGE_MESSAGE}
          </Alert>
        )}

      {!isGroupConsolidated &&
        CompanyActionEnum.EMPLOYEES_GROUP_PAGE == stage && <EmployeeStage />}

      {!isGroupConsolidated &&
        CompanyActionEnum.COMPANY_GROUP_PAGE == stage && (
          <CompanyStage {...props} />
        )}

      {!isGroupConsolidated && CompanyActionEnum.SST_GROUP_PAGE == stage && (
        <GhoEditorProvider>
          <CharacterizationStage {...props} />
          <StackModalAddGho
            includeHierarchySelect={false}
            embedInParentProvider
          />
        </GhoEditorProvider>
      )}

      {!isGroupConsolidated &&
        CompanyActionEnum.DOCUMENTS_GROUP_PAGE == stage && (
          <>
            <DocumentsStage {...props} />
            <StackModalViewDocumentModels />
            <ModalEditDocumentModelData />
          </>
        )}

      <StackModalRiskTool />
      {CompanyActionEnum.SST_GROUP_PAGE != stage && (
        <StackModalAddGho includeHierarchySelect={false} />
      )}
      <ModalViewProfessional />
      <ModalSingleInput />
      <StackModalEditEmployee />
      <ModalAddWorkspace />
      <ModalAddExcelEmployees />
      <ModalAddRiskGroup />
      <ModalShowHierarchyTree />
      <ModalSelectWorkspace />
      <ModalSelectCharacterization />
      <ModalSelectCompany />
      <ModalSelectDocPgr />
      <ModalUploadPhoto />
      <ModalAddExam />
      <ModalAddProtocol />
      <ModalViewExam />
      <ModalEditExamRisk />
      <ModalEditProtocolRisk />
      <ModalImportExport />

      <ModalViewUsers />
      <StackModalViewUsers />
      <StackModalViewDocuments />
    </>
  );
};

export default CompanyPage;

export const getServerSideProps = withSSRAuth(async () => {
  return {
    props: {},
  };
});
