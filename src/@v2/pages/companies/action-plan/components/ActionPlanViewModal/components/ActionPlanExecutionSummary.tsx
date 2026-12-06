import { Box, Typography, useTheme, alpha } from '@mui/material';
import { ActionPlanReadModel } from '@v2/models/security/models/action-plan/action-plan-read.model';
import { ActionPlanValidDateSelect } from '@v2/components/organisms/STable/implementation/SActionPlanTable/components/ActionPlanValidDateSelect/ActionPlanValidDateSelect';
import { ActionPlanResponsibleSelect } from '@v2/components/organisms/STable/implementation/SActionPlanTable/components/ActionPlanResponsibleSelect/ActionPlanResponsibleSelect';
import { SSelectButtonRow } from '@v2/components/organisms/STable/addons/addons-rows/SSelectButtonRow/SSelectButtonRow';
import {
  ActionPlanStatusTypeList,
  ActionPlanStatusTypeMap,
} from '@v2/components/organisms/STable/implementation/SActionPlanTable/maps/action-plan-status-type-map';
import { useActionPlanStatusActions } from '@v2/pages/companies/action-plan/hooks/useActionPlanStatusActions';

export const ActionPlanExecutionSummary = ({
  actionPlan,
}: {
  actionPlan: ActionPlanReadModel;
}) => {
  const theme = useTheme();
  const { onEditActionPlanStatus, isLoading } = useActionPlanStatusActions({
    companyId: actionPlan.companyId,
  });
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        '&& [data-row-control]': {
          minHeight: '42px',
          width: '100%',
          borderRadius: '999px',
          px: '12px',
          bgcolor: alpha(theme.palette.background.paper, 0.72),
          backdropFilter: 'blur(10px)',
          boxShadow: `inset 0 1px 0 ${alpha(theme.palette.common.white, 0.1)}`,
        },
        '&& [data-row-control] p': { fontSize: '14px', color: 'text.primary' },
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
          gap: '16px',
          alignItems: 'start',
        }}
      >
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 600, mb: '8px' }}>
            Status de execução
          </Typography>
          <SSelectButtonRow
            minWidth="100%"
            schema={{
              color: theme.palette.text.primary,
              iconColor: theme.palette.text.primary,
              borderColor: theme.palette.divider,
              backgroundColor: theme.palette.background.paper,
            }}
            borderRadius="999px"
            label={ActionPlanStatusTypeMap[actionPlan.status].label}
            startAddon={ActionPlanStatusTypeMap[actionPlan.status].startAddon}
            options={ActionPlanStatusTypeList}
            loading={isLoading}
            onSelect={(status) =>
              onEditActionPlanStatus({ uuid: actionPlan.uuid, status })
            }
          />
        </Box>
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 600, mb: '8px' }}>
            Responsável
          </Typography>
          <ActionPlanResponsibleSelect
            companyId={actionPlan.companyId}
            row={actionPlan}
          />
        </Box>
        <Box>
          <Typography sx={{ fontSize: '14px', fontWeight: 600, mb: '8px' }}>
            Prazo
          </Typography>
          <ActionPlanValidDateSelect
            companyId={actionPlan.companyId}
            row={actionPlan}
          />
        </Box>
      </Box>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        As alterações são aplicadas a este vínculo da medida. Mudanças de prazo
        e de andamento seguem o mesmo registro de justificativas e histórico
        usado na tabela.
      </Typography>
      {!actionPlan.validDate && (
        <Typography variant="body2">
          Sem prazo calculado. O cálculo automático exige a classificação do
          risco e o início da vigência do plano. A regra atual conta os meses a
          partir dessa vigência; você também pode definir um prazo manual acima,
          com justificativa. A prioridade populacional da coluna Expostos não
          substitui a classificação do risco ocupacional.
        </Typography>
      )}
    </Box>
  );
};
