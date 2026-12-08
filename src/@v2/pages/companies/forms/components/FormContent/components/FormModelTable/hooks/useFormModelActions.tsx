import { PageRoutes } from '@v2/constants/pages/routes';
import { useAppRouter } from '@v2/hooks/useAppRouter';
import { useModal } from '@v2/hooks/useModal';

export const useFormModelActions = ({ companyId }: { companyId: string }) => {
  const router = useAppRouter();
  const workspace = router.params.tabWorkspaceId
    ? `?tabWorkspaceId=${encodeURIComponent(router.params.tabWorkspaceId)}`
    : '';

  const onFormModelAdd = () => {
    router.push(PageRoutes.FORMS.FORMS_MODEL.ADD + workspace, {
      pathParams: { companyId },
    });
  };

  const onFormModelClick = (id: string) => {
    router.push(PageRoutes.FORMS.FORMS_MODEL.EDIT + workspace, {
      pathParams: { companyId, id },
    });
  };

  return {
    onFormModelAdd,
    onFormModelClick,
  };
};
