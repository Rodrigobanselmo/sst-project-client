import { Box, Button, Chip, Typography } from '@mui/material';
import { ActionPlanFormsResource } from '@v2/pages/companies/action-plan/components/ActionPlanViewModal/components/ActionPlanFormsResource';
import { checklistControlsSx } from '@v2/pages/companies/action-plan/components/ActionPlanViewModal/components/ChecklistReviewDialog';

export type ChecklistContext = {
  internal: boolean;
  name?: string;
  scopes?: {
    workspaceId: string;
    riskDataId: string;
    recommendationId: string;
  }[];
};
export function CoordinatorChecklistView({
  companyId,
  applicationId,
  context,
}: {
  companyId: string;
  applicationId: string;
  context: ChecklistContext;
}) {
  const scope = context.scopes?.[0];
  return (
    <Box
      sx={{
        maxWidth: '1120px',
        mx: 'auto',
        py: '16px',
        ...checklistControlsSx,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
          mb: '28px',
        }}
      >
        <Box sx={{ flex: '1 1 320px' }}>
          <Chip
            label="Verificação interna do coordenador"
            size="small"
            sx={{ mb: '12px', borderRadius: '999px' }}
          />
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: '25px', md: '30px' },
              fontWeight: 700,
              lineHeight: 1.3,
              overflowWrap: 'anywhere',
            }}
          >
            {context.name}
          </Typography>
          <Typography
            sx={{
              mt: '12px',
              maxWidth: '760px',
              color: 'text.secondary !important',
              lineHeight: 1.6,
            }}
          >
            Confira os pontos planejados, registre evidências e acompanhe as
            revisões. Esta verificação é preenchida pelo coordenador ou
            responsável pelo acompanhamento.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <Button
            component="a"
            href={`/dashboard/empresas/${companyId}/formularios/aplicados`}
            variant="outlined"
          >
            Voltar aos formulários aplicados
          </Button>
          <Button
            component="a"
            href={`/dashboard/empresas/${companyId}/plano-de-acao${scope ? `?tabWorkspaceId=${scope.workspaceId}` : ''}`}
            variant="outlined"
          >
            Ir ao plano de ação
          </Button>
        </Box>
      </Box>
      <Box
        sx={{
          p: { xs: '20px', sm: '28px' },
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '28px',
          bgcolor: 'background.paper',
          mb: '20px',
        }}
      >
        <Typography component="h2" sx={{ fontSize: '17px', fontWeight: 700 }}>
          Quem preenche e para quê
        </Typography>
        <Typography variant="body2" sx={{ mt: '8px', lineHeight: 1.7 }}>
          O coordenador registra o que já foi verificado na prática. Este
          checklist não é enviado aos trabalhadores. Pesquisas com trabalhadores
          são instrumentos separados, aplicados conforme o planejamento. Para
          voltar a esta tela, acesse Formulários → Formulários Aplicados e
          clique no nome desta verificação. Modelos de Formulário reúne os
          modelos reutilizáveis; o acompanhamento e o histórico ficam na
          aplicação.
        </Typography>
      </Box>
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '28px',
          bgcolor: 'background.paper',
          overflow: 'hidden',
        }}
      >
        {scope ? (
          <ActionPlanFormsResource
            companyId={companyId}
            scope={scope}
            applicationId={applicationId}
            standalone
          />
        ) : (
          <Box sx={{ p: '24px' }}>
            <Typography>
              O vínculo com a medida foi desfeito ou está indisponível. As
              revisões permanecem preservadas. Vincule o checklist novamente
              pela etapa de Execução e evidências para continuar o
              acompanhamento.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
