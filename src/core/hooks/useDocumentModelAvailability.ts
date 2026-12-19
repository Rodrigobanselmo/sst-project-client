import { useQuery } from 'react-query';
import { browseAllDocumentApplications } from '@v2/components/organisms/forms/FormApplicationBrowseAutocomplete/form-application-options.service';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { IDocumentModel } from 'core/interfaces/api/IDocumentModel';
import { DocumentModelClassificationEnum as C } from 'project/enum/document-model-classification.enum';
import { documentModelApplicationDisabledReason, documentModelEstablishmentDisabledReason } from 'components/organisms/modals/ModalAddDocVersion/helpers/document-application-policy';

type Model = Pick<IDocumentModel, 'type' | 'classifications' | 'contentMetadata'>;
export function useDocumentModelAvailability(companyId: string, workspaceId?: string, enabled = true) {
  const company = useQueryCompany(enabled ? companyId : null);
  const applications = useQuery(['document-model-available-applications', companyId, workspaceId], () => browseAllDocumentApplications(companyId, workspaceId), {
    enabled: enabled && !!companyId && !!workspaceId, staleTime: 0, refetchOnMount: true, retry: false,
  });
  const status = applications.isError ? 'error' : applications.isLoading || applications.isFetching ? 'loading' : 'ready';
  const getDisabledReason = (model: Model) => {
    if (company.isLoading) return 'Consultando os estabelecimentos da empresa…';
    if (company.isError) return 'Não foi possível verificar os estabelecimentos. Tente novamente.';
    const workspaces = (company.data?.workspace || []).filter((item) => item.status === 'ACTIVE');
    const workspace = workspaces.find((item) => item.id === workspaceId);
    if (workspaceId && !workspace) return 'Estabelecimento indisponível nesta empresa.';
    if (workspace) {
      const reason = documentModelEstablishmentDisabledReason(model, workspace.isOwner);
      if (reason) return reason;
    } else if (model.contentMetadata?.establishmentProfile !== 'BOTH') {
      const tags = model.classifications || [];
      if ((model.contentMetadata?.establishmentProfile === 'THIRD_PARTY' || tags.includes(C.TERCEIROS)) && !workspaces.some((item) => !item.isOwner))
        return 'Esta empresa não possui estabelecimento de terceiros ativo para este modelo.';
      if (tags.includes(C.ESTABELECIMENTO_PROPRIO) && !workspaces.some((item) => item.isOwner))
        return 'Esta empresa não possui estabelecimento próprio ativo para este modelo.';
    }
    return documentModelApplicationDisabledReason(model, applications.data || [], status);
  };
  const getClassificationDisabledReason = (tag: C, type: DocumentTypeEnum) => {
    if (![C.COM_FRPS, C.COPSOQ_III, C.NAO_COPSOQ_III, C.TERCEIROS, C.ESTABELECIMENTO_PROPRIO].includes(tag)) return undefined;
    return getDisabledReason({ type, classifications: tag === C.NAO_COPSOQ_III ? [C.COM_FRPS, tag] : [tag] });
  };
  return { getDisabledReason, getClassificationDisabledReason, applications, status };
}
