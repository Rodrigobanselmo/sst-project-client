import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import { Checkbox, CheckboxProps } from '@mui/material';

/** Circular appearance with checkbox semantics, including multiple selection. */
export function SCircularCheckbox({ sx, ...props }: CheckboxProps) {
  return <Checkbox {...props}
    icon={<RadioButtonUncheckedIcon />}
    checkedIcon={<RadioButtonCheckedIcon />}
    indeterminateIcon={<RemoveCircleOutlineIcon />}
    sx={[{ color: 'text.secondary', '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: 'primary.main' } },
      ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}
  />;
}
