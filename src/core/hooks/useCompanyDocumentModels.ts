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
  establishmentProfile?: 'THIRD_PARTY' | 'BOTH' | null;
};
export function useCompanyDocumentModels(
  companyId: string,
  enabled = true,
  modelScope: 'company' | 'system' = 'company',
) {
  return useQuery(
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
}
