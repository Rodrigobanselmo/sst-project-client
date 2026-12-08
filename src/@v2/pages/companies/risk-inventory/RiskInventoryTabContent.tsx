import { RiskInventoryHeaderDialog } from './RiskInventoryHeaderDialog';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useEffect, useState } from 'react';

import { Alert, Box, CircularProgress, Typography } from '@mui/material';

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

export function RiskInventoryTabContent({
  workspaceId,
  queryEnabled = true,
}: RiskInventoryTabContentProps) {
  const { companyId } = useGetCompanyId();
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

  useEffect(() => {
    setHeaderOpen(false);
    setColumnsOpen(false);
    setOptionalColumnsOpen(false);
    setExtraColumnsOpen(false);
    setColumnOrderOpen(false);
  }, [workspaceId]);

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
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <SActionButton size="small" onClick={() => setHeaderOpen(true)}>
            Configurar cabeçalho
          </SActionButton>
          <SActionButton
            appearance="glass"
            size="small"
            onClick={() => setColumnsOpen(true)}
          >
            Configurar colunas
          </SActionButton>
          <SActionButton
            appearance="glass"
            size="small"
            onClick={() => setOptionalColumnsOpen(true)}
          >
            Colunas opcionais
          </SActionButton>
          <SActionButton
            appearance="glass"
            size="small"
            onClick={() => setExtraColumnsOpen(true)}
          >
            Colunas extras
          </SActionButton>
          <SActionButton
            appearance="glass"
            size="small"
            onClick={() => setColumnOrderOpen(true)}
          >
            Organizar colunas
          </SActionButton>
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
