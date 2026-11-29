import { HierarchyExpandButton } from './HierarchyExpandButton';
import { groupedParticipantsTableSx } from './grouped-participants.styles';
import {
  buildSectorWithHierarchyGroupAggregates,
  type HierarchyGroupForParticipants,
} from '@v2/models/form/helpers/form-participants-aggregate-by-hierarchy-group';
import {
  filterParentChildDiagnosticGroups,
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
import { Fragment, useMemo, useState } from 'react';

type Props = {
  rows: FormParticipantsBrowseResultModel[];
  hierarchyGroups: HierarchyGroupForParticipants[];
  config: HierarchyGroupGroupingConfig;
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

export const FormParticipantsGroupedBySectorWithHierarchyGroup = ({
  rows,
  hierarchyGroups,
  config,
  isLoading,
  fetchCap,
  isPartialFetch,
  diagnosticFilter = INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
}: Props) => {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const toggleGroup = (key: string) => setCollapsed((previous) => {
    const next = new Set(previous);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });
  const blocks = useMemo(
    () =>
      filterParentChildDiagnosticGroups(
        buildSectorWithHierarchyGroupAggregates(rows, hierarchyGroups),
        (block) => block.sectors,
        (block, sectors, metrics) => ({ ...block, sectors, ...metrics }),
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
            <TableCell>{config.nestedHeaderColumnLabel}</TableCell>
            <TableCell align="center">Participantes</TableCell>
            <TableCell align="center">Responderam</TableCell>
            <TableCell align="center">Não responderam</TableCell>
            <TableCell align="center">Taxa</TableCell>
            <TableCell align="center" sx={{ minWidth: 180 }}>Resposta</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {blocks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6}>
                <Typography color="text.secondary" variant="body2">
                  Nenhum participante no recorte.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            blocks.map((block) => (
              <Fragment key={block.groupId ?? block.groupLabel}>
                <TableRow data-hierarchy-level="DIRECTORY" sx={{ backgroundColor: 'action.hover' }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {block.sectors.length > 0 && <HierarchyExpandButton expanded={!collapsed.has(block.groupId ?? block.groupLabel)} label={block.groupLabel} onClick={() => toggleGroup(block.groupId ?? block.groupLabel)} />}
                      <Typography fontWeight={700}>{block.groupLabel}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700}>{block.total}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700}>{block.responded}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700}>{block.notResponded}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography fontWeight={700}>
                      {formatPercent(block.responseRatePercent)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <ResponseRateBar percent={block.responseRatePercent} />
                  </TableCell>
                </TableRow>
                {!collapsed.has(block.groupId ?? block.groupLabel) && block.sectors.map((sector) => (
                  <TableRow
                    data-hierarchy-leaf="true" data-hierarchy-level="SECTOR"
                    key={`${block.groupLabel}-${sector.sectorLabel}`}
                  >
                    <TableCell sx={{ pl: 18 }}>
                      <Typography variant="body2" color="text.secondary">
                        {sector.sectorLabel}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">{sector.total}</TableCell>
                    <TableCell align="center">{sector.responded}</TableCell>
                    <TableCell align="center">{sector.notResponded}</TableCell>
                    <TableCell align="center">
                      {formatPercent(sector.responseRatePercent)}
                    </TableCell>
                    <TableCell>
                      <ResponseRateBar percent={sector.responseRatePercent} />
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
