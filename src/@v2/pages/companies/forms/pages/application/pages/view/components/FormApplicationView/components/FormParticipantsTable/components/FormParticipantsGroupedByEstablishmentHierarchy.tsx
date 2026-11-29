import { groupedParticipantsTableSx } from './grouped-participants.styles';
import { buildEstablishmentHierarchyAggregates } from '@v2/models/form/helpers/form-participants-aggregate-by-establishment-hierarchy';
import {
  filterParentChildDiagnosticGroups,
  INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
  type RecorteDiagnosticFilterParams,
} from '@v2/models/form/helpers/form-participants-diagnostic-group-filters';
import {
  getEstablishmentHierarchyHeaderColumnLabel,
  getEstablishmentHierarchyMissingLabel,
  getEstablishmentHierarchySelectLabel,
  type EstablishmentHierarchyGroupingConfig,
} from '@v2/models/form/helpers/form-participants-hierarchy-grouping.config';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { getResponseRateBarColor } from '@v2/models/form/helpers/form-participants-response-rate-colors';
import type { FormParticipantsBrowseResultModel } from '@v2/models/form/models/form-participants/form-participants-browse-result.model';
import {
  Alert,
  Box,
  LinearProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Fragment, useMemo } from 'react';

type Props = {
  rows: FormParticipantsBrowseResultModel[];
  config: EstablishmentHierarchyGroupingConfig;
  isLoading: boolean;
  fetchCap: number;
  isPartialFetch: boolean;
  diagnosticFilter?: RecorteDiagnosticFilterParams;
};

function ResponseRateBar({ percent }: { percent: number }) {
  const barColor = getResponseRateBarColor(percent);
  const barW = Math.min(100, Math.max(0, percent));

  return (
    <LinearProgress
      variant="determinate"
      value={barW}
      sx={{
        height: 12,
        borderRadius: 6,
        backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(148, 163, 184, 0.12)' : '#e0e0e0',
        boxShadow: (theme) => theme.palette.mode === 'dark' ? 'inset 0 0 0 1px rgba(148, 163, 184, 0.28)' : 'none',
        '& .MuiLinearProgress-bar': {
          backgroundColor: barColor,
          borderRadius: 6,
        },
      }}
    />
  );
}

function formatPercent(value: number) {
  return `${value.toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  })}%`;
}

export const FormParticipantsGroupedByEstablishmentHierarchy = ({
  rows,
  config,
  isLoading,
  fetchCap,
  isPartialFetch,
  diagnosticFilter = INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
}: Props) => {
  const typeLabels = useHierarchyTypeLabels();
  const groups = useMemo(
    () =>
      filterParentChildDiagnosticGroups(
        buildEstablishmentHierarchyAggregates(
          rows,
          config.hierarchyType,
          getEstablishmentHierarchyMissingLabel(config, typeLabels),
        ),
        (est) => est.hierarchyGroups,
        (est, hierarchyGroups, metrics) => ({
          ...est,
          hierarchyGroups,
          ...metrics,
        }),
        diagnosticFilter,
      ),
    [rows, config, typeLabels, diagnosticFilter],
  );

  if (isLoading) {
    return (
      <Typography color="text.secondary" sx={{ py: 3 }}>
        {`Carregando agrupamento ${getEstablishmentHierarchySelectLabel(config, typeLabels).toLocaleLowerCase('pt-BR')}…`}
      </Typography>
    );
  }

  return (
    <Box sx={{ mb: 2 }}>
      {isPartialFetch ? (
        <Alert severity="warning" sx={{ mb: 2 }}>
          O recorte tem mais de {fetchCap} participantes. O agrupamento usa apenas
          os primeiros {fetchCap} registros carregados; os totais podem estar
          incompletos. O resumo do topo continua refletindo o recorte completo.
        </Alert>
      ) : null}

      <Table component={Paper} size="small" variant="outlined" sx={groupedParticipantsTableSx}>
        <TableHead>
          <TableRow>
            <TableCell>
              {getEstablishmentHierarchyHeaderColumnLabel(config, typeLabels)}
            </TableCell>
            <TableCell align="center">Participantes</TableCell>
            <TableCell align="center">Responderam</TableCell>
            <TableCell align="center">Não responderam</TableCell>
            <TableCell align="center">Taxa</TableCell>
            <TableCell align="center" sx={{ minWidth: 180 }}>Resposta</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {groups.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6}>
                <Typography color="text.secondary" variant="body2">
                  Nenhum participante no recorte.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            groups.map((est) => (
              <Fragment key={est.establishmentLabel}>
                <TableRow sx={{ backgroundColor: 'action.hover' }}>
                  <TableCell>
                    <Typography fontWeight={700}>
                      {est.establishmentLabel}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700}>{est.total}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700}>{est.responded}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700}>{est.notResponded}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700}>
                      {formatPercent(est.responseRatePercent)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <ResponseRateBar percent={est.responseRatePercent} />
                  </TableCell>
                </TableRow>
                {est.hierarchyGroups.map((group) => (
                  <TableRow
                    key={`${est.establishmentLabel}-${group.groupLabel}`}
                  >
                    <TableCell sx={{ pl: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        {group.groupLabel}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">{group.total}</TableCell>
                    <TableCell align="center">{group.responded}</TableCell>
                    <TableCell align="center">{group.notResponded}</TableCell>
                    <TableCell align="center">
                      {formatPercent(group.responseRatePercent)}
                    </TableCell>
                    <TableCell>
                      <ResponseRateBar percent={group.responseRatePercent} />
                    </TableCell>
                  </TableRow>
                ))}
              </Fragment>
            ))
          )}
        </TableBody>
      </Table>
    </Box>
  );
};
