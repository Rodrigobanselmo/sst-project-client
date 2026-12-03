import { Box, Chip, Typography } from '@mui/material';
import { CommentTextTypeEnum } from '@v2/models/security/enums/comment-text-type.enum';
import { CommentTypeEnum } from '@v2/models/security/enums/comment-type.enum';
import { ActionPlanBrowseCommentResultModel } from '@v2/models/security/models/action-plan/action-plan-browse-comment-result.model';
import { CommnetTextTypeMap } from '@v2/pages/companies/action-plan/components/ActionPlanForms/ActionPlanCommentForm/maps/comment-text-type-map';
import { commentTypeTranslation } from '@v2/models/security/translations/comment-type.translation';

const statusColor: Record<CommentTypeEnum, string> = {
  [CommentTypeEnum.POSTPONED]: 'warning.main',
  [CommentTypeEnum.CANCELED]: 'error.main',
  [CommentTypeEnum.DONE]: 'success.main',
  [CommentTypeEnum.PROGRESS]: 'info.main',
};
const getTextTypeLabel = (type: CommentTextTypeEnum) =>
  CommnetTextTypeMap[type]?.label || 'Sem tipo';

export const TimelineCard = ({
  comment,
}: {
  comment: ActionPlanBrowseCommentResultModel;
}) => (
  <Box
    component="article"
    sx={{
      border: '1px solid',
      borderColor: comment.isApproved === false ? 'error.main' : 'divider',
      bgcolor: 'background.paper',
      borderRadius: '16px',
      p: { xs: '14px', sm: '16px 20px' },
      color: 'text.primary',
      minWidth: 0,
    }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap',
      }}
    >
      <Box
        aria-hidden
        sx={{
          bgcolor: statusColor[comment.type] || 'text.secondary',
          width: 10,
          height: 10,
          borderRadius: '50%',
          flexShrink: 0,
        }}
      />
      <Typography
        component="h3"
        sx={{ m: 0, fontSize: 14, fontWeight: 700, color: 'text.primary' }}
      >
        {comment.text?.startsWith('Eficácia revisada pelo assistente do grupo,')
          ? 'Verificação de eficácia individual'
          : comment.text?.startsWith('Copiado do item ')
            ? 'Comentário copiado'
            : comment.text?.startsWith('Status replicado do item ')
              ? 'Status replicado'
              : comment.text?.startsWith(
                    'Planejamento aplicado pelo assistente do grupo ',
                  )
                ? 'Planejamento do grupo'
                : comment.text?.startsWith('Aplicação mantida separada') ||
                    comment.text?.startsWith('Aplicação reintegrada')
                  ? 'Agrupamento da aplicação'
                  : commentTypeTranslation[comment.type]}
      </Typography>
      <Typography
        component="time"
        dateTime={new Date(comment.createdAt).toISOString()}
        sx={{ fontSize: 12, color: 'text.secondary', ml: { sm: 'auto' } }}
      >
        {comment.formatedCreatedAt}
      </Typography>
    </Box>
    {(comment.text || comment.textType || comment.isApproved != null) && (
      <Box
        sx={{
          mt: '12px',
          pl: { sm: '20px' },
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {comment.text && (
          <Typography
            sx={{
              fontSize: 14,
              lineHeight: 1.6,
              color: 'text.primary',
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
            }}
          >
            {comment.text}
          </Typography>
        )}
        {comment.textType && (
          <Chip
            size="small"
            label={getTextTypeLabel(comment.textType)}
            sx={{
              alignSelf: 'flex-start',
              bgcolor: 'action.hover',
              color: 'text.secondary',
              border: '1px solid',
              borderColor: 'divider',
              fontSize: 12,
            }}
          />
        )}
        {comment.isApproved != null && (
          <Box
            sx={{ borderTop: '1px solid', borderColor: 'divider', pt: '10px' }}
          >
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 600,
                color: (theme) =>
                  comment.isApproved
                    ? theme.palette.mode === 'dark'
                      ? theme.palette.success.light
                      : theme.palette.success.dark
                    : theme.palette.mode === 'dark'
                      ? theme.palette.error.light
                      : theme.palette.error.dark,
              }}
            >
              Status: {comment.isApproved ? 'Aprovado' : 'Reprovado'}
            </Typography>
            {comment.approvedComment && (
              <Typography
                sx={{
                  mt: '6px',
                  fontSize: 13,
                  lineHeight: 1.5,
                  color: 'text.secondary',
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                }}
              >
                Considerações: {comment.approvedComment}
              </Typography>
            )}
          </Box>
        )}
      </Box>
    )}
  </Box>
);
