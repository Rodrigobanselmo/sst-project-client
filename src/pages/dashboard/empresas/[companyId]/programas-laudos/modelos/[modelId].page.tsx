import { PgrModelBuilderPage } from 'components/organisms/pgrModelBuilder/PgrModelBuilderPage';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
export default PgrModelBuilderPage;
export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
