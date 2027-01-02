import React from 'react';
import ArrowForward from '@mui/icons-material/ArrowForward';
import { Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { applicationIssueCount, type ApplicationIssue } from './heat-application-issues';

export function HeatApplicationIssues({ issues, onReview }: {
  issues: ApplicationIssue[];
  onReview: (id: string) => void;
}) {
  if (!issues.length) return null;
  return (
    <Stack spacing={2} sx={{ borderLeft: 3, borderColor: 'error.main', pl: 3, color: 'text.primary', overflowWrap: 'anywhere' }}>
      <Typography fontWeight={700}>{applicationIssueCount(issues.length)}</Typography>
      {issues.map(issue => (
        <Stack key={issue.id} alignItems="flex-start">
          <Typography fontWeight={600}>{issue.name}</Typography>
          <Typography variant="body2">{issue.message}</Typography>
          <SActionButton type="button" appearance="command" onClick={() => onReview(issue.id)}>
            <ArrowForward fontSize="small" /> Revisar vínculo em 4.3.3
          </SActionButton>
        </Stack>
      ))}
    </Stack>
  );
}
