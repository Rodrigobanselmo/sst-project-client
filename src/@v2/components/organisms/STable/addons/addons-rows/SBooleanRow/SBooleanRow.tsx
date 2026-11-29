import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import { SIconCheckBox } from '@v2/assets/icons/SIconCheckBox/SIconCheckBox';
import { SIconEmptyCheckBox } from '@v2/assets/icons/SIconEmptyCheckBox/SIconEmptyCheckBox';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { FC } from 'react';
import { SBooleanRowProps } from './SBooleanRow.types';

export const SBooleanRow: FC<SBooleanRowProps> = ({
  checked,
  round = false,
}) => (
  <SFlex center onClick={(e) => e.stopPropagation()}>
    {round ? (
      checked ? (
        <CheckCircleIcon
          titleAccess="Sim"
          sx={{ fontSize: 16, color: 'success.main' }}
        />
      ) : (
        <RadioButtonUncheckedIcon
          titleAccess="Não"
          sx={{ fontSize: 16, color: 'text.secondary' }}
        />
      )
    ) : checked ? (
      <SIconCheckBox color="success.main" />
    ) : (
      <SIconEmptyCheckBox />
    )}
  </SFlex>
);
