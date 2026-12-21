import { cnpjMask } from 'core/utils/masks/cnpj.mask';
import {
  Alert,
  Box,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableContainer,
  TableRow,
  Typography,
} from '@mui/material';

import { getResponseRateBarColor } from '@v2/models/form/helpers/form-participants-response-rate-colors';
import {
  CONSOLIDATED_PARTICIPANTS_PROTECTED_LABEL,
  ConsolidatedParticipantsAggregateRow,
} from '@v2/models/enterprise/company-group/consolidated-view-participants.helpers';

type Props = {
  title: string;
  labelColumn: string;
  aggregates: ConsolidatedParticipantsAggregateRow[];
  companyFantasyById?: Record<string, string | null | undefined>;
  companyCnpjById?: Record<string, string | null | undefined>;
  hiddenColumns: Record<string, boolean>;
  companyNamesLoading?: boolean;
  companyNamesError?: boolean;
};

export function ConsolidatedParticipantsGroupedTable({
  title,
  labelColumn,
  aggregates,
  companyFantasyById,
  companyCnpjById,
  hiddenColumns,
  companyNamesLoading,
  companyNamesError,
}: Props) {
  const columnCount = [
    'group',
    ...(companyFantasyById ? ['fantasy', 'cnpj'] : []),
    'total',
    'responded',
    'notResponded',
    'rate',
    'bar',
  ].filter((key) => !hiddenColumns[key]).length;
  const protectedCount = aggregates.filter((row) => row.isProtected).length;

  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="subtitle2" fontWeight={600} mb={1}>
        {title}
      </Typography>

      {protectedCount > 0 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {protectedCount} grupo(s) com menos de 3 participantes exibem apenas
          &quot;{CONSOLIDATED_PARTICIPANTS_PROTECTED_LABEL}&quot; para preservar
          o sigilo.
        </Alert>
      )}

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {!hiddenColumns.group && <TableCell>{labelColumn}</TableCell>}
              {companyFantasyById && !hiddenColumns.fantasy && (
                <TableCell>Nome fantasia</TableCell>
              )}
              {companyCnpjById && !hiddenColumns.cnpj && (
                <TableCell>CNPJ</TableCell>
              )}
              {!hiddenColumns.total && (
                <TableCell align="right">Participantes</TableCell>
              )}
              {!hiddenColumns.responded && (
                <TableCell align="right">Responderam</TableCell>
              )}
              {!hiddenColumns.notResponded && (
                <TableCell align="right">Não responderam</TableCell>
              )}
              {!hiddenColumns.rate && <TableCell align="right">Taxa</TableCell>}
              {!hiddenColumns.bar && (
                <TableCell sx={{ minWidth: 180 }}>Resposta</TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {aggregates.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnCount}>
                  <Typography color="text.secondary" variant="body2">
                    Nenhum participante no recorte.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              aggregates.map((group) => {
                if (group.isProtected) {
                  return (
                    <TableRow key={group.groupKey}>
                      <TableCell colSpan={columnCount}>
                        <Typography fontWeight={600} color="text.secondary">
                          🔒 {CONSOLIDATED_PARTICIPANTS_PROTECTED_LABEL}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  );
                }

                const barColor = getResponseRateBarColor(
                  group.responseRatePercent,
                );
                const barWidth = Math.min(
                  100,
                  Math.max(0, group.responseRatePercent),
                );

                return (
                  <TableRow key={group.groupKey}>
                    {!hiddenColumns.group && (
                      <TableCell>
                        <Typography fontWeight={600} color="text.primary">
                          {group.groupLabel}
                        </Typography>
                      </TableCell>
                    )}
                    {companyFantasyById && !hiddenColumns.fantasy && (
                      <TableCell>
                        {companyNamesLoading
                          ? 'Carregando…'
                          : companyNamesError
                            ? 'Não foi possível carregar'
                            : companyFantasyById[group.groupKey]?.trim() ||
                              'Não informado'}
                      </TableCell>
                    )}
                    {companyCnpjById && !hiddenColumns.cnpj && (
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {companyNamesLoading
                          ? 'Carregando…'
                          : companyNamesError
                            ? 'Não foi possível carregar'
                            : companyCnpjById[group.groupKey]
                              ? cnpjMask.mask(companyCnpjById[group.groupKey]!)
                              : 'Não informado'}
                      </TableCell>
                    )}
                    {!hiddenColumns.total && (
                      <TableCell align="right">{group.total}</TableCell>
                    )}
                    {!hiddenColumns.responded && (
                      <TableCell align="right">{group.responded}</TableCell>
                    )}
                    {!hiddenColumns.notResponded && (
                      <TableCell align="right">{group.notResponded}</TableCell>
                    )}
                    {!hiddenColumns.rate && (
                      <TableCell align="right">
                        {group.responseRatePercent.toLocaleString('pt-BR', {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 1,
                        })}
                        %
                      </TableCell>
                    )}
                    {!hiddenColumns.bar && (
                      <TableCell>
                        <LinearProgress
                          variant="determinate"
                          value={barWidth}
                          sx={{
                            height: 12,
                            borderRadius: 6,
                            backgroundColor: 'action.selected',
                            '& .MuiLinearProgress-bar': {
                              backgroundColor: barColor,
                              borderRadius: 6,
                            },
                          }}
                        />
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
