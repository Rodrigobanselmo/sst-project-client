import { useState } from 'react';
import { useAuth } from 'core/contexts/AuthContext';
import { usePermissionsAccess } from '@v2/hooks/usePermissionsAccess';
import { ActionPlanReplicationDialog } from './ActionPlanReplicationDialog';
import {
  alpha,
  lighten,
  darken,
  getContrastRatio,
  useTheme,
} from '@mui/material';
import { ActionPlanStatusEnum } from '@v2/models/security/enums/action-plan-status.enum';
import { SSelectButtonRow } from '@v2/components/organisms/STable/addons/addons-rows/SSelectButtonRow/SSelectButtonRow';
import { ActionPlanBrowseResultModel } from '@v2/models/security/models/action-plan/action-plan-browse-result.model';
import { useActionPlanStatusActions } from '@v2/pages/companies/action-plan/hooks/useActionPlanStatusActions';
import {
  ActionPlanStatusTypeList,
  ActionPlanStatusTypeMap,
} from '../../maps/action-plan-status-type-map';

export const ActionPlanStatusSelect = ({
  companyId,
  row,
  applications,
}: {
  companyId: string;
  row: ActionPlanBrowseResultModel;
  applications?: ActionPlanBrowseResultModel[];
}) => {
  const { onEditActionPlanStatus, isLoading } = useActionPlanStatusActions({
    companyId,
  });

  const { user } = useAuth();
  const { isMasterAdmin } = usePermissionsAccess();
  const [replicate, setReplicate] = useState(false);
  const canReplicate =
    applications &&
    applications.length > 1 &&
    (isMasterAdmin ||
      (user?.id &&
        row.responsible &&
        String(row.responsible.id) === String(user.id)));
  const theme = useTheme();
  const original = ActionPlanStatusTypeMap[row.status].schema;
  const dark = theme.palette.mode === 'dark';
  let color =
    row.status === ActionPlanStatusEnum.PENDING
      ? theme.palette.text.secondary
      : row.status === ActionPlanStatusEnum.CANCELED ||
          row.status === ActionPlanStatusEnum.REJECTED
        ? dark
          ? theme.palette.error.light
          : theme.palette.error.dark
        : original.color;
  if (row.status !== ActionPlanStatusEnum.DONE) {
    for (
      let i = 0;
      i < 16 &&
      Math.min(
        getContrastRatio(color, theme.palette.background.paper),
        getContrastRatio(color, theme.palette.background.default),
      ) < 4.5;
      i++
    ) {
      color = dark ? lighten(color, 0.12) : darken(color, 0.12);
    }
  }
  const schema =
    row.status === ActionPlanStatusEnum.DONE
      ? original
      : {
          color,
          iconColor: color,
          borderColor: color,
          backgroundColor: alpha(color, 0.06),
        };

  return (
    <>
      <SSelectButtonRow
        extraActions={
          canReplicate
            ? [
                {
                  label: 'Aplicar status e comentários aos demais do grupo',
                  onClick: () => setReplicate(true),
                },
              ]
            : undefined
        }
        loading={isLoading}
        label={ActionPlanStatusTypeMap[row.status].label}
        options={ActionPlanStatusTypeList}
        schema={schema}
        onSelect={(status) =>
          onEditActionPlanStatus({ uuid: row.uuid, status })
        }
        minWidth={95}
        borderRadius="999px"
      />
      {replicate && applications && (
        <ActionPlanReplicationDialog
          companyId={companyId}
          source={row}
          applications={applications}
          onClose={() => setReplicate(false)}
        />
      )}
    </>
  );
};
