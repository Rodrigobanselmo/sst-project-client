import { FC } from 'react';
import { Typography } from '@mui/material';

type Props = {
  workspaceLabel?: string | null;
  isAllEstablishments?: boolean;
  isLoading?: boolean;
};

/** The header selector already identifies a single establishment. */
export const ExamRiskWorkspaceContextBanner: FC<Props> = ({
  isAllEstablishments = false,
}) => isAllEstablishments ? (
  <Typography variant="caption" color="text.secondary" display="block" role="status" sx={{ mb: 4 }}>
    Todos os estabelecimentos
  </Typography>
) : null;
