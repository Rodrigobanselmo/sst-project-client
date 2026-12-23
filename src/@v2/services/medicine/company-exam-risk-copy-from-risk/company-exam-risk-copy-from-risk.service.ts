import { CompanyExamRiskCopyFromRiskRoutes } from '@v2/constants/routes/company-exam-risk-copy-from-risk.routes';
import { api } from 'core/services/apiClient';

import type {
  IExamRiskCopyFromRiskParams,
  IExamRiskCopyFromRiskResponse,
} from './company-exam-risk-copy-from-risk.types';

export async function copyExamRiskFromRisk(
  params: IExamRiskCopyFromRiskParams,
): Promise<IExamRiskCopyFromRiskResponse> {
  const { companyId, ...body } = params;
  const response = await api.post<IExamRiskCopyFromRiskResponse>(
    CompanyExamRiskCopyFromRiskRoutes.EXECUTE(companyId),
    body,
  );
  return response.data;
}

export type ExamRiskCopySource = {
  id: string; name: string; type: string; examCount: number;
  libraryCount: number; companyCount: number; reason: string;
};
export async function fetchExamRiskCopySources(companyId: string, targetRiskId: string, libraryOnly: boolean, allEligible = false): Promise<ExamRiskCopySource[]> {
  const response = await api.post<ExamRiskCopySource[]>(`${CompanyExamRiskCopyFromRiskRoutes.EXECUTE(companyId)}/sources`, { targetRiskId, libraryOnly, allEligible });
  return response.data;
}
