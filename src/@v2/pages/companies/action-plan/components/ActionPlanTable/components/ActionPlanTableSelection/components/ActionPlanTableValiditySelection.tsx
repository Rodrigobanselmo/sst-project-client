import { cloneElement, ReactElement } from 'react';
import { SIconDate } from '@v2/assets/icons/SIconDate/SIconDate';
import { SIconStatus } from '@v2/assets/icons/SIconStatus/SIconStatus';
import { SButton } from '@v2/components/atoms/SButton/SButton';
import { SDatePickerPopper } from '@v2/components/forms/fields/SDatePicker/SDatePickerPopper';
import {
  IActionPlanUUIDParams,
  useActionPlanValidityActions,
} from '@v2/pages/companies/action-plan/hooks/useActionPlanValidityActions';

interface ActionPlanTableSelectionProps {
  getIds: () => IActionPlanUUIDParams[];
  companyId: string;
  trigger?: ReactElement<{ disabled?: boolean; 'aria-busy'?: boolean }>;
}

export const ActionPlanTableValiditySelection = ({
  getIds,
  companyId,
  trigger,
}: ActionPlanTableSelectionProps) => {
  const { onEditManyActionPlanValidy, isLoading: isLoadingStatus } =
    useActionPlanValidityActions({ companyId });

  return (
    <SDatePickerPopper
      value={new Date()}
      onChange={(date) => {
        if (date)
          onEditManyActionPlanValidy({
            valdityEndDate: date,
            uuids: getIds(),
          });
      }}
    >
      {(trigger &&
        cloneElement(trigger, {
          disabled: isLoadingStatus,
          'aria-busy': isLoadingStatus,
        })) || (
        <SButton
          icon={<SIconDate />}
          loading={isLoadingStatus}
          color="paper"
          variant="outlined"
          text="Atualizar Prazo"
        />
      )}
    </SDatePickerPopper>
  );
};
