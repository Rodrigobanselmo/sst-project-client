import { requiresZeroExposureHold } from '../zero-exposure-hold';
import { matrixRiskMap } from 'core/constants/maps/matriz-risk.constant';
import { isActiveRecommendation } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/utils/calculateSuggestedResidualProbability.util';
import { resolveDisplayedOccupationalRisk, resolveDisplayedResidualOccupationalRisk } from '../helpers/matriz';
import { sortNumber } from './number.sort';
import { sortString } from './string.sort';

export const sortFilter = function (
  a: any,
  b: any,
  order?: string,
  field?: string,
) {
  if (!field) return 0;
  if (field === 'occupationalRisk' || field === 'residualRisk') {
    if (order !== 'asc' && order !== 'desc') return 0;
    const level = (row: any): number | null => {
      const severity = row.riskFactor?.severity ?? row.risk?.severity ?? row.evaluatedSeverity;
      const currentRisk = requiresZeroExposureHold(row.riskFactor ?? row.risk, row)
        ? matrixRiskMap[6]
        : resolveDisplayedOccupationalRisk({ ...row, severity });
      const risk = field === 'residualRisk'
        ? resolveDisplayedResidualOccupationalRisk({
            ...row, severity, currentRisk,
            hasRecommendations: Array.isArray(row.recs) ? row.recs.some(isActiveRecommendation) : !!row.recs,
          })
        : currentRisk;
      return risk?.level ? risk.level : null;
    };
    const left = level(a);
    const right = level(b);
    // Incomplete evaluations stay last in either direction.
    if (left == null) return right == null ? 0 : 1;
    if (right == null) return -1;
    return order === 'asc' ? left - right : right - left;
  }
  const arrayA = field ? a[field] : a;
  const arrayB = field ? b[field] : b;

  if (Array.isArray(arrayA) || Array.isArray(arrayB)) {
    if (order === 'desc') {
      //* is inverted asc with desc
      return sortString(
        ((arrayA || [])[0] ? arrayA[0]?.name || '' : 'ZZZ') || 'ZZZ',
        ((arrayB || [])[0] ? arrayB[0]?.name || '' : 'ZZZ') || 'ZZZ',
      );
    }
    // return sortNumber(arrayA.length || 0, arrayB.length || 0);
    if (order === 'asc') {
      //* is inverted asc with desc
      return sortString(
        ((arrayB || [])[0] ? arrayB[0]?.name || '' : '000') || '000',
        ((arrayA || [])[0] ? arrayA[0]?.name || '' : '000') || '000',
      );
    }
    // return sortNumber(arrayB.length || 0, arrayA.length || 0);
  }

  if (order === 'asc') {
    return typeof arrayA === 'number' || typeof arrayB === 'number'
      ? sortNumber(arrayA || 10000, arrayB || 10000)
      : sortString(arrayA || 'ZZZ', arrayB || 'ZZZ');
  }

  if (order === 'desc') {
    return typeof arrayA === 'number' || typeof arrayB === 'number'
      ? sortNumber(arrayB || 0, arrayA || 0)
      : sortString(arrayB || '000', arrayA || '000');
  }
  return 0;
};
