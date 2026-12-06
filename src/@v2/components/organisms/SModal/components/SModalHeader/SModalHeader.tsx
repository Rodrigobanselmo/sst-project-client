import { FC } from 'react';
import { RiCloseFill } from 'react-icons/ri';

import { Box, Icon } from '@mui/material';

import { SIconButton } from '@v2/components/atoms/SIconButton/SIconButton';
import { SText } from '@v2/components/atoms/SText/SText';
import { SModalHeaderProps } from './SModalHeader.types';
import { SSkeleton } from '@v2/components/atoms/SSkeleton/SDivider';

export const SModalHeader: FC<SModalHeaderProps> = ({
  title,
  loading,
  onClose,
  edgeToEdge = false,
}) => {
  const onCloseAction = () => {
    onClose();
  };

  return (
    <Box
      display="flex"
      width="100%"
      flex={0}
      justifyContent="space-between"
      alignItems="flex-start"
      mb={16}
      sx={
        edgeToEdge
          ? {
              width: { xs: 'calc(100% + 32px)', md: 'calc(100% + 40px)' },
              mx: { xs: '-16px', md: '-20px' },
              mt: { xs: '-16px', md: '-20px' },
            }
          : undefined
      }
    >
      {loading ? (
        <SSkeleton height={30} width={300} />
      ) : (
        <>
          {typeof title === 'string' && (
            <SText width="70%" fontWeight="500" fontSize={[12, 15, 20]}>
              {title}
            </SText>
          )}

          {!(typeof title === 'string') && title}

          <SIconButton
            onClick={onCloseAction}
            iconButtonProps={{
              'aria-label': 'Fechar modal',
              sx: {
                position: 'absolute',
                right: edgeToEdge ? '12px' : 10,
                top: edgeToEdge ? '12px' : 10,
              },
            }}
          >
            <Icon sx={{ fontSize: 25 }} component={RiCloseFill} />
          </SIconButton>
        </>
      )}
    </Box>
  );
};
