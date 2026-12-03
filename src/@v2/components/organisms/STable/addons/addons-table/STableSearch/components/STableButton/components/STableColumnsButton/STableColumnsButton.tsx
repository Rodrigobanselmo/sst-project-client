import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import { FC, useRef } from 'react';

import { Box } from '@mui/material';
import { SIconColumn } from '@v2/assets/icons/SIconColumn/SIconColumn';
import { SDivider } from '@v2/components/atoms/SDivider/SDivider';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import { SPopperArrow } from '@v2/components/organisms/SPopper/SPopper';
import { useDisclosure } from '@v2/hooks/useDisclosure';
import { STableButton } from '../../STableButton';
import {
  STableColumnsButtonProps,
  STableColumnsProps,
} from './STableColumnsButton.types';
import { SCheckBox } from '@v2/components/forms/fields/SCheckBox/SCheckBox';

export function STableColumnsButton<T extends string>({
  onClick,
  rounded = false,
  text,
  popperTile = 'Colunas',
  columns,
  setHiddenColumns,
  hiddenColumns,
  showLabel,
  tableButtonProps,
}: STableColumnsButtonProps<T>) {
  const anchorEl = useRef<null | HTMLDivElement>(null);
  const { isOpen, toggle, close } = useDisclosure();

  const handleClick = () => {
    toggle();
    onClick?.();
  };

  const handleSelect = ({ value }: STableColumnsProps, checked: boolean) => {
    setHiddenColumns({
      ...hiddenColumns,
      [value]: checked,
    });
  };

  return (
    <Box onClick={(e) => e.stopPropagation()}>
      <Box ref={anchorEl}>
        <STableButton
          onClick={handleClick}
          tooltip={text ?? 'Colunas'}
          icon={<SIconColumn fontSize={16} />}
          text={showLabel ? 'Colunas' : undefined}
          {...tableButtonProps}
        />
      </Box>
      <SPopperArrow
        disabledArrow
        placement="bottom-end"
        anchorEl={anchorEl}
        isOpen={isOpen}
        close={close}
        color="paper"
        popperProps={
          rounded
            ? {
                modifiers: [
                  {
                    name: 'flip',
                    enabled: true,
                    options: { rootBoundary: 'viewport', padding: 12 },
                  },
                  {
                    name: 'preventOverflow',
                    enabled: true,
                    options: {
                      rootBoundary: 'viewport',
                      boundary: 'viewport',
                      altAxis: true,
                      tether: false,
                      padding: 12,
                    },
                  },
                ],
              }
            : undefined
        }
        sx={
          rounded
            ? {
                borderRadius: '24px',
                border: '1px solid',
                borderColor: 'divider',
                color: 'text.primary',
                maxWidth: 'calc(100vw - 24px)',
                maxHeight: 'calc(100dvh - 24px)',
                overflowY: 'auto',
                overflowX: 'hidden',
              }
            : undefined
        }
      >
        {popperTile && (
          <SFlex align="center" mb={3} px={5} pt={5}>
            <SIconColumn
              color={rounded ? 'text.secondary' : 'text.main'}
              fontSize="18px"
            />
            <SText color={rounded ? 'text.primary' : 'text.main'}>
              {popperTile}
            </SText>
          </SFlex>
        )}
        <SDivider sx={{ mb: 6 }} />
        <SFlex
          px={5}
          pb={5}
          direction={'column'}
          minWidth={200}
          minHeight={200}
          gap={rounded ? 2 : 0}
        >
          {columns.map((column) => {
            const checked =
              column.value in hiddenColumns
                ? !hiddenColumns[column.value]
                : !column.startHidden;
            return (
              <SCheckBox
                label={column.label}
                {...(rounded && {
                  icon: <RadioButtonUncheckedIcon />,
                  checkedIcon: <CheckCircleIcon />,
                  indeterminateIcon: <RemoveCircleOutlineIcon />,
                })}
                checked={checked}
                key={column.value}
                onChange={() => handleSelect(column, checked)}
                sx={{
                  ...(rounded && {
                    m: 0,
                    pr: '12px',
                    border: '1px solid transparent',
                    borderRadius: '999px',
                    '&:hover, &:focus-within': {
                      borderColor: 'primary.border',
                      backgroundColor: 'action.hover',
                    },
                  }),
                  color: rounded ? 'text.primary' : 'text.main',
                  '.MuiFormControlLabel-label': {
                    color: rounded ? 'text.primary' : 'text.main',
                  },
                  '.MuiCheckbox-root': {
                    color: 'text.secondary',
                    '&.Mui-checked': {
                      color: (theme) =>
                        rounded
                          ? theme.palette.mode === 'dark'
                            ? theme.palette.primary.main
                            : theme.palette.text.primary
                          : theme.palette.text.main,
                    },
                  },
                }}
              />
            );
          })}
        </SFlex>
      </SPopperArrow>
    </Box>
  );
}
