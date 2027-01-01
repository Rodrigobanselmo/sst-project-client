import { Box, Stack, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { heatSummaryRows } from './HeatResultSummary';
import {
  historyEvents,
  collectors,
  localDate,
  type Diff,
  type Revisions,
} from './heat-history';

const stamp = (v: string) => new Date(v).toLocaleString('pt-BR');
function Comparison({ rows, title, afterLabel = 'Nesta versão' }: { rows: Diff[]; title: string; afterLabel?: string }) {
  return (
    <Box
      component="table"
      sx={{
        width: '100%',
        tableLayout: 'fixed',
        borderCollapse: 'collapse',
        fontSize: '0.875rem',
        '& th,& td': {
          verticalAlign: 'top',
          textAlign: 'left',
          borderBottom: 1,
          borderColor: 'divider',
          py: 2,
          pr: 2,
        },
        '& td:last-child': { color: 'primary.main', fontWeight: 700 },
        '& tbody th': { fontWeight: 400 },
      }}
    >
      <thead>
        <tr>
          <th>{title}</th>
          <th>Anterior</th>
          <th>{afterLabel}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, b, a], i) => (
          <tr key={i}>
            <th scope="row">{label}</th>
            <td>{b}</td>
            <td>{a}</td>
          </tr>
        ))}
      </tbody>
    </Box>
  );
}
function Impact({ before, after }: { before: any; after: any }) {
  const available = (r: any) =>
    r?.nr15?.status &&
    r.nr9?.band &&
    r.nho06?.band &&
    Array.isArray(r.situations);
  if (!available(before) || !available(after))
    return (
      <Typography variant="body2">
        Não há resultados suficientes nas duas versões para comparar o impacto.
      </Typography>
    );
  const fmt = (n: number, unit = '°C') =>
    Number.isFinite(n)
      ? n.toLocaleString('pt-BR', { maximumFractionDigits: 4 }) + ' ' + unit
      : '—';
  const values = (r: any) => [
    ['IBUTG NR-15', fmt(r.nr15.value)],
    ['IBUTG NHO 06', fmt(r.nho06.value)],
    ['Taxa metabólica média', fmt(r.metabolism, 'W')],
    ['Limite NR-15', fmt(r.nr15.limit)],
    ['IBTG preventivo NR-9', fmt(r.nr9.value)],
    ['Limite NR-9', fmt(r.nr9.limit)],
    ['Limite NHO 06', fmt(r.nho06.limit)],
    ...heatSummaryRows(r).map(([, label, text]) => [
      label,
      text || 'Indisponível',
    ]),
  ];
  const prior = values(before);
  const rows: Diff[] = values(after).map(([label, a], i) => [
    label,
    prior[i][1],
    a,
  ]);
  if (!rows.some(([, b, a]) => a !== b))
    return (
      <Typography variant="body2">
        Não há diferença nos valores exibidos nem nas conclusões comparadas.
      </Typography>
    );
  return <Comparison title="Impacto nos resultados" rows={rows} />;
}
export function HeatHistory({ revisions }: { revisions: Revisions }) {
  const [filter, setFilter] = useState('Todos');
  const [expanded, setExpanded] = useState<number[]>([]);
  const events = useMemo(() => historyEvents(revisions), [revisions]);
  const first = revisions[0],
    last = events[0]?.entry;
  if (!last)
    return (
      <Typography>
        O histórico ficará disponível após o primeiro salvamento da ficha.
      </Typography>
    );
  const q = last.snapshot.quantity;
  const visible = events.filter(
    (e) => filter === 'Todos' || e.groups.has(filter),
  );
  const all = visible.every((e) => expanded.includes(e.entry.revision));
  return (
    <Stack spacing={5} sx={{ overflowWrap: 'anywhere' }}>
      <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5 }}>
        <Typography component="h3" fontWeight={700}>
          Última versão salva
        </Typography>
        {[
          ['Data da coleta', localDate(q?.measuredOn)],
          ['Execução da coleta', collectors(q)],
          [
            first.action === 'CREATE'
              ? 'Criação da ficha'
              : 'Primeiro registro disponível',
            stamp(first.createdAt),
          ],
          ['Última alteração', stamp(last.createdAt)],
          ['Alterado por', last.actor?.name || 'Não identificado'],
          ['Registro da ficha', last.revision],
        ].map(([label, value]) => (
          <Box
            key={label}
            display="flex"
            justifyContent="space-between"
            gap={4}
            py={1}
          >
            <span>{label}</span>
            <Box component="strong" textAlign="right" color="primary.main">
              {value}
            </Box>
          </Box>
        ))}
      </Box>
      <Box>
        <Typography component="h3" color="primary.main" fontWeight={700}>
          Linha do tempo
        </Typography>
        <Box display="flex" flexWrap="wrap" gap={2} mt={3}>
          {[
            'Todos',
            'Coleta',
            'Revisão profissional',
            'Vínculos e aplicações',
          ].map((k) => (
            <SActionButton
              key={k}
              appearance={filter === k ? 'brand-light' : 'glass'}
              aria-pressed={filter === k}
              onClick={() => setFilter(k)}
            >
              {k}
            </SActionButton>
          ))}
        </Box>
      </Box>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Typography variant="body2" role="status">
          {visible.length === 1 ? '1 versão' : visible.length + ' versões'} ·
          Mais recentes primeiro
        </Typography>
        {!!visible.length && (
          <SActionButton
            onClick={() =>
              setExpanded(all ? [] : visible.map((e) => e.entry.revision))
            }
          >
            {all ? 'Recolher tudo' : 'Expandir tudo'}
          </SActionButton>
        )}
      </Box>
      {!visible.length && (
        <Typography>Não há registros nesta categoria.</Typography>
      )}
      <Box>
        {visible.map(
          ({
            entry: e,
            title,
            preview,
            details,
            changes,
            engine,
            compare,
            prior,
            current,
          }) => {
            const open = expanded.includes(e.revision);
            return (
              <Box
                key={e.revision}
                sx={{
                  borderLeft: 2,
                  borderColor: 'divider',
                  pl: 5,
                  pb: 4,
                  position: 'relative',
                  '&:before': {
                    content: '""',
                    position: 'absolute',
                    left: -6,
                    top: 10,
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    bgcolor: e === last ? 'primary.main' : 'text.secondary',
                  },
                }}
              >
                <Box
                  component="button"
                  type="button"
                  aria-expanded={open}
                  onClick={() =>
                    setExpanded((prev) =>
                      open
                        ? prev.filter((n) => n !== e.revision)
                        : [...prev, e.revision],
                    )
                  }
                  sx={{
                    display: 'flex',
                    gap: 3,
                    alignItems: 'baseline',
                    width: '100%',
                    textAlign: 'left',
                    color: 'text.primary',
                    font: 'inherit',
                    background: 'none',
                    border: 0,
                    cursor: 'pointer',
                    p: 0,
                    py: 1,
                  }}
                >
                  <Box component="span" aria-hidden="true" color="primary.main">
                    {open ? '▾' : '▸'}
                  </Box>
                  <Box component="span">
                    <strong>{title}</strong>
                    {!open && preview && preview !== title && (
                      <Typography
                        component="span"
                        display="block"
                        variant="body2"
                      >
                        {preview}
                      </Typography>
                    )}
                    <Typography
                      component="span"
                      display="block"
                      variant="body2"
                      color="text.secondary"
                    >
                      Registro {e.revision} · {stamp(e.createdAt)} ·{' '}
                      {e.actor?.name || 'Autor não identificado'}
                    </Typography>
                  </Box>
                </Box>
                {open && (
                  <Stack
                    spacing={3}
                    sx={{
                      bgcolor: 'action.hover',
                      p: 4,
                      borderRadius: 2,
                      mt: 2,
                    }}
                  >
                    {details.map((t, i) => (
                      <Typography
                        key={i}
                        variant="body2"
                        sx={{ whiteSpace: 'pre-wrap' }}
                      >
                        {t}
                      </Typography>
                    ))}
                    {engine && (
                      <Stack spacing={2} sx={{color: 'text.primary'}}>
                        <Typography fontWeight={700}>Medição de {engine.date} · {engine.heading}</Typography>
                        <Comparison title="Versões" rows={engine.versions} />
                        <Typography variant="body2">{engine.context} {engine.reason}</Typography>
                        {!!engine.rows.length && (
                          <Comparison title="Recálculo com os dados originais" rows={engine.rows}
                            afterLabel="Novo motor" />
                        )}
                        {engine.savedRows && (engine.savedRows.length
                          ? <Comparison title="Resultado efetivamente salvo" rows={engine.savedRows} />
                          : <Typography variant="body2">O resultado salvo manteve os valores da revisão anterior.</Typography>)}
                      </Stack>
                    )}
                    {!!changes.length && (
                      <Comparison title="Informação" rows={changes} />
                    )}
                    {compare && !engine?.rows.length && <Impact before={prior} after={current} />}
                  </Stack>
                )}
              </Box>
            );
          },
        )}
      </Box>
    </Stack>
  );
}
