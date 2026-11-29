import { HierarchyExpandButton } from './HierarchyExpandButton';
import { groupedParticipantsTableSx } from './grouped-participants.styles';
import {
  buildCombinedHierarchyNestedAggregates,
  type CombinedHierarchyGroupMetrics,
  type CombinedHierarchyNestedGroup,
  type CombinedHierarchyLevelConfig,
} from '@v2/models/form/helpers/form-participants-aggregate-by-combined-hierarchy';
import type { CombinedHierarchyGroupingConfig } from '@v2/models/form/helpers/form-participants-combined-hierarchy-grouping.config';
import {
  getCombinedHierarchyColumnLabel,
  getCombinedHierarchyLevelsForDisplay,
  getParticipantsViewModeSelectLabel,
} from '@v2/models/form/helpers/form-participants-hierarchy-grouping.config';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { getResponseRateBarColor } from '@v2/models/form/helpers/form-participants-response-rate-colors';
import {
  filterCombinedHierarchyDiagnosticGroups,
  INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
  type RecorteDiagnosticFilterParams,
} from '@v2/models/form/helpers/form-participants-diagnostic-group-filters';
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
  config: CombinedHierarchyGroupingConfig;
  isLoading: boolean;
  fetchCap: number;
  isPartialFetch: boolean;
  diagnosticFilter?: RecorteDiagnosticFilterParams;
};

function ResponseRateBar({ percent }: { percent: number }) {
  const barColor = getResponseRateBarColor(percent);
  const barWidth = Math.min(100, Math.max(0, percent));

  return (
    <LinearProgress
      variant="determinate"
      value={barWidth}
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

function MetricsCells({
  metrics,
  emphasized = false,
}: {
  metrics: CombinedHierarchyGroupMetrics;
  emphasized?: boolean;
}) {
  const typographyProps = emphasized
    ? { fontWeight: 700 as const }
    : undefined;

  return (
    <>
      <TableCell align="center">
        <Typography {...typographyProps}>{metrics.total}</Typography>
      </TableCell>
      <TableCell align="center">
        <Typography {...typographyProps}>{metrics.responded}</Typography>
      </TableCell>
      <TableCell align="center">
        <Typography {...typographyProps}>{metrics.notResponded}</Typography>
      </TableCell>
      <TableCell align="center">
        <Typography {...typographyProps}>
          {formatPercent(metrics.responseRatePercent)}
        </Typography>
      </TableCell>
      <TableCell>
        <ResponseRateBar percent={metrics.responseRatePercent} />
      </TableCell>
    </>
  );
}

function getGroupIndent(depth: number) {
  return 4 + depth * 14;
}

function getLeafIndent(parentDepth: number) {
  return 4 + (parentDepth + 1) * 14;
}

function NestedHierarchyGroup({ group, levels }: { group: CombinedHierarchyNestedGroup; levels: CombinedHierarchyLevelConfig[] }) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = group.subgroups.length > 0 || group.leaves.length > 0;
  const isTopLevel = group.depth === 0;

  return (
    <Fragment key={group.key}>
      <TableRow data-hierarchy-leaf={!hasChildren} data-hierarchy-level={levels[group.depth]?.kind} sx={isTopLevel ? { backgroundColor: 'action.hover' } : undefined}>
        <TableCell sx={{ pl: getGroupIndent(group.depth) }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {hasChildren && <HierarchyExpandButton expanded={expanded} label={group.label} onClick={() => setExpanded((value) => !value)} />}
          <Typography
            fontWeight={isTopLevel ? 700 : 600}
            variant={isTopLevel ? 'body1' : 'body2'}
          >
            {group.label}
          </Typography>
          </Box>
        </TableCell>
        <MetricsCells metrics={group} emphasized={isTopLevel} />
      </TableRow>

      {expanded && group.subgroups.map((subgroup) => <NestedHierarchyGroup key={subgroup.key} group={subgroup} levels={levels} />)}

      {expanded && group.leaves.map((leaf) => (
        <TableRow data-hierarchy-leaf="true" data-hierarchy-level={levels[group.depth + 1]?.kind} key={`${group.key}>>${leaf.label}`}>
          <TableCell sx={{ pl: getLeafIndent(group.depth) }}>
            <Typography variant="body2" color="text.secondary">
              {leaf.label}
            </Typography>
          </TableCell>
          <MetricsCells metrics={leaf} />
        </TableRow>
      ))}
    </Fragment>
  );
}

export const FormParticipantsGroupedByCombinedHierarchy = ({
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
      filterCombinedHierarchyDiagnosticGroups(
        buildCombinedHierarchyNestedAggregates(
          rows,
          getCombinedHierarchyLevelsForDisplay(config.viewMode, typeLabels) ??
            config.levels,
        ),
        diagnosticFilter,
      ),
    [rows, config.viewMode, config.levels, typeLabels, diagnosticFilter],
  );

  if (isLoading) {
    return (
      <Typography color="text.secondary" sx={{ py: 3 }}>
        {`Carregando ${getParticipantsViewModeSelectLabel(config.viewMode, typeLabels).toLocaleLowerCase('pt-BR')}…`}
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
              {getCombinedHierarchyColumnLabel(config.viewMode, typeLabels) ??
                config.columnLabel}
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
            groups.map((group) => <NestedHierarchyGroup key={group.key} group={group} levels={getCombinedHierarchyLevelsForDisplay(config.viewMode, typeLabels) ?? config.levels} />)
          )}
        </TableBody>
      </Table>
    </Box>
  );
};
