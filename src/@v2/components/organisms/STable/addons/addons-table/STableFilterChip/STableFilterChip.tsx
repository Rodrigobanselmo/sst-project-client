import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { IconButton, Paper, TypographyProps } from '@mui/material';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';

export interface STableFilterChipProps {
  label: string;
  rounded?: boolean;
  leftLabel?: string;
  /** Destaca o rótulo do tipo (ex.: Setor, Cargo) sem alterar o valor. */
  leftLabelBold?: boolean;
  onDelete: () => void;
}

export const STableFilterChip = ({
  onDelete,
  rounded = false,
  label,
  leftLabel,
  leftLabelBold,
}: STableFilterChipProps) => {
  return (
    <SFlex
      center
      pl={5}
      pr={2}
      sx={{
        borderRadius: '999px',
        borderColor: rounded ? 'divider' : 'gray.400',
        backgroundColor: rounded ? 'background.paper' : 'grey.200',
        borderWidth: '1px',
        userSelect: 'none',
        borderStyle: 'solid',
      }}
    >
      {leftLabel && (
        <SText
          color={rounded ? 'text.secondary' : 'text.label'}
          fontSize={13}
          sx={leftLabelBold ? { fontWeight: 600, mr: 0.5 } : { mr: 0.5 }}
        >
          {leftLabel}
        </SText>
      )}
      <SText color={rounded ? 'text.primary' : 'text.medium'} fontSize={14}>
        {label}
      </SText>
      <IconButton
        size="small"
        onClick={onDelete}
        aria-label={`Remover filtro ${leftLabel || ''} ${label}`}
      >
        <CancelOutlinedIcon
          sx={{
            fontSize: 15,
            color: rounded ? 'text.secondary' : 'text.medium',
          }}
        />
      </IconButton>
    </SFlex>
  );
};
