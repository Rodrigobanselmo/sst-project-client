import { useDocumentModelAvailability } from './useDocumentModelAvailability';
import { useTabWorkspaceId } from './useTabWorkspaceId';
import { IDocumentModel } from 'core/interfaces/api/IDocumentModel';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { DocumentModelClassificationEnum } from 'project/enum/document-model-classification.enum';
import { useQuery } from 'react-query';
import { api } from 'core/services/apiClient';
export type CompanyDocumentModel = {
  id: number;
  name: string;
  type: string;
  status: string;
  updatedAt: string;
  workspaceId?: string;
  companyId?: string;
  system?: boolean;
  classifications?: DocumentModelClassificationEnum[];
  contentMetadata?: IDocumentModel['contentMetadata'];
  disabledReason?: string;
  establishmentProfile?: 'THIRD_PARTY' | 'BOTH' | null;
};
export function useCompanyDocumentModels(
  companyId: string,
  enabled = true,
  modelScope: 'company' | 'system' = 'company',
) {
  const { workspaceId } = useTabWorkspaceId();
  const availability = useDocumentModelAvailability(companyId, workspaceId || undefined, enabled);
  const query = useQuery(
    ['company-document-models', companyId, modelScope],
    async () =>
      (
        await api.get<CompanyDocumentModel[]>(
          `/pgr-model-builder/${companyId}/company-models`,
          { params: { modelScope } },
        )
      ).data,
    {
      enabled: !!companyId && enabled,
      staleTime: 0,
      refetchOnWindowFocus: false,
      retry: false,
    },
  );
  return { ...query, getClassificationDisabledReason: availability.getClassificationDisabledReason, data: query.data?.map((model) => ({ ...model, disabledReason:
    model.workspaceId && workspaceId && model.workspaceId !== workspaceId
      ? 'Este modelo está vinculado a outro estabelecimento.'
      : availability.getDisabledReason({ ...model, type: model.type as DocumentTypeEnum }),
  })) };
}
