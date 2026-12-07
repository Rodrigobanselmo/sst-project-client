import { Wizard } from 'react-use-wizard';

import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import SWizardBox from 'components/atoms/SWizardBox';
import WizardTabs from 'components/organisms/main/Wizard/components/WizardTabs/WizardTabs';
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
      <Wizard
        header={
          <WizardTabs
            shadow
            onUrl
            active={query.active ? Number(query.active) : 0}
            options={[
              {
                label: 'Empresas',
                // icon: <BusinessTwoToneIcon />,
                // iconPosition: 'start',
              },
              {
                label: 'Grupo Empresarial',
                // icon: <SCompanyGroupIcon />,
                // iconPosition: 'start',
              },
            ]}
          />
        }
      >
        <SWizardBox
          sx={{
            px: 0,
            py: 10,
            backgroundColor: 'transparent',
            boxShadow: 'none',
          }}
        >
          <CompaniesTable hideTitle stickyHeader />
        </SWizardBox>
        <SWizardBox
          sx={{
            px: 0,
            py: 10,
            backgroundColor: 'transparent',
            boxShadow: 'none',
          }}
        >
          <CompanyGroupsTable hideTitle />
        </SWizardBox>
      </Wizard>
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
