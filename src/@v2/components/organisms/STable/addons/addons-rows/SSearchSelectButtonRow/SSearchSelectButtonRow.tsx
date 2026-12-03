import { Box } from '@mui/material';
import STooltip from '@v2/components/atoms/STooltip/STooltip';
import { SSearchSelect } from '@v2/components/forms/fields/SSearchSelect/SSearchSelect';
import { SEditButtonRow } from '../SEditButtonRow/SEditButtonRow';

export interface SSearchSelectButtonRowProps<T> {
  options: T[];
  loading?: boolean;
  label: string;
  onSelect: (option: T | null) => void;
  getOptionLabel: (option: T) => string;
  getOptionValue: (option: T) => string | number | boolean;
  onSearch?: (value: string) => void;
  disabled?: boolean;
  onScrollEnd?: () => void;
  borderRadius?: string;
  textColor?: string;
}

export function SSearchSelectButtonRow<T>({
  options,
  label,
  getOptionLabel,
  getOptionValue,
  onSelect,
  loading,
  onSearch,
  disabled,
  onScrollEnd,
  borderRadius,
  textColor,
}: SSearchSelectButtonRowProps<T>) {
  return (
    <SSearchSelect
      onScrollEnd={onScrollEnd}
      boxProps={{ onClick: (e) => e.stopPropagation() }}
      disabled={disabled}
      loading={loading}
      getOptionLabel={getOptionLabel}
      getOptionValue={getOptionValue}
      onSearch={onSearch}
      onChange={(option) => onSelect(option)}
      options={options}
      component={() => (
        <Box>
          <STooltip title={label} placement="left" withWrapper minLength={15}>
            <SEditButtonRow
              onClick={(e) => {}}
              disabled={disabled}
              loading={loading}
              label={label}
              color={textColor}
              textProps={{
                sx: {
                  filter: textColor ? 'none' : 'brightness(0.5)',
                },
              }}
              boxProps={{
                width: '100%',
                ...(borderRadius && { sx: { borderRadius } }),
              }}
            />
          </STooltip>
        </Box>
      )}
    />
  );
}
