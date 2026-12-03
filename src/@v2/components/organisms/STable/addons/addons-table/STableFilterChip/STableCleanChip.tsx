import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { IconButton, Paper, TypographyProps } from '@mui/material';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import { ReactNode } from 'react';

export interface STableCleanChipProps {
  rounded?: boolean;
  onClick?: () => void;
}

export const STableCleanChip = ({
  onClick,
  rounded = false,
}: STableCleanChipProps) => {
  return (
    <SFlex
      center
      px={5}
      onClick={onClick}
      sx={{
        borderRadius: '20px',
        borderColor: rounded ? 'divider' : 'grey.400',
        backgroundColor: 'transparent',
        borderWidth: '1px',
        userSelect: 'none',
        borderStyle: 'solid',
        cursor: 'pointer',
        '&:hover': {
          backgroundColor: rounded ? 'action.hover' : 'grey.300',
        },
        '&:active': {
          opacity: 0.8,
        },
      }}
    >
      {' '}
      <SText color={rounded ? 'text.primary' : 'text.label'} fontSize={11}>
        Limpar
      </SText>
    </SFlex>
  );
};
