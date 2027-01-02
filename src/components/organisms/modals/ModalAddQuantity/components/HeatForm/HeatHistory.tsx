import { measurementLabel, officialRevisionLabel } from './heat-revision-labels';
import { heatChevronColor, heatTechnicalColor } from './heat-technical-color';
import { Box, Stack, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { heatSummaryRows } from './HeatResultSummary';
import {
  historyEvents,
  historyRuns,
  localDate,
  type Diff,
  type Revisions,
} from './heat-history';

import { Explain } from './HeatResultComparison';
import { MenuItem, TextField } from '@mui/material';
import {
  ExpandLess,
  ExpandMore,
  EditOutlined,
  VerifiedOutlined,
  AddCircleOutlined,
  HistoryOutlined,
  DescriptionOutlined,
  LinkOutlined,
  FactCheckOutlined,
} from '@mui/icons-material';
const stamp = (v: string) => new Date(v).toLocaleString('pt-BR');
function Comparison({
  rows,
  title,
  afterLabel = 'Nesta versão',
}: {
  rows: Diff[];
  title: string;
  afterLabel?: string;
}) {
  return (
    <Box
      component="table"
      data-review-history=""
      aria-label={title}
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
        overflowWrap: 'anywhere',
        fontVariantNumeric: 'tabular-nums',
        '& tr[data-changed=true] td:last-child': {
          bgcolor: 'action.hover',
          fontWeight: 700,
          pl: 2,
        },
        '& thead th': { bgcolor: 'action.hover' },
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
          <tr key={i} data-changed={b !== a}>
            <th scope="row">{label}</th>
            <td data-label="Anterior">{b}</td>
            <td data-label={afterLabel}>
              {b !== a && <span aria-hidden="true">→ </span>}
              {a}
            </td>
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
    ['IBUTG preventivo NR-9', fmt(r.nr9.value)],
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

  return (
    <Stack spacing={2}>
      {['Valores quantitativos', 'Conclusões e classificações'].map(
        (title, i) => {
          const subset = i ? rows.slice(7) : rows.slice(0, 7);
          const usable = subset.filter(
            ([, b, a]) =>
              ![b, a].some((v) => v === '—' || v === 'Indisponível'),
          );
          const changed = usable.filter(([, b, a]) => b !== a);
          return (
            <Box key={title}>
              {changed.length ? (
                <Comparison
                  title={
                    title +
                    ' · ' +
                    changed.length +
                    (changed.length === 1 ? ' alteração' : ' alterações')
                  }
                  rows={changed}
                />
              ) : (
                !!usable.length && (
                  <Typography variant="body2">
                    {title} · Sem alteração nos itens comparados
                  </Typography>
                )
              )}
              {usable.length < subset.length && (
                <Typography variant="body2">
                  {title} · Há dados indisponíveis para comparação.
                </Typography>
              )}
            </Box>
          );
        },
      )}
    </Stack>
  );
}
type Event = ReturnType<typeof historyEvents>[number];
function Evidence({ event }: { event: Event }) {
  const {
    context,
    professional,
    application,
    changes,
    engine,
    compare,
    prior,
    current,
  } = event;
  return (
    <Stack
      spacing={2}
      sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 3, mt: 2 }}
    >
      {context.map((t, i) => (
        <Typography key={i} variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
          {t}
        </Typography>
      ))}
      {!!changes.length && (
        <Comparison title="Alterações realizadas" rows={changes} />
      )}
      {engine && (
        <Stack spacing={2} sx={{ color: 'text.primary' }}>
          <Typography fontWeight={700}>
            {engine.date} · {engine.heading}
          </Typography>
          <Comparison title="Versões" rows={engine.versions} />
          <Typography variant="body2">
            {engine.context} {engine.reason}
          </Typography>
          {!!engine.rows.length && (
            <Comparison
              title="Recálculo com os dados originais"
              rows={engine.rows}
              afterLabel="Novo motor"
            />
          )}
          {engine.savedRows &&
            (engine.savedRows.length ? (
              <Comparison
                title="Resultado efetivamente salvo"
                rows={engine.savedRows}
              />
            ) : (
              <Typography variant="body2">
                O resultado salvo manteve os valores da revisão anterior.
              </Typography>
            ))}
        </Stack>
      )}

      {compare && !engine?.rows.length && (
        <>
          <Typography fontWeight={700}>Impacto nos resultados</Typography>
          <Impact before={prior} after={current} />
        </>
      )}
      {[professional, application].map((items, i) =>
        items.length ? (
          <Box key={i}>
            <Typography fontWeight={700}>
              {i
                ? 'Impacto nos vínculos e aplicações'
                : 'Impacto na revisão profissional'}
            </Typography>
            {items.map((t, j) => (
              <Typography
                variant="body2"
                key={j}
                sx={{ whiteSpace: 'pre-wrap' }}
              >
                {t}
              </Typography>
            ))}
          </Box>
        ) : null,
      )}
    </Stack>
  );
}
const countLabel = (n: number) => (n === 1 ? '1 registro' : n + ' registros');
export function HeatHistory({
  revisions,
  route,
  measuredOn,
  responsible,
  revision,
  uses,
}: {
  revisions: Revisions;
  route: number;
  measuredOn: string;
  responsible: string;
  revision?: number;
  uses?: number;
}) {
  const [filter, setFilter] = useState('Todos');
  const [expanded, setExpanded] = useState<number[]>([]);
  const [selected, setSelected] = useState<number>();
  const [openedRuns, setOpenedRuns] = useState<number[]>([]);
  const [grouped, setGrouped] = useState(true);
  const events = useMemo(() => historyEvents(revisions), [revisions]);
  const first = revisions[0],
    last = events[0]?.entry;
  const groupedRuns = historyRuns(events);
  const runs = grouped ? groupedRuns : events.map((e) => [e]);
  const visible = runs
    .map((run) => run.filter((e) => filter === 'Todos' || e.groups.has(filter)))
    .filter((run) => run.length);
  const records = visible.flat();
  const all =
    visible.every(
      (run) => run.length === 1 || openedRuns.includes(run[0].entry.revision),
    ) && records.every((e) => expanded.includes(e.entry.revision));
  const chosen = events.find((e) => e.entry.revision === selected) ?? events[0];
  const previous =
    chosen &&
    revisions[
      revisions.findIndex((x) => x.revision === chosen.entry.revision) - 1
    ];
  const empty = (
    <Typography>
      O histórico ficará disponível após o primeiro salvamento da ficha.
    </Typography>
  );
  const renderEvent = (event: Event) => {
    const { entry: e, title, preview, groups } = event;
    const open = expanded.includes(e.revision);
    const Icon = groups.has('Rascunhos') ? DescriptionOutlined
      : groups.has('Novas medições') ? AddCircleOutlined
      : groups.has('Oficializações') ? VerifiedOutlined
      : e.snapshot.adoptions?.length ? LinkOutlined
      : groups.has('Correções') ? EditOutlined
      : groups.has('Revisão profissional') ? FactCheckOutlined
      : groups.has('Vínculos e aplicações') ? LinkOutlined
      : HistoryOutlined;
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
            bgcolor: e === last ? heatTechnicalColor : 'text.secondary',
          },
        }}
      >
        <Box
          component="button"
          type="button"
          aria-expanded={open}
          onClick={() => {
            if (!open) setSelected(e.revision);
            setExpanded((prev) =>
              open
                ? prev.filter((n) => n !== e.revision)
                : [...prev, e.revision],
            );
          }}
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
            minHeight: 36,
            '&:hover': { bgcolor: 'action.hover' },
            p: 0,
            py: 1,
          }}
        >
          <Box component="span" aria-hidden="true" sx={{ color: heatChevronColor }}>
            {open ? '▾' : '▸'}
          </Box>
          <Box component="span">
            <Icon
              aria-hidden
              sx={{ fontSize: 17, mr: 1, verticalAlign: 'middle' }}
            />
            <strong>{title}</strong>
            {!open && preview && preview !== title && (
              <Typography component="span" display="block" variant="body2">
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

        {open && <Evidence event={event} />}
      </Box>
    );
  };
  return (
    <Stack
      spacing={6}
      sx={{
        minWidth: 0,
        overflowWrap: 'anywhere',
        color: 'text.primary',
        '& summary, & summary::marker': { color: 'text.primary' },
      }}
    >
      {!route && (
        <Stack data-heat-target={0} spacing={1}>
          <Typography fontWeight={700}>
            {measurementLabel(measuredOn)} ·{' '}
            {officialRevisionLabel(revision)}
          </Typography>
          <Typography variant="body2">
            {countLabel(events.length)} na ficha
            {uses != null &&
              (uses === 1
                ? ' · 1 vínculo em uso nesta revisão'
                : ' · ' + uses + ' vínculos em uso nesta revisão')}
            {last && ' · Última alteração em ' + stamp(last.createdAt)}
          </Typography>
        </Stack>
      )}
      {(!route || route === 1) && (
        <Stack data-heat-target={1} spacing={2}>
          <Typography component="h3" fontWeight={700}>
            Identificação e rastreabilidade
          </Typography>
          {[
            ['Data da coleta', measuredOn ? localDate(measuredOn) : 'Sem data'],
            ['Responsável pela coleta', responsible || 'Não identificado'],
            [
              'Revisão oficial da medição',
              revision ?? 'Ainda não oficializada',
            ],
            ...(last
              ? [
                  [
                    first.action === 'CREATE'
                      ? 'Criação da ficha'
                      : 'Primeiro registro disponível',
                    stamp(first.createdAt),
                  ],
                  ['Última alteração da ficha', stamp(last.createdAt)],
                  ['Alterado por', last.actor?.name || 'Não identificado'],
                  ['Registro mais recente', last.revision],
                ]
              : []),
          ].map(([label, value]) => (
            <Box
              key={label}
              display="flex"
              justifyContent="space-between"
              gap={3}
              borderBottom={1}
              borderColor="divider"
              py={1}
            >
              <span>{label}</span>
              <Box component="strong" textAlign="right">
                {value}
              </Box>
            </Box>
          ))}
          <Explain title="Qual é a diferença entre medição, revisão oficial, registro histórico e rascunho?">
            <Typography>
              A medição corresponde à coleta em uma data. A revisão oficial
              identifica uma versão dessa medição. O histórico da ficha também
              inclui ações como salvar um rascunho ou aplicar um resultado. Cada
              registro tem seu próprio número.
            </Typography>
            <Typography>
              O rascunho guarda o trabalho em andamento sem criar uma revisão
              oficial nem aplicar resultados.
            </Typography>
          </Explain>
        </Stack>
      )}
      {(!route || route === 2) && (
        <Stack data-heat-target={2} spacing={3}>
          <Typography component="h3" fontWeight={700}>
            Linha do tempo da ficha
          </Typography>
          {!last ? (
            empty
          ) : (
            <>
              <Box display="flex" flexWrap="wrap" gap={2}>
                {[
                  'Todos',
                  'Coleta',
                  'Revisão profissional',
                  'Vínculos e aplicações',
                  'Oficializações',
                  'Correções',
                  'Rascunhos',
                  'Novas medições',
                ]
                  .filter(
                    (k) =>
                      !['Novas medições', 'Oficializações', 'Correções'].includes(k) ||
                      events.some((e) => e.groups.has(k)),
                  )
                  .map((k) => (
                    <SActionButton
                      key={k}
                      type="button"
                      appearance={filter === k ? 'brand-light' : 'glass'}
                      aria-pressed={filter === k}
                      onClick={() => setFilter(k)}
                    >
                      {k}
                    </SActionButton>
                  ))}
              </Box>
              <Box display="flex" flexWrap="wrap" gap={2} alignItems="center">
                <Typography variant="body2" role="status">
                  {countLabel(records.length)} · Mais recentes primeiro
                </Typography>
                {!!records.length && (
                  <SActionButton
                    type="button"
                    aria-expanded={all}
                    startIcon={all ? <ExpandLess /> : <ExpandMore />}
                    onClick={() => {
                      setExpanded(
                        all ? [] : records.map((e) => e.entry.revision),
                      );
                      setOpenedRuns(
                        all ? [] : visible.map((run) => run[0].entry.revision),
                      );
                    }}
                  >
                    {all ? 'Recolher tudo' : 'Expandir tudo'}
                  </SActionButton>
                )}
                {groupedRuns.some((r) => r.length > 1) && (
                  <SActionButton
                    type="button"
                    aria-pressed={grouped}
                    onClick={() => setGrouped(!grouped)}
                  >
                    {grouped ? 'Separar rascunhos' : 'Agrupar rascunhos'}
                  </SActionButton>
                )}
              </Box>
              {!records.length && (
                <Typography>Não há registros nesta categoria.</Typography>
              )}
              <Box pl={2}>
                {visible.map((run) =>
                  run.length === 1 ? (
                    renderEvent(run[0])
                  ) : (
                    <Box
                      key={'group' + run[0].entry.revision}
                      borderLeft={2}
                      borderColor="divider"
                      pl={4}
                      pb={3}
                    >
                      <SActionButton
                        type="button"
                        aria-expanded={openedRuns.includes(
                          run[0].entry.revision,
                        )}
                        onClick={() =>
                          setOpenedRuns((prev) =>
                            prev.includes(run[0].entry.revision)
                              ? prev.filter((n) => n !== run[0].entry.revision)
                              : [...prev, run[0].entry.revision],
                          )
                        }
                      >
                        {openedRuns.includes(run[0].entry.revision) ? '▾' : '▸'}{' '}
                        {run.length} rascunhos consecutivos · Registros{' '}
                        {run[0].entry.revision} a{' '}
                        {run[run.length - 1].entry.revision}
                      </SActionButton>
                      {openedRuns.includes(run[0].entry.revision) &&
                        run.map(renderEvent)}
                    </Box>
                  ),
                )}
              </Box>
            </>
          )}
        </Stack>
      )}
      {(!route || route === 3) && (
        <Stack data-heat-target={3} spacing={3}>
          <Typography component="h3" fontWeight={700}>
            Alterações e impactos técnicos
          </Typography>
          {!chosen ? (
            empty
          ) : (
            <>
              <TextField
                select
                fullWidth
                size="small"
                label="Registro da ficha"
                value={chosen.entry.revision}
                onChange={(e) => setSelected(Number(e.target.value))}
                sx={{
                  '& .MuiSelect-select': {
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                  },
                }}
              >
                {events.map((e) => (
                  <MenuItem
                    sx={{ whiteSpace: 'normal' }}
                    key={e.entry.revision}
                    value={e.entry.revision}
                  >
                    Registro {e.entry.revision} · {stamp(e.entry.createdAt)} ·{' '}
                    {e.title}
                  </MenuItem>
                ))}
              </TextField>
              <Typography variant="body2">
                {chosen.entry.actor?.name || 'Autor não identificado'} ·{' '}
                {previous
                  ? 'Registro ' +
                    previous.revision +
                    ' → Registro ' +
                    chosen.entry.revision
                  : 'Sem registro anterior para comparação.'}
              </Typography>
              {!!chosen.changes.length && (
                <Typography fontWeight={700}>
                  {chosen.changes.length}{' '}
                  {chosen.changes.length === 1
                    ? 'alteração identificada'
                    : 'alterações identificadas'}{' '}
                  · {Array.from(chosen.groups).join(' · ')}
                </Typography>
              )}
              <Evidence event={chosen} />
            </>
          )}
        </Stack>
      )}
      {(!route || route === 4) && (
        <Stack data-heat-target={4} spacing={3}>
          <Typography component="h3" fontWeight={700}>
            Entenda as correções e o histórico
          </Typography>
          <Explain title="Qual é a diferença entre corrigir uma coleta e realizar uma nova medição?">
            <Typography>
              Uma correção revê dados da mesma coleta. Na aplicação como
              correção, o resultado substitui o anterior sem mudar a vigência.
              Uma nova medição representa outra coleta. Ao iniciar um novo
              período de aplicação, confira o último dia do anterior e o início
              do próximo em 4.3.
            </Typography>
          </Explain>
          <Explain title="Quando uma alteração exige nova revisão profissional?">
            <Typography>
              Se uma alteração invalidar uma confirmação técnica ou a adoção da
              conclusão da NR-15, confira as declarações em 4.2. Os valores
              podem permanecer iguais mesmo quando o profissional precisa rever
              as condições avaliadas.
            </Typography>
          </Explain>
          <Explain title="O que acontece com os resultados anteriormente aplicados?">
            <Typography>
              Salvar um rascunho mantém os resultados em uso. Confira em 4.3
              quais vínculos receberão a revisão e em 4.4 o efeito previsto ao
              salvar. A data da coleta pode ser diferente do início da vigência.
            </Typography>
          </Explain>
          <Explain title="Por que os registros anteriores são preservados?">
            <Typography>
              O histórico permite consultar quem fez cada alteração, quando ela
              ocorreu e quais resultados foram aplicados. Quando faltam dados
              para comparar dois registros, o impacto permanece indeterminado.
            </Typography>
          </Explain>
        </Stack>
      )}
    </Stack>
  );
}
