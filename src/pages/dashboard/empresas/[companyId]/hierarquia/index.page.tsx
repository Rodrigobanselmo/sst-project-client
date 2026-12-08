import { SContainer } from 'components/atoms/SContainer';
import { CompanyWorkspaceContextualNav } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNav';
import { Alert, Box, Button, CircularProgress, Stack } from '@mui/material';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import OrgTreeComponent from 'components/organisms/main/Tree/OrgTree';
import { ModalEditCard } from 'components/organisms/main/Tree/OrgTree/components/ModalEditCard';
import { ModalCopyHierarchyBranch } from 'components/organisms/main/Tree/OrgTree/components/ModalCopyHierarchyBranch';
import { useHierarchyDeepLink } from 'components/organisms/main/Tree/OrgTree/hooks/useHierarchyDeepLink';
import { useHierarchyTreeLoad } from 'components/organisms/main/Tree/OrgTree/hooks/useHierarchyTreeLoad';
import { ModalAddEpi } from 'components/organisms/modals/ModalAddEpi';
import { ModalAddGenerateSource } from 'components/organisms/modals/ModalAddGenerateSource';
import { ModalAddGho } from 'components/organisms/modals/ModalAddGHO';
import { ModalAddProbability } from 'components/organisms/modals/ModalAddProbability';
import { ModalAddQuantity } from 'components/organisms/modals/ModalAddQuantity';
import { ModalAddRecMed } from 'components/organisms/modals/ModalAddRecMed';
import { ModalAddRisk } from 'components/organisms/modals/ModalAddRisk';
import { ModalAutomateSubOffice } from 'components/organisms/modals/ModalAutomateSubOffice';
import { StackModalEditEmployee } from 'components/organisms/modals/ModalEditEmployee/ModalEditEmployee';
import { ModalEditEpiData } from 'components/organisms/modals/ModalEditEpiRiskData';
import { ModalEditExamRiskData } from 'components/organisms/modals/ModalEditExamRiskData/ModalEditExamRiskData';
import { ModalEditEngRiskData } from 'components/organisms/modals/ModalEditMedRiskData';
import { ModalExcelHierarchies } from 'components/organisms/modals/ModalExcelHierarchies';
import { ModalRiskTool } from 'components/organisms/modals/ModalRiskTool';
import { ModalSelectCharacterization } from 'components/organisms/modals/ModalSelectCharacterization';
import { ModalSelectCompany } from 'components/organisms/modals/ModalSelectCompany';
import { ModalSelectDocPgr } from 'components/organisms/modals/ModalSelectDocPgr';
import { ModalSelectGho } from 'components/organisms/modals/ModalSelectGho';
import { ModalSelectHierarchy } from 'components/organisms/modals/ModalSelectHierarchy';
import { ModalSelectWorkspace } from 'components/organisms/modals/ModalSelectWorkspace';
import { ModalSingleInput } from 'components/organisms/modals/ModalSingleInput';
import { ModalUploadPhoto } from 'components/organisms/modals/ModalUploadPhoto';
import { NextPage } from 'next';
import { STFlexContainer } from 'pages/dashboard/checklist/index.styles';

import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
import { ModalAddActivity } from 'components/organisms/modals/ModalAddActivity';
import { ModalAddCharacterization } from 'components/organisms/modals/ModalAddCharacterization';

const Hierarchy: NextPage = () => {
  const {
    hierarchies,
    company,
    gho,
    isLoading,
    isError,
    isEmpty,
    refetchHierarchies,
  } = useHierarchyTreeLoad();

  const treeReady = Boolean(
    company && gho && hierarchies && !isLoading && !isError,
  );
  const { missingNodeMessage } = useHierarchyDeepLink(treeReady);

  if (isLoading) {
    return (
      <>
        <SHeaderTag title={'Organograma'} />
        <Stack alignItems="center" justifyContent="center" sx={{ py: 12 }}>
          <CircularProgress size={36} />
          <Box sx={{ mt: 2 }}>Carregando estrutura organizacional…</Box>
        </Stack>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <SHeaderTag title={'Organograma'} />
        <Stack spacing={2} sx={{ p: 4, maxWidth: 560 }}>
          <Alert severity="error">
            Não foi possível carregar a estrutura organizacional.
          </Alert>
          <Button
            variant="contained"
            onClick={() => {
              void refetchHierarchies?.();
            }}
          >
            Tentar novamente
          </Button>
        </Stack>
      </>
    );
  }

  if (!company) {
    return (
      <>
        <SHeaderTag title={'Organograma'} />
        <Alert severity="warning" sx={{ m: 4 }}>
          Empresa não disponível para carregar a estrutura organizacional.
        </Alert>
      </>
    );
  }

  return (
    <>
      <SHeaderTag title={'Organograma'} />
      <SContainer sx={{ pb: 3 }}>
        <CompanyWorkspaceContextualNav />
      </SContainer>
      {isEmpty ? (
        <Alert severity="info" sx={{ m: 2 }}>
          Nenhuma estrutura organizacional cadastrada neste estabelecimento.
        </Alert>
      ) : null}
      {missingNodeMessage ? (
        <Alert severity="warning" sx={{ m: 2 }}>
          {missingNodeMessage}
        </Alert>
      ) : null}
      <STFlexContainer>
        <OrgTreeComponent horizontal />
        <ModalAddRisk />
        <ModalAddGho />
        <ModalAddGenerateSource />
        <ModalAddRecMed />
        <ModalAddEpi />
        <ModalAddProbability />
        <ModalAddQuantity />
        <ModalAddActivity />
        <ModalExcelHierarchies />

        <ModalEditCard />
        <ModalCopyHierarchyBranch />
        <ModalRiskTool />
        <StackModalEditEmployee />
        <ModalSelectWorkspace />
        <ModalSelectCompany />
        <ModalSelectCharacterization />
        <ModalSelectHierarchy />
        <ModalSelectGho />
        <ModalSelectDocPgr />
        <ModalSingleInput />
        <ModalUploadPhoto />
        <ModalEditEpiData />
        <ModalEditEngRiskData />
        <ModalEditExamRiskData />
        <ModalAutomateSubOffice />
        <ModalAddCharacterization />
      </STFlexContainer>
    </>
  );
};

export default Hierarchy;

export const getServerSideProps = withSSRAuth(async () => {
  return {
    props: {},
  };
});
