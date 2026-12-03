import { FC } from 'react';

import { SIconDate } from '@v2/assets/icons/SIconDate/SIconDate';
import { SDatePicker } from '@v2/components/forms/fields/SDatePicker/SDatePicker';
import { dateUtils } from '@v2/utils/date-utils';
import { SEditButtonRow } from '../SEditButtonRow/SEditButtonRow';
import { SDatePickerRowProps } from './SDatePickerRow.types';
import { SDatePickerPopper } from '@v2/components/forms/fields/SDatePicker/SDatePickerPopper';

export const SDatePickerRow: FC<SDatePickerRowProps> = ({
  date,
  onChange,
  onClear,
  emptyDate,
  loading,
  borderRadius,
  textColor,
}) => {
  return (
    <div onClick={(e) => e.stopPropagation()}>
      <SDatePickerPopper
        value={date || undefined}
        onClear={onClear}
        onChange={(date) => {
          if (date) onChange(date);
        }}
      >
        <SEditButtonRow
          loading={loading}
          onClick={() => null}
          label={
            date
              ? dateUtils(date).format('DD [de] MMMM YYYY')
              : emptyDate || '-'
          }
          textProps={{
            sx: {
              filter: textColor ? 'none' : 'brightness(0.5)',
              ...(textColor && { color: textColor }),
            },
          }}
          boxProps={{
            width: '100%',
            ...(borderRadius && { sx: { borderRadius } }),
          }}
          icon={<SIconDate fontSize={12} color={'text.main'} />}
        />
      </SDatePickerPopper>
    </div>
  );
};
