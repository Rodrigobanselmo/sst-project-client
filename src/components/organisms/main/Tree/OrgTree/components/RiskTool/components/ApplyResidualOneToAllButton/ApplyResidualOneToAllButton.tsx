import DoneAllIcon from '@mui/icons-material/DoneAll';
import { FC } from 'react';

import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import STooltip from 'components/atoms/STooltip';
import { selectRisk } from 'store/reducers/hierarchy/riskAddSlice';

import { useAppSelector } from 'core/hooks/useAppSelector';

import { useApplyResidualOneToAll } from '../../hooks/useApplyResidualOneToAll';
import { ViewTypeEnum } from '../../utils/view-risk-type.constant';

type Props = {
  riskGroupId: string;
  viewType: ViewTypeEnum;
  command?: boolean;
};

export const ApplyResidualOneToAllButton: FC<Props> = ({
  riskGroupId,
  viewType,
  command = false,
}) => {
  const risk = useAppSelector(selectRisk);
  const { eligibleCount, isApplying, openConfirmAndApply } =
    useApplyResidualOneToAll(riskGroupId);

  if (viewType !== ViewTypeEnum.SIMPLE_BY_RISK || !risk?.id) {
    return null;
  }

  const disabled = eligibleCount === 0 || isApplying;
  const tooltip =
    eligibleCount === 0
      ? 'Nenhum vínculo elegível (probabilidade real definida, com recomendações e residual diferente de 1).'
      : `Aplicar probabilidade residual 1 em ${eligibleCount} vínculo(s) elegível(is).`;

  return (
    <STooltip title={tooltip}>
      <span>
        <SActionButton
          appearance={command ? 'command' : 'glass'}
          startIcon={command ? <DoneAllIcon /> : undefined}
          size="small"
          disabled={disabled}
          loading={isApplying}
          onClick={openConfirmAndApply}
          sx={{
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          Aplicar residual 1 em todos
          {eligibleCount > 0 ? ` (${eligibleCount})` : ''}
        </SActionButton>
      </span>
    </STooltip>
  );
};
