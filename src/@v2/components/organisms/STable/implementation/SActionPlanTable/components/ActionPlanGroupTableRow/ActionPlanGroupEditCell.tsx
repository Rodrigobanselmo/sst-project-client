import { Box, ButtonBase, Tooltip } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { ActionPlanBrowseGroupModel } from '@v2/models/security/models/action-plan/action-plan-browse-group.model';
import { ActionPlanGroupSummaryText } from '@v2/pages/companies/action-plan/components/ActionPlanTable/components/ActionPlanGroupSummary/ActionPlanGroupSummary';
import { ActionPlanTableResponsibleSelection } from '@v2/pages/companies/action-plan/components/ActionPlanTable/components/ActionPlanTableSelection/components/ActionPlanTableResponsibleSelection';
import { ActionPlanTableStatusSelection } from '@v2/pages/companies/action-plan/components/ActionPlanTable/components/ActionPlanTableSelection/components/ActionPlanTableStatusSelection';
import { ActionPlanTableValiditySelection } from '@v2/pages/companies/action-plan/components/ActionPlanTable/components/ActionPlanTableSelection/components/ActionPlanTableValiditySelection';

export function ActionPlanGroupEditCell({
  companyId,
  group,
  field,
}: {
  companyId: string;
  group: ActionPlanBrowseGroupModel;
  field: 'responsible' | 'validDate' | 'status';
}) {
  const count = group.applicationsCount;
  const label = {
    responsible: 'responsável',
    validDate: 'prazo',
    status: 'status',
  }[field];
  const description = `Atualizar ${label} ${count === 1 ? 'da aplicação' : `de todas as ${count} aplicações`} desta recomendação`;
  // Never apply a group edit to a partial set of applications.
  if (!count || group.applications.length !== count) {
    return <ActionPlanGroupSummaryText group={group} field={field} />;
  }
  const trigger = (
    <ButtonBase
      aria-label={description}
      sx={{
        borderRadius: '999px',
        px: '8px',
        py: '3px',
        gap: '4px',
        maxWidth: '100%',
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <ActionPlanGroupSummaryText group={group} field={field} />
      <KeyboardArrowDownIcon sx={{ fontSize: '16px', flexShrink: 0 }} />
    </ButtonBase>
  );
  const props = {
    companyId,
    getIds: () =>
      group.applications.map((application) => ({
        ...application.uuid,
        grouped: !group.operationalActionId.startsWith('separate:'),
      })),
    trigger,
  };
  return (
    <Tooltip title={description} placement="top" disableInteractive>
      <Box onClick={(event) => event.stopPropagation()}>
        {field === 'responsible' ? (
          <ActionPlanTableResponsibleSelection {...props} />
        ) : field === 'status' ? (
          <ActionPlanTableStatusSelection {...props} />
        ) : (
          <ActionPlanTableValiditySelection {...props} />
        )}
      </Box>
    </Tooltip>
  );
}
