import { useState } from 'react';
import { useQueryClient } from 'react-query';
import { Box, Link, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { QueryEnum } from 'core/enums/query.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import {
  BENZENE_SOURCE,
  BENZENE_PREVENTION_SOURCE,
  isBenzeneRisk,
} from 'core/utils/benzene-assessment';
import { benzeneConclusionPresentation } from 'core/utils/benzene-conclusion-presentation';
import { EsocialFormSection } from './EsocialFormSection';
import { BenzenePreventionPgr } from './BenzenePreventionPgr';
import { AssessmentJobCoverage } from './AssessmentJobCoverage';

export function BenzeneDiagnostic({
  risk,
  row,
  onEdit,
  disabled,
  workspaceId,
}: {
  risk: any;
  row: any;
  onEdit?: () => void;
  disabled?: boolean;
  workspaceId?: string;
}) {
  const query = useQueryClient();
  const { companyId } = useGetCompanyId();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [basisExpanded, setBasisExpanded] = useState(false);
  if (!isBenzeneRisk(risk)) return null;
  const conclusion = benzeneConclusionPresentation(risk, row);
  return (
    <Stack
      spacing={5}
      sx={{ minWidth: 0, color: 'text.primary', overflowWrap: 'anywhere' }}
    >
      <Typography color="text.primary" sx={{ fontWeight: 400 }}>
        Insalubridade — Benzeno — conclusão da avaliação
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={4}>
        {onEdit && (
          <SActionButton onClick={onEdit} disabled={disabled || refreshing}>
            Revisar enquadramento e posicionamento técnico
          </SActionButton>
        )}
        <SActionButton
          loading={refreshing}
          disabled={disabled}
          onClick={async () => {
            setRefreshing(true);
            setError('');
            try {
              await query.refetchQueries(
                {
                  active: true,
                  predicate: (q) =>
                    Array.isArray(q.queryKey) &&
                    q.queryKey[0] === QueryEnum.RISK_DATA &&
                    q.queryKey[1] === companyId,
                },
                { throwOnError: true },
              );
            } catch {
              setError('Não foi possível atualizar os dados da avaliação.');
            } finally {
              setRefreshing(false);
            }
          }}
        >
          Atualizar conclusão
        </SActionButton>
      </Stack>
      {error && (
        <Typography variant="body2" color="error.main" role="alert">
          {error}
        </Typography>
      )}
      <Typography variant="body2" color="text.primary">
        <Box
          component="strong"
          sx={(theme) => ({
            color:
              theme.palette.mode === 'dark'
                ? theme.palette.primary.main
                : 'inherit',
            fontWeight: 700,
          })}
        >
          {conclusion.headline}
        </Box>
      </Typography>
      {conclusion.paragraphs.map((paragraph, index) => (
        <Typography
          key={index}
          variant="body2"
          color="text.primary"
          sx={{ whiteSpace: 'pre-wrap' }}
        >
          {paragraph}
        </Typography>
      ))}
      <AssessmentJobCoverage row={row} workspaceId={workspaceId} />
      <EsocialFormSection
        title="Base técnica e legal"
        expanded={basisExpanded}
        onChange={setBasisExpanded}
      >
        <Stack spacing={5}>
          <Typography variant="body2" color="text.primary">
            {conclusion.basis}
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={5}>
            <Link
              href={BENZENE_SOURCE}
              target="_blank"
              rel="noopener noreferrer"
              variant="caption"
            >
              NR-15 · Anexo 13 · página 101
            </Link>
            <Link
              href="/biblioteca/nr15-texto-oficial-2025.pdf#page=2"
              target="_blank"
              rel="noopener noreferrer"
              variant="caption"
            >
              NR-15 · Eliminação e neutralização · página 2
            </Link>
            <Link
              href={BENZENE_PREVENTION_SOURCE}
              target="_blank"
              rel="noopener noreferrer"
              variant="caption"
            >
              NR-15 · Anexo 13-A · Gestão e prevenção · página 104
            </Link>
          </Stack>
        </Stack>
      </EsocialFormSection>
      <BenzenePreventionPgr risk={risk} row={row} />
    </Stack>
  );
}
