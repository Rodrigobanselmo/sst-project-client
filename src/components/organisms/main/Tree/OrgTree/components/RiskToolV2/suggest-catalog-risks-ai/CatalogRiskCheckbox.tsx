import { Checkbox, CheckboxProps } from '@mui/material';
import RadioButtonUncheckedOutlined from '@mui/icons-material/RadioButtonUncheckedOutlined';
import CheckCircle from '@mui/icons-material/CheckCircle';
import RemoveCircle from '@mui/icons-material/RemoveCircle';

/** Seleção múltipla com apresentação circular; mantém semântica de checkbox. */
export function CatalogRiskCheckbox(props: CheckboxProps) {
  return (
    <Checkbox
      icon={<RadioButtonUncheckedOutlined />}
      checkedIcon={<CheckCircle />}
      indeterminateIcon={<RemoveCircle />}
      {...props}
    />
  );
}
