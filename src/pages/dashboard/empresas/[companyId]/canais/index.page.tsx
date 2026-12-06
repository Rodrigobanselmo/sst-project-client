import { CommunicationChannelsPage } from '@v2/pages/companies/communication-channels/channels.page';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
export default CommunicationChannelsPage;
export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
