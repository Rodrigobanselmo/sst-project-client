import { useRouter } from 'next/router';
import { useNavigationHref } from 'core/hooks/useNavigationHref';
import { RoutesEnum } from 'core/enums/routes.enums';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
import { CertificateManager } from '@v2/features/esocial-certificates/CertificateManager';
export default function CertificateSettingsPage() {
  const router = useRouter();
  const navigationHref = useNavigationHref();
  const section = router.pathname.endsWith('/empresas-envio')
    ? 1
    : router.pathname.endsWith('/atividade')
      ? 2
      : 0;
  const paths = [
    RoutesEnum.ESOCIAL_CERTIFICATES_LIST,
    RoutesEnum.ESOCIAL_CERTIFICATES_BINDINGS,
    RoutesEnum.ESOCIAL_CERTIFICATES_ACTIVITY,
  ];
  return (
    <>
      <SHeaderTag title="Certificados do eSocial" />
      <SContainer>
        <CertificateManager
          section={section}
          onSectionChange={(value) => {
            void router.push(navigationHref(paths[value]));
          }}
        />
      </SContainer>
    </>
  );
}
export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
