import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';

import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import { useRouter } from 'next/router';
import { DocumentControlView } from './components/DocumentControlView/DocumentControlView';

export const DocumentViewPage = () => {
  const router = useRouter();
  const companyId = router.query.companyId as string;
  const documentControlId = Number(router.query.id);

  return (
    <>
      <SHeaderTag title={'Documento'} />
      <SContainer>
        <CompanyWorkspaceContextualNavBar companyId={companyId} />
        <DocumentControlView
          companyId={companyId}
          documentControlId={documentControlId}
        />
      </SContainer>
    </>
  );
};
