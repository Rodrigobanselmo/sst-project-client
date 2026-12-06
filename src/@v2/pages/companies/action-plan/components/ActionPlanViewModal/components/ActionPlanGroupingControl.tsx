import { planningIdentifier } from './ActionPlanGroupPlanning';
import { useState } from 'react';
import { Alert, Box, FormControlLabel, Switch, alpha } from '@mui/material';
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
      sx={(theme) => ({
        mt: '12px',
        pt: '12px',
        borderTop: '1px solid',
        borderColor:
          theme.palette.mode === 'dark'
            ? alpha(theme.palette.common.white, 0.3)
            : theme.palette.divider,
      })}
    >
      {error && <Alert severity="error">{error}</Alert>}
      <FormControlLabel
        sx={{
          m: 0,
          alignItems: 'flex-start',
          '& .MuiSwitch-root': { mt: '-7px', mr: '4px', flexShrink: 0 },
        }}
        control={
          <Switch
            inputProps={{ 'aria-label': 'Manter esta aplicação separada' }}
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
        label={
          <Box component="span" sx={{ fontSize: '14px', lineHeight: 1.6 }}>
            <Box component="strong" sx={{ fontWeight: 700 }}>
              Manter esta aplicação separada
            </Box>
            <Box component="span" sx={{ color: 'text.secondary' }}>
              {' — '}
              {value
                ? 'Esta aplicação não participa das operações do grupo. Desative para voltar ao agrupamento automático.'
                : 'Ative para trabalhar com esta aplicação individualmente. Dados e histórico serão preservados.'}
            </Box>
          </Box>
        }
      />
    </Box>
  );
}
