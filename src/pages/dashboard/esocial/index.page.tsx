import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
import { EsocialPortfolio } from '@v2/features/sst-operational/EsocialPortfolio';

export default function EsocialPortfolioPage() {
  const { companyId } = useGetCompanyId();
  return (
    <>
      <SHeaderTag title="eSocial · Empresas atendidas" />
      <SContainer>
        <CompanyWorkspaceContextualNavBar companyId={companyId} />
        <EsocialPortfolio />
      </SContainer>
    </>
  );
}
export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
