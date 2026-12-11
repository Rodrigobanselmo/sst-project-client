import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import { useRouter } from 'next/router';

import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import SWizardBox from 'components/atoms/SWizardBox';
import { ModalAddExam } from 'components/organisms/modals/ModalAddExam/ModalAddExam';
import { ModalEditExamRisk } from 'components/organisms/modals/ModalEditExamRisk/ModalEditExamRisk';
import { ModalEditProtocolRisk } from 'components/organisms/modals/ModalEditProtocolRisk/ModalEditProtocolRisk';
import { ExamsRiskTable } from 'components/organisms/tables/ExamsRiskTable/ExamsRiskTable';
import { ExamsTable } from 'components/organisms/tables/ExamsTable/ExamsTable';
import { NextPage } from 'next';

import { withSSRAuth } from 'core/utils/auth/withSSRAuth';

const ExamsPage: NextPage = () => {
  const router = useRouter();
  const active = String(router.query.active) === '1' ? 1 : 0;
  return (
    <>
      <SHeaderTag title={'Exames'} />
      <SContainer>
        <CompanyWorkspaceContextualNavBar />
        <SWizardBox
          sx={{
            px: 0,
            py: 6,
            backgroundColor: 'transparent',
            boxShadow: 'none',
            '& .MuiPaginationItem-root': {
              borderRadius: '50%',
              width: 32,
              minWidth: '32px',
              height: 32,
              minHeight: '32px',
              p: 0,
            },
            '& [data-pagination-item]': {
              borderRadius: '50%',
              width: '32px',
              minWidth: '32px',
              height: '32px',
              minHeight: '32px',
              maxHeight: '32px',
              p: 0,
            },
          }}
        >
          {router.isReady &&
            (active === 1 ? (
              <ExamsRiskTable
                polished
                hideTitle
                enableBulkActions
                showPcmsoStatus
              />
            ) : (
              <ExamsTable polished />
            ))}
        </SWizardBox>
        <ModalAddExam />
        <ModalEditExamRisk />
        <ModalEditProtocolRisk />
      </SContainer>
    </>
  );
};

export default ExamsPage;

export const getServerSideProps = withSSRAuth(async () => {
  return {
    props: {},
  };
});
