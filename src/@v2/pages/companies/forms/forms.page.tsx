import { FormsNavigation } from './components/FormsNavigation';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { FORM_TAB_ENUM } from '@v2/constants/pages/routes';

import { useRouter } from 'next/router';
import { FormContent } from './components/FormContent/FormContent';

export const FormsPage = () => {
  const router = useRouter();
  const companyId = router.query.companyId as string;

  const activeTab =
    typeof router.query.formTab === 'string'
      ? router.query.formTab
      : FORM_TAB_ENUM.APPLIED;

  return (
    <>
      <SHeaderTag title={'Formulários'} />
      <SContainer>
        {![
          FORM_TAB_ENUM.PRELIMINARY_LIBRARY,
          FORM_TAB_ENUM.STRUCTURES,
        ].includes(activeTab) && (
          <FormsNavigation companyId={companyId} activeTab={activeTab} />
        )}
        <FormContent companyId={companyId} />
      </SContainer>
    </>
  );
};
