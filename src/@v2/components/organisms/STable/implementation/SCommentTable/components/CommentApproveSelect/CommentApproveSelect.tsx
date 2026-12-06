import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SSearchSelect } from '@v2/components/forms/fields/SSearchSelect/SSearchSelect';
import { Box } from '@mui/material';
import ArrowDropDown from '@mui/icons-material/ArrowDropDown';
import { CommentApprovedStatusEnum } from '@v2/models/security/enums/comment-approved-status.enum';
import { CommentBrowseResultModel } from '@v2/models/security/models/comment/comment-browse-result.model';
import { useCommentActions } from '@v2/pages/companies/action-plan/hooks/useCommentActions';
import {
  CommentApprovedMap,
  CommentApprovedMapList,
} from '../../maps/comment-approved-status-map';

export const CommentApproveSelect = ({
  companyId,
  row,
}: {
  companyId: string;
  row: CommentBrowseResultModel;
}) => {
  const { onEditManyComments, isLoading } = useCommentActions({
    companyId,
  });

  return (
    <Box onClick={(event) => event.stopPropagation()}>
      <SSearchSelect
        options={CommentApprovedMapList}
        value={CommentApprovedMapList.find(
          (option) => option.value === row.approvedStatus,
        )}
        hideSearchInput
        getOptionLabel={(option) => option.label}
        getOptionValue={(option) => option.value}
        onChange={(option) => {
          if (option)
            onEditManyComments({ ids: [row.id], status: option.value });
        }}
        component={() => (
          <SActionButton
            loading={isLoading}
            endIcon={<ArrowDropDown />}
            aria-label={`Status da revisão: ${CommentApprovedMap[row.approvedStatus].label}`}
            sx={{
              width: '100%',
              minHeight: 30,
              py: 1,
              fontSize: 12,
              ...(row.approvedStatus !== CommentApprovedStatusEnum.NONE && {
                color:
                  row.approvedStatus === CommentApprovedStatusEnum.APPROVED
                    ? 'success.main'
                    : 'error.main',
                borderColor:
                  row.approvedStatus === CommentApprovedStatusEnum.APPROVED
                    ? 'success.main'
                    : 'error.main',
              }),
            }}
          >
            {CommentApprovedMap[row.approvedStatus].label}
          </SActionButton>
        )}
      />
    </Box>
  );
};
