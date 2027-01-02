import { ThemeProvider } from '@mui/material/styles';
import { heatChevronColor, heatTechnicalColor, heatContrastTheme } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-technical-color';
import { activeHeatDraft } from './ho-heat-records';
import { heatPeriod, heatScheduled } from 'core/utils/heat-validity';
import { HeatCollectionChoices } from './HeatCollectionChoices';
import { useState } from 'react';
import { Box, Stack, TableRow, TableCell, Typography } from '@mui/material';
import ChevronRight from '@mui/icons-material/ChevronRight';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import AddOutlined from '@mui/icons-material/AddOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { calculateHeat, heatNumber } from 'core/utils/heat-assessment';
import { heatSummaryRows } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatResultSummary';
import {
  localDate,
  collectors,
} from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-history';
import {
  bindingIds,
  latestHeatCollection,
  heatCollectionStatus,
  jobNames,
  type HeatCollection,
  type HeatSource,
  type IndependentHeatSheet,
} from './ho-heat-records';
import { heatCoverage } from './heat-coverage';

type Item = { record: HeatCollection; state: string };
export function HeatListFilters({
  view,
  status,
  matches,
  scoped,
  change,
}: {
  view: string;
  status: string;
  matches: Item[];
  scoped: Item[];
  change: (view: string, status: string) => void;
}) {
  const sheetCount = (items: Item[]) => new Set(items.map(item => item.record.source)).size;
  const current = sheetCount(matches.filter(x => latestHeatCollection(x.record)));
  const previous = sheetCount(matches.filter(x => !latestHeatCollection(x.record)));
  const counts = new Map<string, number>();
  for (const state of new Set(scoped.map(item => item.state))) {
    counts.set(state, sheetCount(scoped.filter(item => item.state === state)));
  }
  return (
    <Box display="flex" alignItems="center" flexWrap="wrap" gap={4} my={4}>
      <Box
        role="group"
        aria-label="Período das coletas"
        display="flex"
        gap={2}
        flexWrap="wrap"
      >
        {['Atuais', 'Anteriores', 'Todas'].map((v, i) => (
          <SActionButton
            key={v}
            appearance={v === view ? 'brand-light' : 'glass'}
            aria-pressed={v === view}
            onClick={() => change(v, '')}
          >
            {v} · {[current, previous, sheetCount(matches)][i]}
          </SActionButton>
        ))}
      </Box>
      {view !== 'Anteriores' && (
        <Box
          role="group"
          aria-label="Filtrar por situação"
          display="flex"
          gap={2}
          flexWrap="wrap"
          borderLeft={1}
          borderColor="divider"
          pl={4}
        >
          {[
            'Em preenchimento',
            'Aguardando revisão',
            'Revisão pendente',
            'Parcialmente revisada',
            'Revisada',
            'Resultado anterior',
            'Coleta anterior',
          ]
            .filter(
              (k) =>
                counts.has(k) ||
                status === k ||
                ['Revisão pendente', 'Revisada'].includes(k),
            )
            .map((k) => (
              <SActionButton
                key={k}
                appearance={status === k ? 'brand-light' : 'glass'}
                aria-pressed={status === k}
                disabled={!counts.has(k) && status !== k}
                onClick={() => change(view, status === k ? '' : k)}
              >
                {k} · {counts.get(k) ?? 0}
              </SActionButton>
            ))}
        </Box>
      )}
    </Box>
  );
}

const fmt = (v: unknown, unit = '°C') => {
  const n = heatNumber(v);
  return n == null
    ? '—'
    : n.toLocaleString('pt-BR', { maximumFractionDigits: 4 }) + ' ' + unit;
};
const count = (n: number, one: string, many: string) =>
  n + ' ' + (n === 1 ? one : many);
const stamp = (v?: string | null) =>
  v ? new Date(v).toLocaleString('pt-BR') : '';
