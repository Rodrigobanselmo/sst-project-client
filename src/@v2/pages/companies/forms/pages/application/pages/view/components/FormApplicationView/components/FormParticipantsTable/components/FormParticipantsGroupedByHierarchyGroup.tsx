import { groupedParticipantsTableSx } from './grouped-participants.styles';
import {
  buildHierarchyGroupAggregates,
  type HierarchyGroupForParticipants,
} from '@v2/models/form/helpers/form-participants-aggregate-by-hierarchy-group';
import {
  filterFlatDiagnosticGroups,
  INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
  type RecorteDiagnosticFilterParams,
} from '@v2/models/form/helpers/form-participants-diagnostic-group-filters';
import type { HierarchyGroupGroupingConfig } from '@v2/models/form/helpers/form-participants-hierarchy-grouping.config';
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
import { useMemo } from 'react';

type Props = {
  rows: FormParticipantsBrowseResultModel[];
  hierarchyGroups: HierarchyGroupForParticipants[];
  config: HierarchyGroupGroupingConfig;
  isLoading: boolean;
  fetchCap: number;
  isPartialFetch: boolean;
  diagnosticFilter?: RecorteDiagnosticFilterParams;
};

function formatPercent(value: number) {
  return `${value.toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  })}%`;
}

export const FormParticipantsGroupedByHierarchyGroup = ({
  rows,
  hierarchyGroups,
  config,
  isLoading,
  fetchCap,
  isPartialFetch,
  diagnosticFilter = INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
}: Props) => {
  const aggregates = useMemo(
    () =>
      filterFlatDiagnosticGroups(
        buildHierarchyGroupAggregates(rows, hierarchyGroups),
        diagnosticFilter,
      ),
    [rows, hierarchyGroups, diagnosticFilter],
  );

  if (isLoading) {
    return (
      <Typography color="text.secondary" sx={{ py: 3 }}>
        {config.loadingMessage}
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
            <TableCell>{config.columnLabel}</TableCell>
            <TableCell align="center">Participantes</TableCell>
            <TableCell align="center">Responderam</TableCell>
            <TableCell align="center">Não responderam</TableCell>
            <TableCell align="center">Taxa</TableCell>
            <TableCell align="center" sx={{ minWidth: 180 }}>Resposta</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {aggregates.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6}>
                <Typography color="text.secondary" variant="body2">
                  Nenhum participante no recorte.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            aggregates.map((g) => {
              const barColor = getResponseRateBarColor(g.responseRatePercent);
              const barW = Math.min(100, Math.max(0, g.responseRatePercent));
              return (
                <TableRow data-hierarchy-leaf="true" key={g.label}>
                  <TableCell>
                    <Typography fontWeight={600}>{g.label}</Typography>
                  </TableCell>
                  <TableCell align="center">{g.total}</TableCell>
                  <TableCell align="center">{g.responded}</TableCell>
                  <TableCell align="center">{g.notResponded}</TableCell>
                  <TableCell align="center">
                    {formatPercent(g.responseRatePercent)}
                  </TableCell>
                  <TableCell>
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
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </Box>
  );
};
