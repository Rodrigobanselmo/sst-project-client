import { createContext, useContext, useEffect } from 'react';
import type { ICompanyExamRiskCoverageItem } from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage.types';
export const ExamRiskLoadedDetailsContext = createContext<((riskId: string, data?: ICompanyExamRiskCoverageItem) => void) | null>(null);
export function useRegisterExamRiskDetail(riskId: string, data?: ICompanyExamRiskCoverageItem) {
  const register = useContext(ExamRiskLoadedDetailsContext);
  useEffect(() => {
    register?.(riskId, data);
    return () => register?.(riskId);
  }, [register, riskId, data]);
}
