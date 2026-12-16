import { Checkbox, CheckboxProps } from '@mui/material';
import CheckCircle from '@mui/icons-material/CheckCircle';
import RadioButtonUnchecked from '@mui/icons-material/RadioButtonUnchecked';

/** Circular appearance with the native multiple-selection checkbox behavior. */
export function ModelCheckbox(props: CheckboxProps) {
  return <Checkbox icon={<RadioButtonUnchecked />} checkedIcon={<CheckCircle />} {...props} />;
}
