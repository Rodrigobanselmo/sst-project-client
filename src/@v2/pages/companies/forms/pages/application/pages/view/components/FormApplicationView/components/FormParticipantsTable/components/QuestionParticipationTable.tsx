import {
  Box,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { stripHtmlForDisplay } from '../../FormQuestionsDashboard/components/FormRisksAnalysis/frps-explainability/strip-html-for-display.util';
import { groupedParticipantsTableSx } from './grouped-participants.styles';
export type ParticipationQuestionGroup = {
  id: string;
  label: string;
  multiple: boolean;
  answered: number;
  options: { id: string; label: string; responses: number }[];
};
export function QuestionParticipationTable({
  group,
  total,
  search,
}: {
  group: ParticipationQuestionGroup;
  total: number;
  search: string;
}) {
  const rows = [
    ...group.options.map((option) => ({
      ...option,
      label: stripHtmlForDisplay(option.label),
    })),
    {
      id: 'unanswered',
      label: 'Sem resposta a esta pergunta',
      responses: Math.max(0, total - group.answered),
    },
  ].filter(
    (row) =>
      !search ||
      row.label
        .toLocaleLowerCase('pt-BR')
        .includes(search.toLocaleLowerCase('pt-BR')),
  );
  return (
    <Box>
      <Typography fontWeight={600} color="text.primary">
        {stripHtmlForDisplay(group.label)}
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 2, mb: 6 }}>
        Distribuição das {total} respostas recebidas na campanha. Cada
        percentual representa a parcela dessas respostas; não representa adesão
        ao público previsto de cada grupo.
        {group.multiple
          ? ' Esta pergunta aceita várias opções; a soma dos percentuais pode superar 100%.'
          : ''}
      </Typography>
      <Box sx={{ overflowX: 'auto' }}>
        <Table
          size="small"
          sx={[groupedParticipantsTableSx as any, { minWidth: 520 }]}
          aria-label="Distribuição das respostas por pergunta"
        >
          <TableHead>
            <TableRow>
              <TableCell>Resposta à pergunta</TableCell>
              <TableCell align="center">Respostas</TableCell>
              <TableCell>Distribuição das respostas</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} data-hierarchy-leaf="true">
                <TableCell>{row.label}</TableCell>
                <TableCell align="center">{row.responses}</TableCell>
                <TableCell sx={{ minWidth: 180 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <LinearProgress
                      variant="determinate"
                      value={
                        total ? Math.min(100, (100 * row.responses) / total) : 0
                      }
                      sx={{
                        flex: 1,
                        height: 8,
                        borderRadius: '999px',
                        bgcolor: 'action.selected',
                        '& .MuiLinearProgress-bar': { borderRadius: '999px' },
                      }}
                    />
                    <Typography variant="body2" sx={{ minWidth: 48 }}>
                      {total
                        ? `${((100 * row.responses) / total).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
                        : '—'}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
            {!rows.length && (
              <TableRow>
                <TableCell colSpan={3}>Nenhuma opção encontrada.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
}
