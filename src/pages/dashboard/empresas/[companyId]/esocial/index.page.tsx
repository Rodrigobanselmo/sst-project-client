import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
import { EsocialOverview } from '@v2/features/sst-operational/EsocialOverview';
import { Box } from '@mui/material';
import Link from 'next/link';
import { ESOCIAL_EVENT_PAGES } from 'core/constants/esocial-navigation.constants';
export default function EsocialPage() {
  const { companyId, router } = useGetCompanyId();
  const event = ESOCIAL_EVENT_PAGES.find(
    (item) => item.id === router.query.event,
  );
  const initialEnvironment = router.query.environment === '1' ? 1 : 2;
  return (
    <>
      <SHeaderTag
        title={event ? `${event.label} — eSocial SST` : 'eSocial SST'}
      />
      <SContainer>
        <CompanyWorkspaceContextualNavBar companyId={companyId} />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            flexWrap: 'wrap',
            gap: '16px',
            p: 8,
          }}
        >
          <SActionButton
            component={Link}
            href={`/dashboard/empresas/${companyId}/esocial/certificados`}
          >
            Gerenciar certificados
          </SActionButton>
        </Box>
        {companyId && (
          <EsocialOverview
            key={companyId}
            companyId={companyId}
            initialEnvironment={initialEnvironment}
          />
        )}
      </SContainer>
    </>
  );
}
export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
