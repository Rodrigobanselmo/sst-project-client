import { Children, FC, useRef } from 'react';

import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';

import { STableButton } from '../../STableButton';
import { STableFilterButtonProps } from './STableFilterButton.types';
import { Box } from '@mui/material';
import { SPopperArrow } from '@v2/components/organisms/SPopper/SPopper';
import { useDisclosure } from '@v2/hooks/useDisclosure';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import { SDivider } from '@v2/components/atoms/SDivider/SDivider';
import { SIconFilter } from '@v2/assets/icons/SIconFilter/SIconFilter';

export const STableFilterButton: FC<STableFilterButtonProps> = ({
  rounded = false,
  onClick,
  text,
  children,
  popperTile = 'Aplicar filtros',
  tableButtonProps,
}) => {
  const anchorEl = useRef<null | HTMLDivElement>(null);
  const { isOpen, toggle, close } = useDisclosure();

  const handleSelect = () => {
    toggle();
    onClick?.();
  };

  return (
    <Box onClick={(e) => e.stopPropagation()}>
      <Box ref={anchorEl}>
        <STableButton
          onClick={handleSelect}
          text={text ?? 'Filtros'}
          icon={<SIconFilter fontSize={16} />}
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
                '& .MuiOutlinedInput-root, & .MuiOutlinedInput-notchedOutline':
                  { borderRadius: '999px' },
                '& .MuiButton-root': {
                  borderRadius: '999px',
                  textTransform: 'none',
                },
              }
            : undefined
        }
      >
        {popperTile && (
          <SFlex align="center" mb={3} px={5} pt={5}>
            <SIconFilter
              color={rounded ? 'text.secondary' : 'text.light'}
              fontSize="18px"
            />
            <SText color={rounded ? 'text.primary' : 'text.light'}>
              {popperTile}
            </SText>
          </SFlex>
        )}
        <SDivider sx={{ mb: 6 }} />
        <SFlex
          px={5}
          pb={5}
          direction={'column'}
          minWidth={rounded ? 0 : 300}
          minHeight={200}
        >
          {children}
        </SFlex>
      </SPopperArrow>
    </Box>
  );
};
