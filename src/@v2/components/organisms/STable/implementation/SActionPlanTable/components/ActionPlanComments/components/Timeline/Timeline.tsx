import { Box, Typography } from '@mui/material';
import { ActionPlanBrowseCommentResultModel } from '@v2/models/security/models/action-plan/action-plan-browse-comment-result.model';
import { TimelineCard } from '../TimelineCard/TimelineCard';

export const Timeline = ({
  comments,
}: {
  comments: ActionPlanBrowseCommentResultModel[];
}) => {
  const sortedComments = [...comments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        width: '100%',
        minWidth: 0,
      }}
    >
      {sortedComments.map((comment) => (
        <TimelineCard key={comment.id} comment={comment} />
      ))}
      {!sortedComments.length && (
        <Typography sx={{ color: 'text.secondary', fontSize: 14, py: '16px' }}>
          Nenhum comentário registrado.
        </Typography>
      )}
    </Box>
  );
};
