import { planningIdentifier } from './ActionPlanGroupPlanning';
import { useState } from 'react';
import { Alert, Box, FormControlLabel, Switch } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from 'core/contexts/AuthContext';
import { usePermissionsAccess } from '@v2/hooks/usePermissionsAccess';
import { api } from 'core/services/apiClient';
import { QueryKeyActionPlanEnum } from '@v2/constants/enums/action-plan-query-key.enum';
import { ActionPlanReadModel } from '@v2/models/security/models/action-plan/action-plan-read.model';
export function ActionPlanGroupingControl({
  actionPlan,
  companyId,
}: {
  actionPlan: ActionPlanReadModel;
  companyId: string;
}) {
  const query = useQueryClient();
  const { user } = useAuth();
  const { isMasterAdmin } = usePermissionsAccess();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [excluded, setExcluded] = useState<boolean | null>(null);
  const canEdit =
    isMasterAdmin ||
    (user?.id && String(user.id) === actionPlan.responsible?.id);
  if (!canEdit) return null;
  const value = excluded ?? actionPlan.groupingExcluded;
  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '16px',
        p: '12px 16px',
      }}
    >
      {error && <Alert severity="error">{error}</Alert>}
      <FormControlLabel
        control={
          <Switch
            checked={value}
            disabled={busy}
            onChange={async (_, checked) => {
              setBusy(true);
              setError('');
              try {
                await api.post(
                  `/v2/companies/${encodeURIComponent(companyId)}/action-plans/group-planning/grouping`,
                  {
                    source: planningIdentifier(actionPlan.uuid),
                    excluded: checked,
                  },
                );
                setExcluded(checked);
                await Promise.all(
                  [
                    QueryKeyActionPlanEnum.ACTION_PLAN,
                    QueryKeyActionPlanEnum.ACTION_PLAN_COMMENT,
                  ].map((key) =>
                    query.invalidateQueries({ queryKey: [key, companyId] }),
                  ),
                );
              } catch {
                setError(
                  'Não foi possível alterar o agrupamento. Tente novamente.',
                );
              } finally {
                setBusy(false);
              }
            }}
          />
        }
        label="Manter esta aplicação separada"
      />
      <Box sx={{ color: 'text.secondary', fontSize: 12 }}>
        {value
          ? 'Esta aplicação não participa das operações do grupo. Desative para voltar ao agrupamento automático.'
          : 'Ative para trabalhar com esta aplicação individualmente. Dados e histórico serão preservados.'}
      </Box>
    </Box>
  );
}
