import { resolveCompaniesPage } from 'core/constants/companies-navigation.constants';

import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import SWizardBox from 'components/atoms/SWizardBox';
import { ModalAddCompanyGroup } from 'components/organisms/modals/ModalAddCompanyGroup/ModalAddCompanyGroup';
import { CompaniesTable } from 'components/organisms/tables/CompaniesTable';
import { CompanyGroupsTable } from 'components/organisms/tables/CompanyGroupsTable ';
import { NextPage } from 'next';

import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
import { useRouter } from 'next/router';

export const CompaniesWizard = () => {
  const { query } = useRouter();
  return (
    <>
      <SWizardBox
        sx={{
          px: 0,
          py: 10,
          backgroundColor: 'transparent',
          boxShadow: 'none',
        }}
      >
        {resolveCompaniesPage(query.active).id === 'groups' ? (
          <CompanyGroupsTable hideTitle />
        ) : (
          <CompaniesTable hideTitle stickyHeader />
        )}
      </SWizardBox>
      <ModalAddCompanyGroup />
    </>
  );
};

const Companies: NextPage = () => {
  return (
    <>
      <SHeaderTag title={'Empresas'} />
      <SContainer>
        <CompaniesWizard />
      </SContainer>
    </>
  );
};

export default Companies;

export const getServerSideProps = withSSRAuth(async () => {
  return {
    props: {},
  };
});
