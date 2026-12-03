import { Box } from '@mui/material';
import { SModalWrapper } from '@v2/components/organisms/SModal/components/SModalWrapper/SModalWrapper';
import { ModalKeyEnum } from '@v2/hooks/useModal';
import { ActionPlanBrowseResultModel } from '@v2/models/security/models/action-plan/action-plan-browse-result.model';
import { Timeline } from './components/Timeline/Timeline';

export const ActionPlanComments = ({
  actionPlan,
}: {
  actionPlan: ActionPlanBrowseResultModel;
}) => {
  return (
    <SModalWrapper
      modalKey={ModalKeyEnum.ACTION_PLAN_COMMENT_VIEW}
      title="Comentários"
      rounded
      minWidthDesk={600}
      maxWidthDesk={760}
      closeButtonOptions={{
        text: 'Fechar',
      }}
    >
      <Box
        sx={{
          maxHeight: '65dvh',
          minHeight: 0,
          overflowY: 'auto',
          px: '2px',
          pb: '2px',
        }}
      >
        <Timeline comments={actionPlan.comments} />
      </Box>
    </SModalWrapper>
  );
};
