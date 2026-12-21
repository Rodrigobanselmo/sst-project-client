import dynamic from 'next/dynamic';
import { useCallback } from 'react';
import { useRouter } from 'next/router';

import { Box, CircularProgress, Typography } from '@mui/material';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';

import { ConsolidatedViewTab } from './consolidated-view-tab.types';
import { FormConsolidatedNavigation } from './components/FormConsolidatedNavigation';

const FormConsolidatedViewClientOnly = dynamic(
  () =>
    import('./components/FormConsolidatedView/FormConsolidatedView').then(
      (mod) => mod.FormConsolidatedView,
    ),
  {
    ssr: false,
    loading: () => (
      <Box
        sx={{
          py: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <CircularProgress size={28} />
        <Typography variant="body2" color="text.secondary">
          Carregando visão consolidada...
        </Typography>
      </Box>
    ),
  },
);

const parseApplicationIds = (value: string | string[] | undefined) => {
  if (!value) return [];
  const raw = Array.isArray(value) ? value.join(',') : value;

  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const parseActiveTab = (
  value: string | string[] | undefined,
): ConsolidatedViewTab => {
  if (value === 'participants') return 'participants';
  if (value === 'charts') return 'charts';
  if (value === 'indicators') return 'indicators';
  if (value === 'risk-analysis') return 'risk-analysis';
  if (value === 'narrative') return 'indicators';
  return 'summary';
};

export const FormConsolidatedViewPage = () => {
  const router = useRouter();
  const companyGroupId = Number(router.query.businessGroupId || 0);
  const applicationIds = parseApplicationIds(router.query.applicationIds);
  const activeTab = parseActiveTab(router.query.tab);

  const openTab = useCallback(
    (tab: ConsolidatedViewTab) => {
      if (activeTab === tab) return;

      void router.push(
        {
          pathname: router.pathname,
          query: {
            ...router.query,
            tab,
          },
        },
        undefined,
        { shallow: true },
      );
    },
    [activeTab, router],
  );

  return (
    <>
      <SHeaderTag title="Formulários consolidados" />
      <SContainer>
        <FormConsolidatedNavigation
          companyId={
            typeof router.query.companyId === 'string'
              ? router.query.companyId
              : ''
          }
          activeTab={activeTab}
          onChange={openTab}
        />

        <FormConsolidatedViewClientOnly
          companyGroupId={companyGroupId}
          applicationIds={applicationIds}
          activeTab={activeTab}
          onOpenParticipantsTab={() => openTab('participants')}
          onOpenChartsTab={() => openTab('charts')}
          onOpenIndicatorsTab={() => openTab('indicators')}
          onOpenRiskAnalysisTab={() => openTab('risk-analysis')}
        />
      </SContainer>
    </>
  );
};
