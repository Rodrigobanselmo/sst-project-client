import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { Tooltip } from '@mui/material';
import {
  SActionButton,
  SActionButtonProps,
} from '@v2/components/atoms/SActionButton/SActionButton';

type Props = Omit<SActionButtonProps, 'children' | 'action'> & {
  action?: 'add' | 'remove';
  label: string;
  description: string;
};

/** Inventory actions stay visually distinct from risk/status pills. */
export function RiskInventoryActionButton({
  action = 'add',
  label,
  description,
  disabled,
  ...props
}: Props) {
  return (
    <Tooltip describeChild title={description}>
      <span style={{ display: 'inline-flex' }}>
        <SActionButton
          {...props}
          appearance="glass"
          size="small"
          disabled={disabled}
          aria-label={label}
          sx={{
            width: 32,
            minWidth: 32,
            height: 32,
            p: 0,
            borderRadius: '6px',
            '& .MuiSvgIcon-root': { fontSize: 20 },
          }}
        >
          {action === 'add' ? <AddIcon /> : <RemoveIcon />}
        </SActionButton>
      </span>
    </Tooltip>
  );
}
