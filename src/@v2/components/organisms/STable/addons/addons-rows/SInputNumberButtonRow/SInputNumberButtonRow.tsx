import { Box } from '@mui/material';
import { SInput } from '@v2/components/forms/fields/SInput/SInput';
import { SPopperArrow } from '@v2/components/organisms/SPopper/SPopper';
import { useDisclosure } from '@v2/hooks/useDisclosure';
import { useRef } from 'react';
import { SEditButtonRow } from '../SEditButtonRow/SEditButtonRow';
import { STableButton } from '../../addons-table/STableSearch/components/STableButton/STableButton';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SModalButtons } from 'components/molecules/SModal';

export interface SInputNumberButtonRowProps {
  label: string;
  onSelect: (value: number | null) => void;
}

export function SInputNumberButtonRow({
  onSelect,
  label,
}: SInputNumberButtonRowProps) {
  const inputRef = useRef<any>(null);
  const anchorEl = useRef<null | HTMLDivElement>(null);
  const { isOpen, toggle, close } = useDisclosure();

  const handleSelect = (value: string) => {
    const isNumber = value && !isNaN(Number(value));

    onSelect(isNumber ? Number(value) : null);
    close();
  };

  return (
    <Box onClick={(e) => e.stopPropagation()}>
      <SEditButtonRow
        onClick={toggle}
        anchorEl={anchorEl}
        boxProps={{ minWidth: '50px' }}
        label={label}
      />
      <SPopperArrow
        disabledArrow
        placement="bottom-start"
        anchorEl={anchorEl}
        isOpen={isOpen}
        close={close}
        color="paper"
        sx={{
          borderRadius: '20px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          color: 'text.primary',
        }}
      >
        <SFlex px={6} py={6} gap={4} align="flex-end">
          <SInput
            inputRef={inputRef}
            autoFocus
            label="Posição"
            labelShrink="Posição"
            textFieldProps={{ inputProps: { 'aria-label': 'Posição' } }}
            size="sm"
            type="number"
            sx={{
              width: '124px',
              '& input': {
                color: 'text.primary',
                colorScheme: (theme) => theme.palette.mode,
              },
            }}
          />
          <SModalButtons
            sx={{ mt: 0, width: 'auto' }}
            buttons={[
              {
                text: 'Salvar',
                appearance: 'brand-heavy',
                onClick: (e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  handleSelect(inputRef.current.value);
                },
              },
            ]}
          />
        </SFlex>
      </SPopperArrow>
    </Box>
  );
}
