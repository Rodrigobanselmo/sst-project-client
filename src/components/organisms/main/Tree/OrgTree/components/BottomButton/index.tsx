import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import LandscapeOutlinedIcon from '@mui/icons-material/LandscapeOutlined';
import { useGseVisualAssistance } from '../GseVisualAssistance/GseVisualAssistance.context';
import { useOrgPanelBusy } from '../../hooks/useOrgPanelBusy';
import {
  nextOrgPanel,
  withoutOrgRiskPanel,
  type OrgPanel,
} from '../../org-panels.model';
import React, { FC } from 'react';

import { Icon, Tooltip } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { useRouter } from 'next/router';
import {
  selectGhoOpen,
  selectGhoPanel,
  setGhoState,
} from 'store/reducers/hierarchy/ghoSlice';

import SGhoIcon from 'assets/icons/SGhoIcon';

import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { useAppSelector } from 'core/hooks/useAppSelector';

import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

export const BottomButton: FC<{
  importsOnly?: boolean;
  inventoryOpen?: boolean;
  onInventoryChange?: (open: boolean) => void;
}> = ({ inventoryOpen, onInventoryChange, importsOnly = false }) => {
  const dispatch = useAppDispatch();
  const isGhoOpen = useAppSelector(selectGhoOpen);
  const { query, replace, pathname } = useRouter();
  const assistance = useGseVisualAssistance();
  const busy = useOrgPanelBusy();
  const panel = useAppSelector(selectGhoPanel);
  const current: OrgPanel = assistance?.active
    ? 'GSE'
    : isGhoOpen
      ? panel
      : inventoryOpen
        ? 'INVENTORY'
        : null;
  const openPanel = (requested: Exclude<OrgPanel, null>) => {
    if (busy) return;
    const next = nextOrgPanel(current, requested, false);
    dispatch(
      setGhoState({
        data: null,
        selected: null,
        hierarchies: [],
        search: '',
        searchSelect: '',
        open: next === 'GSE' || next === 'ENVIRONMENT',
        panel: next === 'ENVIRONMENT' ? 'ENVIRONMENT' : 'GSE',
      }),
    );
    onInventoryChange?.(next === 'INVENTORY');
    if (assistance?.active) assistance.toggle();
    if (next && query.riskGroupId)
      void replace({ pathname, query: withoutOrgRiskPanel(query) }, undefined, {
        shallow: true,
      });
  };
  const panelActions = [
    {
      panel: 'GSE',
      label: 'GSE',
      title: 'Gestão de GSEs',
      icon: <Icon component={SGhoIcon} />,
    },
    {
      panel: 'ENVIRONMENT',
      label: 'Elementos caracterizáveis',
      title: 'Elementos caracterizáveis',
      icon: <LandscapeOutlinedIcon />,
    },
    ...(onInventoryChange
      ? [
          {
            panel: 'INVENTORY' as const,
            label: 'Importar Inventário / PGR',
            title: 'Importar Inventário / PGR',
            icon: <UploadFileOutlinedIcon />,
          },
        ]
      : []),
  ] as const;

  return (
    <SFlex
      role="group"
      aria-label="Atalhos do organograma"
      sx={{ flexWrap: 'wrap', gap: 2 }}
    >
      {panelActions
        .filter(({ panel }) =>
          importsOnly ? panel === 'INVENTORY' : panel !== 'INVENTORY',
        )
        .map(({ panel, label, title, icon }) => (
          <Tooltip key={panel} title={title}>
            <span>
              <SActionButton
                appearance={current === panel ? 'brand-icon' : 'command'}
                startIcon={icon}
                aria-label={label}
                aria-disabled={busy}
                aria-pressed={current === panel}
                disabled={busy}
                onClick={() => openPanel(panel)}
                sx={{ fontWeight: current === panel ? 600 : 400 }}
              >
                {label}
              </SActionButton>
            </span>
          </Tooltip>
        ))}
    </SFlex>
  );
};
