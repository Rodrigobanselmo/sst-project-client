import { useAccess } from 'core/hooks/useAccess';
import { resolveModelScope } from 'core/constants/company-models-navigation.constants';
import SText from 'components/atoms/SText';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { OsForm } from 'components/organisms/forms/OsForm';
import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';

const Page: NextPage = () => {
  const router = useRouter();
  const { isMaster } = useAccess();
  const system = resolveModelScope(router.query.modelScope) === 'system';
  const companyId = String(router.query.companyId || '');
  return (
    <>
      <SHeaderTag title="Modelo de Ordem de Serviço" />
      <SContainer>
        <CompanyWorkspaceContextualNavBar companyId={companyId} />
        {system && !isMaster ? (
          <SText>Acesso exclusivo de MASTER.</SText>
        ) : (
          <OsForm mt={6} />
        )}
      </SContainer>
    </>
  );
};
export default Page;
export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
