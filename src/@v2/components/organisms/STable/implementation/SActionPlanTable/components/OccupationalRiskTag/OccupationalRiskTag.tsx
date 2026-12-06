import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import { useSystemRiskMatrixPresentation } from '@v2/services/security/risk-matrix/hooks/useSystemRiskMatrixPresentation';
import { resolveActionPlanRiskAppearance } from '../../helpers/resolve-action-plan-risk-appearance';
import { OccupationalRiskTagProps } from './OccupationalRiskTag.types';

export const OccupationalRiskTag = (props: OccupationalRiskTagProps) => {
  const presentation = useSystemRiskMatrixPresentation();
  const colors = resolveActionPlanRiskAppearance(props, presentation);
  return (
    <SFlex
      width="100%"
      borderRadius="999px"
      center
      bgcolor={colors.bgcolor}
      p="1px 2px"
      border="1px solid"
      borderColor={colors.borderColor}
    >
      <SText fontWeight="500" color={colors.color} fontSize={12}>
        {colors.label}
      </SText>
    </SFlex>
  );
};
