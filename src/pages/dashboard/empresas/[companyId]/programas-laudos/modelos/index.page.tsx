import { ModalEditDocumentModelData } from 'components/organisms/modals/ModalEditDocumentModel/ModalEditDocumentModel';
import { useAccess } from 'core/hooks/useAccess';
import {
  resolveModelScope,
  withModelScope,
} from 'core/constants/company-models-navigation.constants';
import { DocumentModelsTable } from 'components/organisms/pgrModelBuilder/DocumentModelsTable';
import { resolveDocumentModelType } from 'core/constants/company-models-navigation.constants';
import { Box } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SContainer } from 'components/atoms/SContainer';
import SText from 'components/atoms/SText';
import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import {
  CompanyDocumentModel,
  useCompanyDocumentModels,
} from 'core/hooks/useCompanyDocumentModels';
import {
  getCompanyModelPath,
  getCompanyPgrBuilderPath,
} from 'core/constants/company-models-navigation.constants';
import { useNavigationHref } from 'core/hooks/useNavigationHref';
import { useModal } from 'core/hooks/useModal';
import { ModalEnum } from 'core/enums/modal.enums';
import { withSSRAuth } from 'core/utils/auth/withSSRAuth';
import { useRouter } from 'next/router';
export default function CompanyModelsPage() {
  const router = useRouter();
  const companyId =
    typeof router.query.companyId === 'string' ? router.query.companyId : '';
  const href = useNavigationHref(companyId);
  const { isMaster } = useAccess();
  const scope = resolveModelScope(router.query.modelScope);
  const models = useCompanyDocumentModels(
    companyId,
    scope !== 'system' || isMaster,
    scope,
  );
  const { onStackOpenModal } = useModal();
  const type = resolveDocumentModelType(router.query.modelType).id;
  function open(item: CompanyDocumentModel) {
    if (item.disabledReason) return;
    if (item.status === 'ACTIVE') {
      void router.push(
        item.workspaceId
          ? withModelScope(
              `${getCompanyModelPath(companyId, item.id)}?tabWorkspaceId=${encodeURIComponent(item.workspaceId)}`,
              scope,
            )
          : href(
              withModelScope(getCompanyModelPath(companyId, item.id), scope),
            ),
      );
    } else {
      onStackOpenModal(ModalEnum.DOCUMENT_MODEL_EDIT_DATA, {
        id: item.id,
        companyId: item.system ? item.companyId : companyId,
        type: item.type,
      });
    }
  }
  return (
    <SContainer>
      <CompanyWorkspaceContextualNavBar companyId={companyId} />
      <ModalEditDocumentModelData />
      {scope === 'system' && !isMaster ? (
        <SText>Acesso exclusivo de MASTER.</SText>
      ) : models.isError ? (
        <Box>
          <SText color="error.main">
            Não foi possível carregar os modelos.
          </SText>
          <SActionButton onClick={() => models.refetch()}>
            Tentar novamente
          </SActionButton>
        </Box>
      ) : (
        <DocumentModelsTable
          key={type}
          models={models.data || []}
          getClassificationDisabledReason={models.getClassificationDisabledReason}
          type={type}
          isLoading={models.isLoading}
          onOpen={open}
          onCreate={
            scope === 'system'
              ? undefined
              : () =>
                  type === 'PGR'
                    ? void router.push(
                        href(getCompanyPgrBuilderPath(companyId)),
                      )
                    : onStackOpenModal(ModalEnum.DOCUMENT_MODEL_EDIT_DATA, {
                        companyId,
                        type,
                      })
          }
        />
      )}
    </SContainer>
  );
}
export const getServerSideProps = withSSRAuth(async () => ({ props: {} }));