function Results({
  record,
  status,
  result: r,
}: {
  record: HeatCollection;
  status: string;
  result: ReturnType<typeof calculateHeat> | undefined;
}) {
  const q = record.quantity;
  if (!r?.nr15 || !r.nr9 || !r.nho06 || !Array.isArray(r.situations))
    return (
      <Typography variant="body2">
        IBTG sem ajuste · {fmt(q.ibtug)}. Sem resultados estruturados para
        comparar.
      </Typography>
    );
  const stale =
    status === 'Revisão pendente' &&
    (!record.source.fieldSheet || !q.heatReviewAudit);
  return (
    <>
      <Typography variant="body2">
        IBTG médio sem ajuste · {fmt(r.raw)}　 Ajuste NHO 06 (2025) ·{' '}
        {fmt(r.adjustment)}
      </Typography>
      <Box
        component="table"
        sx={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '0.875rem',
          '& td, & th': {
            textAlign: 'left',
            pr: 5,
            py: 2,
            borderBottom: 1,
            borderColor: 'divider',
          },
          '& td:nth-of-type(-n+2)': {
            whiteSpace: 'nowrap',
            color: heatTechnicalColor,
            fontWeight: 700,
          },
        }}
      >
        <thead>
          <tr>
            <th>Critério</th>
            <th>IBTG considerado</th>
            <th>Limite de exposição</th>
            <th>Conclusão</th>
          </tr>
        </thead>
        <tbody>
          {heatSummaryRows(r).map(([id, label, title], i) => {
            const ref = [r.nr15, r.nr9, r.nho06][i];
            const preventive = i === 1 ? r.nr9 : r.nho06;
            const missing =
              i === 0 && (r.nr15.outOfScope || r.nr15.scopeMissing?.length);
            const text =
              stale && i === 0 ? 'Revisão da conclusão pendente' : title;
            const tone =
              stale && i === 0
                ? 'warning.main'
                : i === 0
                  ? r.nr15.status === 'CHARACTERIZED'
                    ? 'error.main'
                    : r.nr15.status === 'NOT_CHARACTERIZED'
                      ? 'success.main'
                      : 'text.primary'
                  : !r.valid
                    ? 'text.primary'
                    : (i === 2 && r.nho06.ceilingExceeded) ||
                        preventive.band === 'LIMIT_EXCEEDED'
                      ? 'error.main'
                      : preventive.band === 'ACTION_EXCEEDED' ||
                          preventive.band === 'UNCERTAINTY' ||
                          text?.includes('estudo detalhado')
                        ? 'warning.main'
                        : 'text.primary';
            return (
              <tr key={id}>
                <th scope="row">{label.slice(4)}</th>
                <td>{fmt(ref.value)}</td>
                <td>{missing ? '—' : fmt(ref.limit)}</td>
                <td>
                  <Box color={tone}>{text || 'Pendente'}</Box>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Box>
    </>
  );
}

function measurementResult({ quantity: q, current }: HeatCollection) {
  return q.heatResult ?? (current && q.heatAssessment && !q.heatMeasurementTimeline && !q.fieldOrigin
    ? calculateHeat(q.heatAssessment) : undefined);
}

export function HeatListRow({
  collections,
  record,
  status,
  sources,
  binding,
  user,
  open,
  editLink,
}: {
  record: HeatCollection;
  status: string;
  collections: HeatCollection[];
  sources: Map<string, HeatSource>;
  binding: string;
  user?: { id?: number | string; name?: string } | null;
  open: (mode: 'VIEW' | 'CORRECTION' | 'NEW_MEASUREMENT', history?: boolean, selected?: HeatCollection) => void;
  editLink: (sheet: IndependentHeatSheet) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const { source, quantity: q, current } = record;
  const sheet = source.fieldSheet;
  const editable = collections.find(item => item.current);
  const showActions = current || !!(sheet && editable);
  const ids = sheet ? bindingIds(sheet) : [source.id];
  const rows = ids.flatMap((id) => sources.get(id) ?? []);
  const coverage = heatCoverage(
    rows,
    sheet?.id,
    q.heatMeasurementTimeline?.revision,
    [],
  );
  const complete = rows.length === ids.length && coverage.complete;
  const actor = (id?: number) =>
    sheet?.revisions.find((r) => r.actor?.id === id)?.actor?.name ||
    (id && String(user?.id) === String(id) ? user?.name : undefined) ||
    'Não identificado';
  const review = (audit?: { actorId: number; reviewedAt: string }) =>
    audit
      ? [actor(audit.actorId), stamp(audit.reviewedAt)]
          .filter(Boolean)
          .join(' · ')
      : 'Sem confirmação';
  const legal = !!(q.heatAssessment?.reviewed && q.heatReviewAudit);
  const main = measurementResult(record);
  const details = (item: HeatCollection) => {
    const { quantity: q, current } = item;
    const coverage = heatCoverage(rows, sheet?.id, q.heatMeasurementTimeline?.revision, []);
    const complete = rows.length === ids.length && coverage.complete;
    const main = measurementResult(item);
    const jobs = Array.from(
      new Map(
        [...coverage.byId.values()].flatMap((x) =>
          x.jobs.map((j) => [j.id, j] as const),
        ),
      ).values(),
    );
    const team = collectors(q);
    const latest = sheet?.revisions.at(-1);
    const history = [
      sheet && count(sheet.revision, 'versão', 'versões'),
      count(item.corrections.length, 'correção', 'correções'),
    ]
      .filter(Boolean)
      .join(' · ');
    return (
      <Stack spacing={3} pl={4}>
        <Typography fontWeight={700} color="text.primary">
          Resultados da avaliação · {localDate(q.measuredOn)}
        </Typography>
        <Results record={item} status={heatCollectionStatus(item)} result={main} />
        <Box display="grid" gridTemplateColumns="1fr 1fr" gap={6} mt={2}>
          <Stack spacing={1}>
            <Typography fontWeight={700} color="text.primary">
              Abrangência da coleta
            </Typography>
            <Typography variant="body2">{binding}</Typography>
            {(current || sheet) && !!ids.length && (
              <>
                <Typography variant="body2">
                  {complete
                    ? jobNames(jobs) || 'Nenhum cargo abrangido.'
                    : 'Não foi possível conferir todos os cargos.'}
                </Typography>
                {sheet && complete && coverage.total > 0 && (
                  <Typography variant="body2">
                    {coverage.covered
                      ? coverage.outside
                        ? 'Resultado aplicado a parte dos cargos.'
                        : 'Resultado aplicado a todos os cargos abrangidos.'
                      : 'Resultado desta medição ainda não aplicado aos cargos.'}
                  </Typography>
                )}
              </>
            )}
            {!current && !sheet && (
              <Typography variant="body2">
                Coleta disponível para consulta.
              </Typography>
            )}
          </Stack>
          <Stack spacing={1}>
            <Typography fontWeight={700} color="text.primary">
              Rastreabilidade
            </Typography>
            <Typography variant="body2">
              Execução da coleta · {team}
            </Typography>
            <Typography variant="body2">
              Última edição da ficha ·{' '}
              {latest?.actor?.name || actor(item.actorId ?? undefined)}{' '}
              {stamp(latest?.createdAt ?? item.recordedAt)}
            </Typography>
            <Typography variant="body2">
              Conclusão da NR-15 · {review(q.heatReviewAudit)}
            </Typography>
            {sheet && (
              <Typography variant="body2">
                Revisão técnica · {review(q.professionalReview?.audit)}
              </Typography>
            )}
            <Typography variant="body2">{history}</Typography>
          </Stack>
        </Box>
      </Stack>
    );
  };
  const bindingSummary = ids.length
    ? count(ids.length, 'vínculo', 'vínculos') +
      (current && complete
        ? ' · ' + count(coverage.total, 'cargo abrangido', 'cargos abrangidos')
        : '')
    : 'Sem vínculo';
  const reviewLabel =
    status === 'Parcialmente revisada'
      ? legal
        ? 'NR-15 adotada · Revisão técnica sem confirmação'
        : 'Revisão técnica confirmada · NR-15 sem adoção'
      : null;
  return (
    <ThemeProvider theme={heatContrastTheme}>
      <TableRow>
        <TableCell sx={{ minWidth: 228, width: '34%' }}>
          <Box
            component="button"
            type="button"
            aria-expanded={expanded}
            aria-label={
              (expanded ? 'Recolher' : 'Ver') + ' detalhes de ' + source.name
            }
            onClick={() => setExpanded(!expanded)}
            sx={{
              display: 'flex',
              gap: 2,
              p: 0,
              alignItems: 'center',
              textAlign: 'left',
              background: 'none',
              border: 0,
              cursor: 'pointer',
              font: 'inherit',
              color: 'text.primary',
            }}
          >
            <ChevronRight
              sx={{
                transform: expanded ? 'rotate(90deg)' : 'none',
                color: heatChevronColor,
              }}
            />
            <Box component="span">
              <strong>{source.name}</strong>
              {ids.length > 0 && binding !== source.name && (
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                  title={binding}
                  sx={{
                    display: '-webkit-box',
                    WebkitLineClamp: 1,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {binding}
                </Typography>
              )}
              <Typography
                component="span"
                display="block"
                variant="body2"
                color="text.secondary"
              >
                {collections.length > 1 && collections.length + ' medições · '}{bindingSummary}
              </Typography>
            </Box>
          </Box>
        </TableCell>
        <TableCell>{localDate(q.measuredOn)}
          {(q.heatMeasurementTimeline?.effectiveFrom || q.heatMeasurementTimeline?.effectiveThrough) &&
            <Typography variant="body2">{heatScheduled(q.heatMeasurementTimeline) && 'Programada · '}{heatPeriod(q.heatMeasurementTimeline)}</Typography>}
        </TableCell>
        <TableCell>
          <Box sx={{ color: heatTechnicalColor }} fontWeight={700} whiteSpace="nowrap">
            {fmt(main?.nr15?.value)}
          </Box>
          {main?.nr15?.value == null && heatNumber(q.ibtug) != null && (
            <Typography variant="caption" display="block" whiteSpace="nowrap">
              Sem ajuste · {fmt(q.ibtug)}
            </Typography>
          )}
          {main?.nr15?.limit != null &&
            !main.nr15.outOfScope &&
            !main.nr15.scopeMissing?.length && (
              <Typography variant="caption" display="block" whiteSpace="nowrap">
                Limite NR-15 ·{' '}
                <Box component="strong" sx={{ color: heatTechnicalColor }}>
                  {fmt(main.nr15.limit)}
                </Box>
              </Typography>
            )}
        </TableCell>
        <TableCell sx={{ whiteSpace: 'nowrap' }}>
          {fmt(main?.metabolism ?? q.mw, 'W')}
        </TableCell>
        <TableCell>
          <Box
            fontWeight={600}
            color={
              status === 'Revisão pendente'
                ? 'warning.main'
                : status === 'Revisada'
                  ? 'success.main'
                  : 'text.primary'
            }
          >
            {status}
          </Box>
          {reviewLabel && (
            <Typography variant="caption">{reviewLabel}</Typography>
          )}
        </TableCell>
        <TableCell>
          <Stack direction="row" flexWrap="wrap" gap={2}>
            <SActionButton
              appearance="command"
              startIcon={<VisibilityOutlined />}
              onClick={() => open('VIEW')}
            >
              Abrir ficha
            </SActionButton>
            {showActions && sheet && !sheet.quantity.draftOnly && editable?.quantity.heatAssessment && (
              <SActionButton appearance="command" startIcon={<AddOutlined />} onClick={() => open('NEW_MEASUREMENT')}>
                {sheet.quantity.heatDrafts?.new ? 'Continuar nova medição' : 'Nova medição'}
              </SActionButton>
            )}
            {showActions && (
              <SActionButton
                appearance="command"
                startIcon={<EditOutlined />}
                onClick={() => open('CORRECTION')}
              >
                {sheet?.quantity.draftOnly || collections.some(item=>!!activeHeatDraft(item)) ? 'Continuar rascunho' : 'Corrigir'}
              </SActionButton>
            )}
            {showActions && sheet && !sheet.quantity.draftOnly && (
              <SActionButton
                appearance="command"
                startIcon={<LinkOutlined />}
                onClick={() => editLink(sheet)}
              >
                {sheet.riskDataId ? 'Revisar vínculos' : 'Vincular'}
              </SActionButton>
            )}
            {(sheet || q.heatAssessment) && (
              <SActionButton
                appearance="command"
                startIcon={<HistoryOutlined />}
                onClick={() => open('VIEW', true)}
              >
                Histórico
              </SActionButton>
            )}
          </Stack>
        </TableCell>
      </TableRow>
      {expanded && (
        <TableRow>
          <TableCell
            colSpan={6}
            sx={{ '&&&&:only-of-type': { borderRadius: 2, px: 6 } }}
          >
            <HeatCollectionChoices
              records={collections}
              choose={item => open('VIEW', false, item)}
              details={details}
            />
          </TableCell>
        </TableRow>
      )}
    </ThemeProvider>
  );
}
