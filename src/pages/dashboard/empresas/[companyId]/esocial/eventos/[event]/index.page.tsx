export { default } from '../../index.page';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
import { ESOCIAL_EVENT_PAGES } from 'core/constants/esocial-navigation.constants';
export const getServerSideProps = withSSRAuth(async (context) => {
  if (!ESOCIAL_EVENT_PAGES.some((event) => event.id === context.params?.event))
    return { notFound: true };
  return { props: {} };
});
