import { ActionPlanFieldGuidance } from './ActionPlanFieldGuidance';
import { Box } from '@mui/material';
import { SText } from '@v2/components/atoms/SText/SText';
import { ActionPlanReadModel } from '@v2/models/security/models/action-plan/action-plan-read.model';
import { ActionPlanStatusTypeTranslate } from '@v2/models/security/translations/action-plan-status-type.translaton';
import { dateUtils } from '@v2/utils/date-utils';

export const ActionPlanExecutionSummary = ({
  actionPlan,
}: {
  actionPlan: ActionPlanReadModel;
}) => {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        gap: '6px 16px',
        '& p': { m: 0, fontSize: 13 },
      }}
    >
      <ActionPlanFieldGuidance
        label="Status de execução"
        help="Indica o andamento da implantação da medida. Altere o status na coluna Status da tabela. Concluído ou Cancelado habilita o registro da eficácia."
        compact
      >
        <SText fontSize={15} mb={3}>
          Status:{' '}
          {ActionPlanStatusTypeTranslate[actionPlan.status] ??
            actionPlan.status}
        </SText>
      </ActionPlanFieldGuidance>
      <ActionPlanFieldGuidance
        label="Prazo"
        help="Data limite cadastrada para esta medida. Pode ser ajustada na coluna Prazo da tabela."
        compact
      >
        <SText fontSize={15} mb={3}>
          Prazo:{' '}
          {actionPlan.validDate
            ? dateUtils(actionPlan.validDate).format('DD/MM/YYYY')
            : 'Sem prazo'}
        </SText>
      </ActionPlanFieldGuidance>
      <ActionPlanFieldGuidance
        label="Responsável"
        help="Pessoa designada para a execução da medida. Pode ser definida na coluna Responsável da tabela."
        compact
      >
        <SText fontSize={15} mb={3}>
          Responsável: {actionPlan.responsible?.name || 'Não definido'}
        </SText>
      </ActionPlanFieldGuidance>
      <ActionPlanFieldGuidance
        label="Trabalhadores expostos"
        help="Quantidade de trabalhadores expostos informada para este vínculo de risco e origem. Não representa a soma de todas as aplicações agrupadas."
        compact
      >
        <SText fontSize={15}>
          Trabalhadores expostos: {actionPlan.exposedWorkersCount}
        </SText>
      </ActionPlanFieldGuidance>
    </Box>
  );
};
