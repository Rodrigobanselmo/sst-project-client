import {
  Alert,
  Box,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import RefreshOutlined from '@mui/icons-material/RefreshOutlined';
import { useQuery } from '@tanstack/react-query';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  ActionPlanPgrRow,
  readActionPlanPgrPreview,
} from '@v2/services/security/action-plan/action-plan-preview.service';

const columns: {
  key: keyof ActionPlanPgrRow;
  label: string;
  width: number;
  vertical?: boolean;
}[] = [
  { key: 'item', label: 'Item', width: 40 },
  { key: 'origin', label: 'Origem', width: 160 },
  {
    key: 'riskName',
    label: 'Perigo ou Fator de Risco Ocupacional (P/FRO)',
    width: 180,
  },
  {
    key: 'generateSources',
    label: 'Fonte geradora ou atividade de risco',
    width: 280,
  },
  { key: 'severity', label: 'Severidade', width: 42, vertical: true },
  { key: 'probability', label: 'Probabilidade', width: 42, vertical: true },
  {
    key: 'occupationalRisk',
    label: 'Risco ocupacional',
    width: 65,
    vertical: true,
  },
  { key: 'interventionCode', label: 'Intervenção', width: 42, vertical: true },
  { key: 'recommendation', label: 'Recomendações', width: 320 },
  { key: 'responsible', label: 'Responsável', width: 100, vertical: true },
  { key: 'due', label: 'Prazo', width: 85, vertical: true },
  { key: 'status', label: 'Status', width: 50, vertical: true },
];

const statusColors: Record<string, string> = {
  Pendente: '#7A7A7A',
  Iniciado: 'text.primary',
  Concluído: 'success.main',
  Cancelado: 'error.main',
};

export function ActionPlanPgrPreview({
  companyId,
  workspaceId,
}: {
  companyId: string;
  workspaceId: string;
}) {
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['action-plan-pgr-preview', companyId, workspaceId],
    queryFn: ({ signal }) =>
      readActionPlanPgrPreview(companyId, workspaceId, signal),
    staleTime: 0,
  });

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 6,
          mb: 10,
        }}
      >
        <Box>
          <Typography component="h1" color="text.primary" fontSize={20} fontWeight={600}>
            Plano de ação — Visualização PGR
          </Typography>
          <Typography color="text.secondary" fontSize={13} sx={{ mt: 3 }}>
            Consulta dos dados atuais no formato do anexo detalhado do Word.
            Documentos já emitidos preservam os dados da sua geração.
          </Typography>
        </Box>
        <SActionButton
          startIcon={<RefreshOutlined />}
          loading={isFetching}
          onClick={() => void refetch()}
        >
          Atualizar
        </SActionButton>
      </Box>
      {isPending ? (
        <Box sx={{ textAlign: 'center', py: 12 }}>
          <CircularProgress size={28} aria-label="Carregando plano de ação" />
        </Box>
      ) : isError ? (
        <Alert severity="error">
          Não foi possível carregar a visualização. Use Atualizar para tentar
          novamente.
        </Alert>
      ) : !data?.rows.length ? (
        <Alert severity="info">
          Nenhuma recomendação compõe o plano de ação PGR deste estabelecimento.
        </Alert>
      ) : (
        <>
          <TableContainer
            tabIndex={0}
            aria-label="Plano de ação PGR: role horizontalmente para ver todas as colunas"
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '8px',
              maxWidth: '100%',
            }}
          >
            <Table
              aria-label="Plano de ação detalhado do PGR"
              sx={{
                tableLayout: 'fixed',
                minWidth: 1506,
                '& th, & td': {
                  borderColor: 'divider',
                  px: 5,
                  py: 6,
                  fontSize: 12,
                },
                '& td': {
                  verticalAlign: 'top',
                  overflowWrap: 'anywhere',
                  whiteSpace: 'pre-line',
                },
              }}
            >
              <colgroup>
                {columns.map((column) => (
                  <col key={column.key} style={{ width: column.width }} />
                ))}
              </colgroup>
              <TableHead>
                <TableRow sx={{ bgcolor: 'background.paper' }}>
                  {columns.map((column) => (
                    <TableCell
                      scope="col"
                      key={column.key}
                      align="center"
                      sx={{ fontWeight: 600, height: 140 }}
                    >
                      <Box
                        sx={
                          column.vertical
                            ? {
                                writingMode: 'vertical-rl',
                                transform: 'rotate(180deg)',
                                display: 'inline-block',
                              }
                            : undefined
                        }
                      >
                        {column.label}
                      </Box>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {data.rows.map((row) => (
                  <TableRow
                    key={`${row.homogeneousGroupId}-${row.recommendationId}-${row.item}`}
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        align={
                          [
                            'item',
                            'severity',
                            'probability',
                            'occupationalRisk',
                            'interventionCode',
                            'due',
                            'status',
                          ].includes(column.key)
                            ? 'center'
                            : 'left'
                        }
                      >
                        {column.key === 'status' ? (
                          <Box
                            component="span"
                            role="img"
                            aria-label={row.status}
                            title={row.status}
                            sx={{
                              color:
                                statusColors[row.status] || 'text.secondary',
                              fontSize: 18,
                            }}
                          >
                            ●
                          </Box>
                        ) : column.key === 'interventionCode' ? (
                          <Box component="span" title={row.intervention}>
                            {row.interventionCode || '—'}
                          </Box>
                        ) : (
                          String(row[column.key] || '—')
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography color="text.secondary" fontSize={12} sx={{ mt: 6 }}>
            Intervenção: I = Imediata · C = Curto prazo · M = Médio prazo · L =
            Longo prazo · SP = Sem prazo · IA = Interromper atividades · NI =
            Não informado
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 8, mt: 4 }}>
            {Object.entries(statusColors).map(([label, color]) => (
              <Typography key={label} fontSize={12}>
                <Box component="span" sx={{ color }}>
                  ●
                </Box>{' '}
                {label}
              </Typography>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
