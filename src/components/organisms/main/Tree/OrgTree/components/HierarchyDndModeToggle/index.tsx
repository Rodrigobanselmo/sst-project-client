import React, { FC } from 'react';

import OpenWithOutlinedIcon from '@mui/icons-material/OpenWithOutlined';
import SFlex from 'components/atoms/SFlex';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Tooltip } from '@mui/material';
import {
  selectHierarchyCopyDndActive,
  setCopyDndActive,
} from 'store/reducers/hierarchy/hierarchySlice';

import { SCopyIcon } from 'assets/icons/SCopyIcon';

import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { useAppSelector } from 'core/hooks/useAppSelector';

export const HierarchyDndModeToggle: FC = () => {
  const dispatch = useAppDispatch();
  const copyDndActive = useAppSelector(selectHierarchyCopyDndActive);

  return (
    <SFlex align="center" gap={2}>
      <Tooltip title="Transfere a estrutura existente para o destino. Trabalhadores vinculados acompanham a movimentação.">
        <SActionButton
          appearance={!copyDndActive ? 'brand-icon' : 'command'}
          startIcon={<OpenWithOutlinedIcon />}
          aria-pressed={!copyDndActive}
          sx={{
            fontWeight: !copyDndActive ? 600 : 400,
          }}
          onClick={() => dispatch(setCopyDndActive(false))}
        >
          Mover
        </SActionButton>
      </Tooltip>
      <Tooltip title="Cria uma nova estrutura no destino. Trabalhadores, GSE, riscos e demais dados de SST não são copiados.">
        <SActionButton
          appearance={copyDndActive ? 'brand-icon' : 'command'}
          startIcon={<SCopyIcon />}
          aria-pressed={copyDndActive}
          sx={{
            fontWeight: copyDndActive ? 600 : 400,
          }}
          onClick={() => dispatch(setCopyDndActive(true))}
        >
          Copiar
        </SActionButton>
      </Tooltip>
    </SFlex>
  );
};
