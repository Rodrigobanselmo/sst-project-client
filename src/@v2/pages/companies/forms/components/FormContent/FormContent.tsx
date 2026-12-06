import { useRouter } from 'next/router';
import { FormApplicationTable } from './components/FormApplicationTable/FormApplicationTable';
import { FormModelTable } from './components/FormModelTable/FormModelTable';
import { FORM_TAB_ENUM } from '@v2/constants/pages/routes';
import { PreliminaryLibraryContent } from './components/PreliminaryLibraryContent/PreliminaryLibraryContent';

import { FormStructuresContent } from './components/FormStructuresContent/FormStructuresContent';

export const FormContent = ({ companyId }: { companyId: string }) => {
  const { query } = useRouter();
  switch (query.formTab) {
    case FORM_TAB_ENUM.MODEL:
      return <FormModelTable companyId={companyId} />;
    case FORM_TAB_ENUM.PRELIMINARY_LIBRARY:
      return <PreliminaryLibraryContent companyId={companyId} />;
    case FORM_TAB_ENUM.STRUCTURES:
      return <FormStructuresContent companyId={companyId} />;
    default:
      return <FormApplicationTable companyId={companyId} />;
  }
};
