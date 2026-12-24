import { EsocialFormSection } from './EsocialFormSection';
import { useState } from 'react';
import { RefreshRounded } from '@mui/icons-material';
import { useQuery, useQueryClient } from 'react-query';
import { api } from 'core/services/apiClient';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { QueryEnum } from 'core/enums/query.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { biologicalDiagnosticRow } from './biological-diagnostic-row';
import { BiologicalAssessmentControls } from './BiologicalAssessmentControls';
import { biologicalExposureFromActivities } from 'core/utils/biological-annex14';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Link, Stack, Typography } from '@mui/material';
import {
  biologicalCodes,
  biologicalSourceLabel,
  evaluateBiologicalAnnex14,
} from 'core/utils/biological-annex14';
export function BiologicalAnnex14Diagnostic({
  risk,
  row,
  preview = false,
  onEdit,
  onChange,
  disabled = false,
  showProfessionalConclusion = false,
  workspaceId,
}: {
  risk: any;
  row: any;
  preview?: boolean;
  onEdit?: () => void;
  onChange?: (patch: any) => void | Promise<unknown>;
  disabled?: boolean;
  showProfessionalConclusion?: boolean;
  workspaceId?: string;
}) {
  const queryClient = useQueryClient();
  const { companyId } = useGetCompanyId();
  const coverageWorkspaceId = workspaceId || row.workspaceId;
  const coverage = useQuery<{ jobs: { id: string; name: string }[] }>(
    [
      'assessment-office-coverage',
      companyId,
      coverageWorkspaceId,
      row.riskFactorGroupDataId,
      row.id,
    ],
    async ({ signal }) =>
      (
        await api.get(
          `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/coverage`,
          { params: { workspaceId: coverageWorkspaceId }, signal },
        )
      ).data,
    {
      enabled:
        !preview &&
        !!biologicalCodes(risk).length &&
        !!companyId &&
        !!coverageWorkspaceId &&
        !!row.riskFactorGroupDataId &&
        !!row.id,
      staleTime: 0,
    },
  );
  const jobs =
    coverage.data?.jobs.filter(
      (job) =>
        !row.applicableJobs ||
        row.applicableJobs.some((item: { id: string }) => item.id === job.id),
    ) || [];
  const source = JSON.stringify([
    risk.id,
    row.id,
    row.exposure,
    row.activities,
    row.epis,
    row.probability,
    row.level,
    row.matrixSource,
    row.matrixVersionId,
    row.resolvedLegacyBand,
    risk.severity,
  ]);
  const [draft, setDraft] = useState<{ source: string; patch: any } | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [basisExpanded, setBasisExpanded] = useState(false);
  const displayedRow = biologicalDiagnosticRow(
    row,
    draft?.source === source ? draft.patch : undefined,
  );
  const change = async (patch: any) => {
    if (!onChange || saving) return;
    setDraft({ source, patch });
    setSaving(true);
    setError('');
    try {
      await onChange(patch);
    } catch {
      setDraft(null);
      setError(
        'Não foi possível salvar a escolha. A versão anterior foi preservada.',
      );
    } finally {
      setSaving(false);
    }
  };
  const refresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      if (!preview)
        await queryClient.refetchQueries(
          {
            active: true,
            predicate: (query) => {
              const key = query.queryKey;
              return (
                Array.isArray(key) &&
                key[0] === QueryEnum.RISK_DATA &&
                key[1] === companyId &&
                key.includes(row.riskFactorGroupDataId) &&
                (key.includes(row.homogeneousGroupId) || key.includes(risk.id))
              );
            },
          },
          { throwOnError: true },
        );
      setDraft(null);
    } catch {
      setError('Não foi possível atualizar a conclusão. Tente novamente.');
    } finally {
      setRefreshing(false);
    }
  };
  if (!biologicalCodes(risk).length) return null;
  const d = evaluateBiologicalAnnex14(risk, displayedRow);
  const remainder = d.conclusion.slice(d.headline.length).trim();
  const separator = remainder.match(/^[.!?]/)?.[0] || '';
  const explanation = remainder.slice(separator.length).trim();
  const criterion =
    displayedRow.activities?.biologicalConditions?.conclusionMode ===
    'PROFESSIONAL'
      ? displayedRow.activities?.biologicalConditions
          ?.professionalSanitaryInterpretation
      : displayedRow.activities?.biologicalConditions?.interpretation;
  const mode = displayedRow.activities?.biologicalConditions?.conclusionMode;
  return (
    <Stack spacing={5} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Typography color="text.primary" sx={{ fontWeight: 400 }}>
        Insalubridade — NR-15, Anexo 14{preview ? ' — prévia não salva' : ''}
      </Typography>
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={4}>
        {!preview && onEdit && (
          <SActionButton onClick={onEdit} disabled={saving || refreshing}>
            Revisar condições do Anexo 14
          </SActionButton>
        )}
        <SActionButton
          size="small"
          startIcon={<RefreshRounded sx={{ fontSize: 16 }} />}
          aria-label="Atualizar conclusão"
          title="Atualizar conclusão"
          aria-busy={refreshing}
          loading={refreshing}
          disabled={saving || disabled}
          onClick={refresh}
        >
          Atualizar conclusão
        </SActionButton>
      </Stack>
      {error && (
        <Typography variant="body2" color="error.main" role="alert">
          {error}
        </Typography>
      )}
      {!preview && (
        <BiologicalAssessmentControls
          risk={risk}
          row={displayedRow}
          key={row.id || risk.id}
          conditions={
            displayedRow.activities?.biologicalConditions || {
              version: 2,
              operations: [],
            }
          }
          exposure={
            displayedRow.exposure ??
            biologicalExposureFromActivities(displayedRow.activities)
          }
          sanitary={
            displayedRow.activities?.biologicalConditions?.operations?.some(
              (o: any) => o.kind === 'SANITARY',
            ) || false
          }
          disabled={disabled || saving || refreshing || !onChange}
          onConditionsChange={(biologicalConditions) =>
            change({
              activities: { ...displayedRow.activities, biologicalConditions },
            })
          }
          onExposureChange={(exposure) => change({ exposure })}
        />
      )}
      {(mode !== 'PROFESSIONAL' || showProfessionalConclusion) && (
        <Stack spacing={3} sx={{ overflowWrap: 'anywhere' }}>
          <Typography
            variant="body2"
            component="p"
            sx={(theme) => ({
              color:
                theme.palette.mode === 'dark'
                  ? theme.palette.primary.main
                  : theme.palette.text.primary,
              fontWeight: 700,
            })}
          >
            {d.headline}
            {separator}
          </Typography>
          {explanation && (
            <Typography
              variant="body2"
              color="text.primary"
              sx={{ whiteSpace: 'pre-wrap' }}
            >
              {explanation}
            </Typography>
          )}
        </Stack>
      )}
      {mode === 'PROFESSIONAL' &&
        !showProfessionalConclusion &&
        ['REVIEW', 'INSUFFICIENT'].includes(d.status) && (
          <Typography variant="body2" color="text.secondary" role="status">
            {d.pending.join(' ') || d.conclusion}
          </Typography>
        )}
      {!preview && (
        <Typography
          variant="body2"
          color="text.primary"
          sx={{ whiteSpace: 'pre-wrap' }}
        >
          {coverage.isError
            ? 'Não foi possível consultar os cargos abrangidos. Atualize a página para conferir a abrangência desta conclusão.'
            : coverage.isLoading || !coverageWorkspaceId
              ? 'Abrangência dos cargos ainda não confirmada.'
              : jobs.length
                ? `Esta conclusão aplica-se às condições da atividade descrita para os seguintes cargos abrangidos:\n${jobs.map((job) => `• ${job.name}`).join('\n')}`
                : 'Ainda não há cargos abrangidos. A conclusão refere-se às condições da atividade descrita.'}
        </Typography>
      )}
      <EsocialFormSection
        title="Base técnica e legal"
        expanded={basisExpanded}
        onChange={setBasisExpanded}
      >
        <Stack spacing={5}>
          {(preview || !onChange) && (
            <Typography variant="body2" color="text.primary">
              Critério da conclusão:{' '}
              {mode === 'NR15_LITERAL'
                ? 'leitura estrita da NR-15'
                : mode === 'TST'
                  ? 'Súmula 47 do TST para intermitência e Súmulas 80 e 289 do TST para EPI'
                  : mode === 'PROFESSIONAL'
                    ? 'posicionamento técnico próprio'
                    : 'ainda não confirmado'}
              .
            </Typography>
          )}
          {criterion && (preview || !onChange) && (
            <Typography variant="body2" color="text.primary">
              Critério para sanitários:{' '}
              {criterion === 'TST_448_II'
                ? 'considerando a Súmula 448, II, do TST'
                : 'sem aplicar a extensão da Súmula 448, II'}
              .
            </Typography>
          )}
          <Typography variant="body2" color="text.primary">
            {d.basis}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {preview
              ? 'Confirme o editor para aplicar os dados à avaliação.'
              : 'Resultado derivado dos dados da avaliação; o laudo utiliza a mesma regra.'}{' '}
            Restrito ao vínculo avaliado.
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={5}>
            {d.sources.map((url) => (
              <Link
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                variant="caption"
              >
                {biologicalSourceLabel(url)}
              </Link>
            ))}
          </Stack>
        </Stack>
      </EsocialFormSection>
    </Stack>
  );
}
