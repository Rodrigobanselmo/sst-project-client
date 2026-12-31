import { HoFieldAssessmentsPage } from '@v2/pages/companies/ho-monitoring/ho-field-assessments.page';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';

export default HoFieldAssessmentsPage;

export const getServerSideProps = withSSRAuth(async ({ query }) => {
  const path = Array.isArray(query.fieldPath) ? query.fieldPath.join('/') : '';
  if (
    ![
      'fisicos',
      'quimicos',
      'fisicos/ruido',
      'fisicos/calor',
      'fisicos/vibracoes',
    ].includes(path)
  )
    return { notFound: true };
  return { props: {} };
});
