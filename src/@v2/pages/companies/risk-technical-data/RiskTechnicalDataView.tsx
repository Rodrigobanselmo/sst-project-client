import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import { useRouter } from 'next/router';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { useState } from 'react';

import { Alert, Box, CircularProgress } from '@mui/material';

import { useFetchBrowseRiskTechnicalData } from '@v2/services/security/risk-technical-data/useFetchBrowseRiskTechnicalData';

import { RiskTechnicalDataColumnsDialog } from './RiskTechnicalDataColumnsDialog';
import { RiskTechnicalDataGrid } from './RiskTechnicalDataGrid';
import {
  RiskTechnicalDataGroup,
  risksForTechnicalGroup,
  shouldLoadRiskTechnicalData,
} from './risk-technical-data.presentation';

export function RiskTechnicalDataView({
  companyId,
  workspaceId,
  isAllEstablishments,
  queryEnabled,
}: {
  companyId?: string;
  workspaceId?: string;
  isAllEstablishments: boolean;
  queryEnabled: boolean;
}) {
  const { query } = useRouter();
  const group: RiskTechnicalDataGroup =
    query.riskFamily === 'other' ? 'OTHER' : 'PHYSICAL_CHEMICAL';
  const [columnsOpen, setColumnsOpen] = useState(false);
  const canLoad = shouldLoadRiskTechnicalData({
    queryEnabled,
    isAllEstablishments,
    workspaceId,
  });
  const { data, isError, isLoading, refetch } = useFetchBrowseRiskTechnicalData(
    { companyId: companyId || '', workspaceId: workspaceId || '' },
    { enabled: canLoad && Boolean(companyId) },
  );

  if (!queryEnabled) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (isAllEstablishments || !workspaceId) {
    return (
      <Alert severity="info">
        Selecione um estabelecimento para ver os Dados Técnicos.
      </Alert>
    );
  }

  const visibleRisks = data ? risksForTechnicalGroup(data.risks, group) : [];
  const familyColumns =
    data?.columns?.[
      group === 'PHYSICAL_CHEMICAL' ? 'physicalChemical' : 'other'
    ];

  return (
    <Box>
      <SToolbarBar sx={{ width: '100%', mb: '16px' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
            ml: 'auto',
          }}
        >
          <SActionButton
            appearance="command"
            startIcon={<ViewColumnOutlinedIcon />}
            onClick={() => setColumnsOpen(true)}
          >
            Configurar colunas
          </SActionButton>
        </Box>
      </SToolbarBar>
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={28} />
        </Box>
      ) : null}
      {isError ? (
        <Alert
          severity="error"
          action={
            <SActionButton size="small" onClick={() => refetch()}>
              Tentar de novo
            </SActionButton>
          }
        >
          Não foi possível carregar os Dados Técnicos.
        </Alert>
      ) : null}
      {data && visibleRisks.length === 0 ? (
        <Alert severity="info">
          {group === 'PHYSICAL_CHEMICAL'
            ? 'Nenhum fator físico ou químico neste estabelecimento.'
            : 'Nenhum outro fator neste estabelecimento.'}
        </Alert>
      ) : null}
      {data && visibleRisks.length > 0 ? (
        <RiskTechnicalDataGrid
          risks={data.risks}
          group={group}
          columnPreference={familyColumns?.preference ?? null}
        />
      ) : null}
      {companyId && workspaceId ? (
        <RiskTechnicalDataColumnsDialog
          open={columnsOpen}
          companyId={companyId}
          workspaceId={workspaceId}
          family={group}
          columnPreference={familyColumns?.preference ?? null}
          columnPreferenceSource={familyColumns?.source ?? 'canonical'}
          onClose={() => setColumnsOpen(false)}
        />
      ) : null}
    </Box>
  );
}
