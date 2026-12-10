import { FormApplicationPagesProvider } from './components/FormApplicationPagesNavigation';
import { FormsNavigation } from '../../../../components/FormsNavigation';
import { FormApplicationNavigation } from './components/FormApplicationNavigation';
import { useQuery } from '@tanstack/react-query';
import { api } from 'core/services/apiClient';
import {
  CoordinatorChecklistView,
  ChecklistContext,
} from './components/CoordinatorChecklistView';
import { SContainer } from 'components/atoms/SContainer';
import { SHeaderTag } from 'components/atoms/SHeaderTag/SHeaderTag';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Typography,
} from '@mui/material';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

const FormApplicationViewClientOnly = dynamic(
  () =>
    import('./components/FormApplicationView/FormApplicationView').then(
      (mod) => mod.FormApplicationView,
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
          Carregando dados da aplicação...
        </Typography>
      </Box>
    ),
  },
);

export const FormViewPage = () => {
  const router = useRouter();
  const companyId = router.query.companyId as string;
  const formApplicationId = router.query.id as string;

  const context = useQuery({
    queryKey: ['form-execution-context', companyId, formApplicationId],
    enabled: !!companyId && !!formApplicationId,
    retry: false,
    queryFn: async () =>
      (
        await api.get<ChecklistContext>(
          `/v2/companies/${companyId}/forms/execution-applications/${formApplicationId}`,
        )
      ).data,
  });

  return (
    <FormApplicationPagesProvider key={`${companyId}:${formApplicationId}`}>
      <SHeaderTag
        title={
          context.data?.internal
            ? 'Verificação interna do coordenador'
            : 'Formulários'
        }
      />
      <SContainer>
        <FormsNavigation companyId={companyId}>
          {context.data && !context.data.internal && (
            <FormApplicationNavigation
              key={`${companyId}-${formApplicationId}`}
              companyId={companyId}
              applicationId={formApplicationId}
            />
          )}
        </FormsNavigation>
        {context.isError ? (
          <Alert severity="error" sx={{ borderRadius: '24px', my: '24px' }}>
            Não foi possível carregar esta aplicação. Confira seu acesso e tente
            novamente.
            <Button
              onClick={() => void context.refetch()}
              sx={{ borderRadius: '999px' }}
            >
              Tentar novamente
            </Button>
          </Alert>
        ) : !context.data ? (
          <Box
            sx={{
              py: '48px',
              display: 'flex',
              alignItems: 'center',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <CircularProgress size={28} />
            <Typography>Carregando aplicação…</Typography>
          </Box>
        ) : context.data.internal ? (
          <CoordinatorChecklistView
            companyId={companyId}
            applicationId={formApplicationId}
            context={context.data}
          />
        ) : (
          <FormApplicationViewClientOnly
            key={`${companyId}-${formApplicationId}`}
            companyId={companyId}
            formApplicationId={formApplicationId}
          />
        )}
      </SContainer>
    </FormApplicationPagesProvider>
  );
};
