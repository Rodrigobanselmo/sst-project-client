import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import SwapHorizOutlinedIcon from '@mui/icons-material/SwapHorizOutlined';
import { ActionPlanColumnsDialog } from './ActionPlanColumnsDialog';
import { useRef, useState } from 'react';
import { alpha } from '@mui/material/styles';
import { useRiskTableStickyTop } from '@v2/pages/companies/risks/useRiskTableStickyTop';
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
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import {
  ActionPlanColumnKey,
  ActionPlanColumnSetting,
  readActionPlanPgrPreview,
} from '@v2/services/security/action-plan/action-plan-preview.service';

const defaultColumns: {
  key: ActionPlanColumnKey;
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

function StatusMarker({ status }: { status: string }) {
  return (
    <Box
      component="span"
      role="img"
      aria-label={status}
      title={status}
      sx={{
        display: 'inline-block',
        width: 12,
        height: 12,
        flexShrink: 0,
        borderRadius: '50%',
        bgcolor: statusColors[status] || 'text.secondary',
        verticalAlign: 'middle',
      }}
    />
  );
}

export function ActionPlanPgrPreview({
  companyId,
  workspaceId,
}: {
  companyId: string;
  workspaceId: string;
}) {
  const tableRef = useRef<HTMLDivElement>(null);
  const headerScrollRef = useRef<HTMLDivElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const stickyTop = useRiskTableStickyTop(tableRef, workspaceId);
  const syncScroll = (
    source: HTMLDivElement,
    target: HTMLDivElement | null,
  ) => {
    if (target && target.scrollLeft !== source.scrollLeft)
      target.scrollLeft = source.scrollLeft;
  };
  const [dialog, setDialog] = useState<'configure' | 'order' | null>(null);
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['action-plan-pgr-preview', companyId, workspaceId],
    queryFn: ({ signal }) =>
      readActionPlanPgrPreview(companyId, workspaceId, signal),
    staleTime: 0,
  });
  const columns = (
    data?.columnPreference?.columns ??
    defaultColumns.map((c): ActionPlanColumnSetting => ({ key: c.key }))
  ).map((setting) => ({
    ...defaultColumns.find((c) => c.key === setting.key)!,
    ...setting,
  }));
  const horizontal = (value?: string) =>
    value
      ? (
          {
            LEFT: 'left',
            CENTER: 'center',
            RIGHT: 'right',
            JUSTIFY: 'justify',
          } as const
        )[value]
      : undefined;
  const vertical = (value?: string) =>
    value
      ? ({ TOP: 'top', CENTER: 'middle', BOTTOM: 'bottom' } as const)[value]
      : undefined;
  const columnWidths = (
    <colgroup>
      {columns.map((column) => (
        <col key={column.key} style={{ width: column.width }} />
      ))}
    </colgroup>
  );

  return (
    <Box>
      <ActionPlanColumnsDialog
        open={dialog !== null}
        mode={dialog ?? 'configure'}
        columns={defaultColumns}
        preference={data?.columnPreference ?? null}
        companyId={companyId}
        workspaceId={workspaceId}
        onClose={() => setDialog(null)}
        onSaved={refetch}
      />
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 6,
          mt: 10,
          mb: 10,
        }}
      >
        <Box>
          <Typography color="text.secondary" fontSize={13}>
            Consulta dos dados atuais no formato do anexo detalhado do Word.
            Documentos já emitidos preservam os dados da sua geração.
          </Typography>
        </Box>
        <SToolbarBar>
          <SActionButton
            appearance="command"
            startIcon={<ViewColumnOutlinedIcon />}
            disabled={!data || isFetching}
            onClick={() => setDialog('configure')}
          >
            Configurar colunas
          </SActionButton>
          <SActionButton
            appearance="command"
            startIcon={<SwapHorizOutlinedIcon />}
            disabled={!data || isFetching}
            onClick={() => setDialog('order')}
          >
            Organizar colunas
          </SActionButton>
          <SActionButton
            appearance="command"
            startIcon={<RefreshOutlined />}
            loading={isFetching}
            onClick={() => void refetch()}
          >
            Atualizar
          </SActionButton>
        </SToolbarBar>
      </Box>
      {isPending ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 12,
            color: 'text.primary',
            borderRadius: '24px',
          }}
        >
          <CircularProgress size={28} aria-label="Carregando plano de ação" />
        </Box>
      ) : isError ? (
        <Alert
          severity="error"
          sx={{
            borderRadius: '24px',
            bgcolor: 'transparent',
            color: 'text.primary',
          }}
        >
          Não foi possível carregar a visualização. Use Atualizar para tentar
          novamente.
        </Alert>
      ) : !data?.rows.length ? (
        <Alert
          severity="info"
          sx={{
            borderRadius: '24px',
            bgcolor: 'transparent',
            color: 'text.primary',
          }}
        >
          Nenhuma recomendação compõe o plano de ação PGR deste estabelecimento.
        </Alert>
      ) : (
        <>
          <Box ref={tableRef} sx={{ mt: '24px', minWidth: 0 }}>
            <Box
              sx={{
                position: 'sticky',
                top: stickyTop,
                zIndex: 3,
                bgcolor: 'background.default',
              }}
            >
              <TableContainer
                ref={headerScrollRef}
                onScroll={(event) =>
                  syncScroll(event.currentTarget, bodyScrollRef.current)
                }
                sx={{
                  scrollbarWidth: 'none',
                  '&::-webkit-scrollbar': { display: 'none' },
                }}
              >
                <Table
                  aria-label="Cabeçalho do plano de ação PGR"
                  sx={{
                    tableLayout: 'fixed',
                    minWidth: 1506,
                    '&&': { borderSpacing: 0, bgcolor: 'transparent' },
                    '& thead, & tr': { bgcolor: 'transparent' },
                  }}
                >
                  {columnWidths}
                  <TableHead>
                    <TableRow>
                      {columns.map((column) => (
                        <TableCell
                          scope="col"
                          id={`pgr-visual-column-${column.key}`}
                          key={column.key}
                          align={horizontal(column.headerAlignment) ?? 'center'}
                          sx={{
                            verticalAlign:
                              vertical(column.headerVerticalAlignment) ??
                              'middle',
                            fontWeight: 700,
                            height: 140,
                            color: 'text.primary',
                            bgcolor: 'transparent',
                            borderBottom: '2px solid',
                            borderColor: 'text.primary',
                            '&:not(:last-child)': {
                              borderRight: '1px solid',
                              borderRightColor: 'divider',
                            },
                            px: 5,
                            py: 6,
                            fontSize: 12,
                          }}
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
                </Table>
              </TableContainer>
            </Box>
            <TableContainer
              ref={bodyScrollRef}
              onScroll={(event) =>
                syncScroll(event.currentTarget, headerScrollRef.current)
              }
              tabIndex={0}
              aria-label="Plano de ação PGR: role horizontalmente para ver todas as colunas"
              sx={{ maxWidth: '100%', pt: '20px' }}
            >
              <Table
                aria-label="Plano de ação detalhado do PGR"
                sx={{
                  tableLayout: 'fixed',
                  minWidth: 1506,
                  borderCollapse: 'separate',
                  borderSpacing: 0,
                  bgcolor: 'transparent',
                  '& tbody, & tbody tr': { bgcolor: 'transparent' },
                  '& td': {
                    border: 0,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 0,
                    bgcolor: 'transparent',
                    color: 'text.secondary',
                    px: 5,
                    py: 6,
                    fontSize: 12,
                    overflowWrap: 'anywhere',
                    whiteSpace: 'pre-line',
                  },
                  '& td:not(:last-child)': {
                    borderRight: '1px solid',
                    borderRightColor: 'divider',
                  },
                  '& tbody tr:focus-visible': { outline: 'none' },
                  '&&& .MuiTableBody-root .MuiTableRow-root:hover .MuiTableCell-root, &&& .MuiTableBody-root .MuiTableRow-root:focus-within .MuiTableCell-root':
                    {
                      bgcolor: (theme) =>
                        alpha(
                          theme.palette.primary.main,
                          theme.palette.mode === 'dark' ? 0.12 : 0.08,
                        ),
                    },
                }}
              >
                {columnWidths}
                <TableHead
                  sx={{
                    position: 'absolute',
                    width: 1,
                    height: 1,
                    overflow: 'hidden',
                    clip: 'rect(0, 0, 0, 0)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <TableRow>
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        id={`pgr-column-${column.key}`}
                        scope="col"
                      >
                        {column.label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.rows.map((row) => (
                    <TableRow
                      key={`${row.homogeneousGroupId}-${row.recommendationId}-${row.item}`}
                      tabIndex={0}
                      aria-label={`Item ${row.item}: ${row.recommendation}`}
                    >
                      {columns.map((column) => (
                        <TableCell
                          key={column.key}
                          headers={`pgr-column-${column.key}`}
                          sx={{
                            verticalAlign:
                              vertical(column.verticalAlignment) ?? 'top',
                          }}
                          align={
                            horizontal(column.alignment) ??
                            ([
                              'item',
                              'severity',
                              'probability',
                              'occupationalRisk',
                              'interventionCode',
                              'due',
                              'status',
                            ].includes(column.key)
                              ? 'center'
                              : 'left')
                          }
                        >
                          {column.key === 'status' ? (
                            <StatusMarker status={row.status} />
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
          </Box>
          <Typography color="text.secondary" fontSize={12} sx={{ mt: 6 }}>
            Intervenção: I = Imediata · C = Curto prazo · M = Médio prazo · L =
            Longo prazo · SP = Sem prazo · IA = Interromper atividades · NI =
            Não informado
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 8, mt: 4 }}>
            {Object.keys(statusColors).map((label) => (
              <Typography
                key={label}
                color="text.primary"
                fontSize={13}
                sx={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                <StatusMarker status={label} />
                {label}
              </Typography>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
