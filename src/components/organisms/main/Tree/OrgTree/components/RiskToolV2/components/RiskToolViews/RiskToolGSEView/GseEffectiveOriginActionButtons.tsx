import React, { FC } from 'react';

import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import SFlex from 'components/atoms/SFlex';
import SIconButton from 'components/atoms/SIconButton';

const actionButtonSx = {
  minWidth: 0,
  px: 2,
  textTransform: 'none' as const,
  fontWeight: 600,
  whiteSpace: 'nowrap' as const,
};

export const GseEffectiveOriginActionButtons: FC<{
  onOpenOrigin?: () => void;
  onEditHere?: () => void;
}> = ({ onOpenOrigin, onEditHere }) => {
  if (!onOpenOrigin && !onEditHere) return null;

  return (
    <SFlex
      align="center"
      gap={2}
      flexWrap="wrap"
      sx={{ ml: 'auto', flexShrink: 0, justifyContent: 'flex-end' }}
    >
      {onOpenOrigin && (
        <SActionButton
          appearance="brand-light"
          size="small"
          startIcon={<OpenInNewIcon sx={{ fontSize: '1rem' }} />}
          sx={actionButtonSx}
          onClick={(event) => {
            event.stopPropagation();
            onOpenOrigin();
          }}
        >
          Abrir na origem
        </SActionButton>
      )}
      {onEditHere && (
        <SIconButton
          tooltip="Editar este risco neste GSE"
          aria-label="Editar este risco neste GSE"
          size="small"
          sx={{ color: 'text.secondary', p: '4px' }}
          onClick={(event) => {
            event.stopPropagation();
            onEditHere();
          }}
        >
          <EditOutlinedIcon sx={{ fontSize: '1rem' }} />
        </SIconButton>
      )}
    </SFlex>
  );
};
