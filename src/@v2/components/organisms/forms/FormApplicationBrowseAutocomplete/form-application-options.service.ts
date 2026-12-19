import { bindUrlParams } from '@v2/utils/bind-ul-params';
import { FormRoutes } from '@v2/constants/routes/forms.routes';
import { api } from 'core/services/apiClient';
import { FormTypeEnum } from '@v2/models/form/enums/form-type.enum';

export type FormApplicationOptions = {
  results: Array<{
    id: string;
    name: string;
    method?: 'COPSOQ_III' | 'OTHER';
    status?: string;
    documentEligible?: boolean;
    form: { id: string; name: string; type: FormTypeEnum };
  }>;
  pagination: { page: number; limit: number; total: number };
};

export async function browseFormApplicationOptions(params: {
  companyId: string;
  workspaceId?: string;
  search?: string;
  applicationId?: string;
  page?: number;
}) {
  const { companyId, ...filters } = params;
  const response = await api.get<FormApplicationOptions>(
    bindUrlParams({
      path: FormRoutes.FORM_APPLICATION.PATH,
      pathParams: { companyId },
      queryParams: {
        view: 'options',
        page: 1,
        limit: 50,
        types: [FormTypeEnum.PSYCHOSOCIAL],
        ...filters,
      },
    }),
  );
  return response.data;
}

/** Availability must not depend on the search text or the first 50 applications. */
export async function browseAllDocumentApplications(
  companyId: string,
  workspaceId?: string,
): Promise<FormApplicationOptions['results']> {
  const applications: FormApplicationOptions['results'] = [];
  let page = 1;
  while (true) {
    const result = await browseFormApplicationOptions({ companyId, workspaceId, page });
    applications.push(...result.results);
    if (applications.length >= result.pagination.total) return applications;
    if (!result.results.length)
      throw new Error('Lista de aplicações incompleta');
    page += 1;
  }
}
