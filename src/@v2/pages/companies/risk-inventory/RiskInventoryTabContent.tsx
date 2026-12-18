import ViewHeadlineOutlinedIcon from '@mui/icons-material/ViewHeadlineOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import PlaylistAddOutlinedIcon from '@mui/icons-material/PlaylistAddOutlined';
import SwapHorizOutlinedIcon from '@mui/icons-material/SwapHorizOutlined';
import { RiskInventoryHeaderDialog } from './RiskInventoryHeaderDialog';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useId, useState } from 'react';

import {
  Alert,
  Box,
  CircularProgress,
  Typography,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';

import { STableEmpty } from '@v2/components/organisms/STable/addons/addons-table/STableEmpty/STableEmpty';
import { useFetchBrowseRiskInventory } from '@v2/services/security/risk-inventory/useFetchBrowseRiskInventory';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';

import { RiskInventoryColumnOrderDialog } from './RiskInventoryColumnOrderDialog';
import { RiskInventoryColumnsDialog } from './RiskInventoryColumnsDialog';
import { RiskInventoryExtraColumnsDialog } from './RiskInventoryExtraColumnsDialog';
import { RiskInventoryOptionalColumnsDialog } from './RiskInventoryOptionalColumnsDialog';
import { RiskInventoryTable } from './RiskInventoryTable';

type RiskInventoryTabContentProps = {
  workspaceId?: string;
  queryEnabled?: boolean;
};

export function RiskInventoryTabContent(props: RiskInventoryTabContentProps) {
  return (
    <RiskInventoryContent
      key={props.workspaceId || 'no-workspace'}
      {...props}
    />
  );
}

function RiskInventoryContent({
  workspaceId,
  queryEnabled = true,
}: RiskInventoryTabContentProps) {
  const { companyId } = useGetCompanyId();
  const columnsMenuId = useId();
  const [columnsAnchor, setColumnsAnchor] = useState<HTMLElement | null>(null);
  const [headerOpen, setHeaderOpen] = useState(false);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [optionalColumnsOpen, setOptionalColumnsOpen] = useState(false);
  const [extraColumnsOpen, setExtraColumnsOpen] = useState(false);
  const [columnOrderOpen, setColumnOrderOpen] = useState(false);
  const { data, isLoading, isError } = useFetchBrowseRiskInventory(
    {
      companyId: companyId || '',
      workspaceId: workspaceId || '',
    },
    { enabled: queryEnabled },
  );

  if (!workspaceId) {
    return (
      <Box sx={{ p: 2 }}>
        <STableEmpty>
          <Typography fontSize={13}>
            Selecione um estabelecimento para ver o inventário.
          </Typography>
        </STableEmpty>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (isError) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error">
          Não foi possível carregar o inventário de riscos.
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ px: 2, pb: 3, pt: 1 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          mb: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Visão somente leitura do inventário atual. A composição segue o
          inventário do PGR por GSE.
        </Typography>
        <Box
          sx={{
            display: 'flex',
            gap: 4,
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
            ml: 'auto',
          }}
        >
          <SActionButton
            appearance="command"
            startIcon={<ViewHeadlineOutlinedIcon />}
            size="small"
            onClick={() => setHeaderOpen(true)}
          >
            Configurar cabeçalho
          </SActionButton>
          <SActionButton
            appearance="command"
            startIcon={<ViewColumnOutlinedIcon />}
            size="small"
            aria-haspopup="menu"
            aria-expanded={Boolean(columnsAnchor)}
            aria-controls={columnsAnchor ? columnsMenuId : undefined}
            onClick={(event) => setColumnsAnchor(event.currentTarget)}
          >
            Colunas
          </SActionButton>
          <Menu
            id={columnsMenuId}
            anchorEl={columnsAnchor}
            open={Boolean(columnsAnchor)}
            onClose={() => setColumnsAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            MenuListProps={{ 'aria-label': 'Opções de colunas' }}
            PaperProps={{
              sx: {
                borderRadius: '16px',
                border: '1px solid',
                borderColor: 'divider',
                backgroundImage: 'none',
                mt: 2,
              },
            }}
          >
            {[
              {
                label: 'Configurar colunas',
                icon: <TuneOutlinedIcon />,
                open: () => setColumnsOpen(true),
              },
              {
                label: 'Colunas opcionais',
                icon: <ViewColumnOutlinedIcon />,
                open: () => setOptionalColumnsOpen(true),
              },
              {
                label: 'Colunas extras',
                icon: <PlaylistAddOutlinedIcon />,
                open: () => setExtraColumnsOpen(true),
              },
              {
                label: 'Organizar colunas',
                icon: <SwapHorizOutlinedIcon />,
                open: () => setColumnOrderOpen(true),
              },
            ].map((option) => (
              <MenuItem
                key={option.label}
                onClick={() => {
                  setColumnsAnchor(null);
                  option.open();
                }}
              >
                <ListItemIcon sx={{ color: 'text.secondary' }}>
                  {option.icon}
                </ListItemIcon>
                <ListItemText
                  primaryTypographyProps={{
                    sx: { color: 'text.primary', fontSize: 13 },
                  }}
                >
                  {option.label}
                </ListItemText>
              </MenuItem>
            ))}
          </Menu>
        </Box>
      </Box>
      {data?.units.length ? (
        <RiskInventoryTable
          units={data.units}
          columnPreference={data.columnPreference}
        />
      ) : (
        <STableEmpty>
          <Typography fontSize={13}>
            Nenhum risco de inventário neste estabelecimento.
          </Typography>
        </STableEmpty>
      )}
      {companyId && workspaceId && headerOpen ? (
        <RiskInventoryHeaderDialog
          open={headerOpen}
          companyId={companyId}
          workspaceId={workspaceId}
          columnPreference={data?.columnPreference ?? null}
          onClose={() => setHeaderOpen(false)}
        />
      ) : null}
      {companyId && workspaceId ? (
        <RiskInventoryColumnsDialog
          open={columnsOpen}
          companyId={companyId}
          workspaceId={workspaceId}
          columnPreference={data?.columnPreference ?? null}
          columnPreferenceSource={data?.columnPreferenceSource ?? 'canonical'}
          onClose={() => setColumnsOpen(false)}
        />
      ) : null}
      {companyId && workspaceId ? (
        <RiskInventoryOptionalColumnsDialog
          open={optionalColumnsOpen}
          companyId={companyId}
          workspaceId={workspaceId}
          columnPreference={data?.columnPreference ?? null}
          columnPreferenceSource={data?.columnPreferenceSource ?? 'canonical'}
          onClose={() => setOptionalColumnsOpen(false)}
        />
      ) : null}
      {companyId && workspaceId ? (
        <RiskInventoryExtraColumnsDialog
          open={extraColumnsOpen}
          companyId={companyId}
          workspaceId={workspaceId}
          columnPreference={data?.columnPreference ?? null}
          columnPreferenceSource={data?.columnPreferenceSource ?? 'canonical'}
          onClose={() => setExtraColumnsOpen(false)}
        />
      ) : null}
      {companyId && workspaceId ? (
        <RiskInventoryColumnOrderDialog
          open={columnOrderOpen}
          companyId={companyId}
          workspaceId={workspaceId}
          columnPreference={data?.columnPreference ?? null}
          columnPreferenceSource={data?.columnPreferenceSource ?? 'canonical'}
          onClose={() => setColumnOrderOpen(false)}
        />
      ) : null}
    </Box>
  );
}
