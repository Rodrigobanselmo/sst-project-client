import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { ModalAddAccessGroup } from 'components/organisms/modals/ModalAddAccessGroup';
import { ModalAddUsers } from 'components/organisms/modals/ModalAddUsers';
import { ModalSelectAccessGroups } from 'components/organisms/modals/ModalSelectAccessGroup';
import { AccessGroupsTable } from 'components/organisms/tables/AccessGroupsTable';
import { UsersTable } from 'components/organisms/tables/UsersTable';
import { UsersHistorysTable } from 'components/organisms/tables/UsersHistoryTable';
import { teamSurfaceSx } from 'components/organisms/tables/UsersTable/team-presentation.styles';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';

const Team: NextPage = () => {
  const { pathname } = useRouter();
  const isGroups = pathname.endsWith('/grupos');
  const isHistory = pathname.endsWith('/historico');
  const title = isGroups
    ? 'Grupo de permissões'
    : isHistory
      ? 'Histórico de login'
      : 'Usuários';
  return (
    <>
      <SHeaderTag title={title} />
      <SContainer sx={teamSurfaceSx}>
        {isGroups ? (
          <AccessGroupsTable hideTitle />
        ) : isHistory ? (
          <UsersHistorysTable hideTitle />
        ) : (
          <UsersTable hideTitle />
        )}
        <ModalAddUsers />
        <ModalSelectAccessGroups />
        <ModalAddAccessGroup />
      </SContainer>
    </>
  );
};
export default Team;
export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
