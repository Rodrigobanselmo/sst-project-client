import { getCompanyPgrBuilderPath } from 'core/constants/company-models-navigation.constants';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
export default function LegacyModelsRedirect() {
  return null;
}
export const getServerSideProps = withSSRAuth(async (context) => ({
  redirect: {
    destination:
      getCompanyPgrBuilderPath(String(context.params?.companyId)) +
      (typeof context.query.tabWorkspaceId === 'string'
        ? `?tabWorkspaceId=${encodeURIComponent(context.query.tabWorkspaceId)}`
        : ''),
    permanent: false,
  },
}));
