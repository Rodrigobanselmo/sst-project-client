import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';

import { useRouter } from 'next/router';
import { DocumentsContent } from './components/DocumentControlContent/DocumentControlContent';

export const DocumentsPage = () => {
  const router = useRouter();
  const companyId = router.query.companyId as string;

  return (
    <>
      <SHeaderTag title={'Acervo Técnico'} />
      <SContainer>
        <CompanyWorkspaceContextualNavBar companyId={companyId} />
        <DocumentsContent companyId={companyId} />
      </SContainer>
    </>
  );
};
