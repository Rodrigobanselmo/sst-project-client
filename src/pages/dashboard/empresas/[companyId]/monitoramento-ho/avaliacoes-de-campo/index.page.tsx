import { HoFieldAssessmentsPage } from '@v2/pages/companies/ho-monitoring/ho-field-assessments.page';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';

export default HoFieldAssessmentsPage;

export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
