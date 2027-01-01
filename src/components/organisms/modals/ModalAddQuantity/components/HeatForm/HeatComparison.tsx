import { useHeatSources } from '@v2/pages/companies/ho-monitoring/HeatBindingPicker';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';
import { heatPgrReceipts } from './heat-pgr-receipts';
import { useEffect, useState } from 'react';
import { alpha } from '@mui/material/styles';
import { api } from 'core/services/apiClient';
import {
  heatPolicyModes,
  resolveHeatPolicy,
  type HeatPolicy,
} from 'core/utils/heat-pgr-policy';
import { policyLabels } from '@v2/pages/companies/ho-monitoring/heat-simulation';
import { Alert, Box, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  heatNumber,
  historicalHeatRisk,
  savedHeatForHygiene,
  type HeatAssessment,
  type calculateHeat,
} from 'core/utils/heat-assessment';
import { heatComparison, ltcatComparison } from './heat-comparison';
import { unit } from './HeatResultTable';
import { nhoDecision } from './HeatNhoResult';
const temp = (v: number | null) => unit(v, '°C');
const marginText = (m: number) =>
  Math.abs(m) <= 1e-9
    ? 'No limite'
    : (Math.abs(m) < 0.00005 ? 'Menos de 0,0001 °C' : temp(Math.abs(m))) +
      (m < 0 ? ' acima' : ' abaixo');
export function HeatComparison({
  a,
  r,
  data,
  measuredOn,
  onOpen,
}: {
  a: HeatAssessment;
  r: ReturnType<typeof calculateHeat>;
  data: IUseModalQuantity['data'];
  measuredOn?: string;
  onOpen?: () => void;
}) {
  const viewing = data.heatFieldOperation === 'VIEW';
  const archived = viewing && !!savedHeatForHygiene(data);
  const companyId = data.heatCompanyId;
  const sources = useHeatSources(
    companyId,
    data.heatSheetId ? data.heatWorkspaceId : '',
  );
  const original = data.heatOriginalMeasurement;
  const unchanged =
    data.heatFieldOperation === 'VIEW' ||
    (data.heatFieldOperation !== 'NEW_MEASUREMENT' &&
      measuredOn === original?.measuredOn &&
      JSON.stringify(a) === JSON.stringify(original?.heatAssessment));
  const revision = unchanged
    ? data.heatMeasurementTimeline?.revision
    : undefined;
  const receipts = heatPgrReceipts(
    data.heatSheetId,
    revision,
    r.version,
    sources.isError ? undefined : sources.data,
    data.heatRevisions,
  );
  const activeReceipts = receipts.filter((item) => item.status === 'active');
  const { criteria, names, min, partial } = heatComparison(r);

  const n = r.nho06;
  const u = heatNumber(a.measurementUncertainty);
  const [loaded, setLoaded] = useState<{
    id: string;
    policy: HeatPolicy | null;
  }>();
  useEffect(() => {
    if (!companyId || viewing) return;
    let active = true;
    api
      .get<HeatPolicy>('company/' + companyId + '/heat-policy')
      .then(({ data }) => {
        if (
          !heatPolicyModes.includes(data.mode) ||
          !Number.isSafeInteger(data.revision) ||
          data.revision < 0
        )
          throw Error();
        if (active) setLoaded({ id: companyId, policy: data });
      })
      .catch(() => {
        if (active) setLoaded({ id: companyId, policy: null });
      });
    return () => {
      active = false;
    };
  }, [companyId, viewing]);
  const policy = companyId && !viewing
    ? loaded?.id === companyId
      ? loaded.policy
      : undefined
    : null;
  const decision = policy && resolveHeatPolicy(a, policy, r);
  const selected = decision?.selected?.source;
  const risk = decision?.risk ?? historicalHeatRisk(a, r);
  const winners = criteria.flatMap((c, index) =>
    names.includes(c.name) ? [index] : [],
  );
  const badge = (label: string) => (
    <Box
      component="span"
      sx={{
        display: 'block',
        width: 'fit-content',
        mx: 'auto',
        mt: '4px',
        px: '6px',
        borderRadius: '10px',
        border: '1px solid',
        color: 'primary.main',
        fontWeight: 700,
        typography: 'caption',
        ...((label.startsWith('PGR ') || label === 'Empate técnico') && {
          '&&': {
            bgcolor: 'primary.emphasisBackground',
            color: 'primary.onEmphasis',
            borderColor: 'primary.emphasisBackground',
            fontWeight: 700,
            borderRadius: '999px',
            px: '10px',
            py: '2px',
            whiteSpace: 'nowrap',
          },
        }),
      }}
    >
      {label}
    </Box>
  );
  const combined = (values: string[]) => {
    if (!winners.length) return '—';
    if (winners.every((j) => values[j] === values[winners[0]]))
      return values[winners[0]];
    return winners.map((j) => (
      <Box key={criteria[j].name}>
        {criteria[j].name} · {values[j]}
      </Box>
    ));
  };
  const columns = [...criteria, ltcatComparison(r)];
  const rows: [string, string[]][] = [
    ['Ajuste por vestimenta', columns.map((c) => temp(c.adjustment))],
    ['IBUTG considerado', columns.map((c) => temp(c.value))],
    [
      'Nível de ação',
      columns.map((c, i) =>
        c.name === 'LTCAT' ||
        i === 1 ||
        a.acclimatization !== 'YES' ||
        (i === 2 && a.routine === 'NON_ROUTINE')
          ? '—'
          : temp(c.action),
      ),
    ],
    ['Limite de exposição', columns.map((c) => temp(c.limit))],
    [
      'Margem (limite − IBUTG)',
      columns.map((c) =>
        c.margin == null
          ? '—'
          : Math.abs(c.margin) <= 1e-9
            ? '0 °C'
            : Math.abs(c.margin) < 0.00005
              ? (c.margin < 0 ? '−' : '+') + '< 0,0001 °C'
              : (c.margin > 0 ? '+' : '') + temp(c.margin),
      ),
    ],
    [
      'Em relação ao limite',
      columns.map((c) =>
        c.margin == null
          ? c.reason
          : Math.abs(c.margin) <= 1e-9
            ? 'No limite'
            : c.margin < 0
              ? 'Acima'
              : 'Abaixo',
      ),
    ],
  ];
  return (
    <Stack spacing={1}>
      {onOpen && (
        <Typography fontWeight={700} color="primary.main">
          Resultados por finalidade
        </Typography>
      )}
      {risk.level === 6 ? (
        <Alert severity="error">
          <strong>{risk.label}</strong> · {risk.reason}
        </Alert>
      ) : n.ceilingPending ? (
        <Alert severity="warning">Verificação do teto pendente em 3.4.</Alert>
      ) : null}
      <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: '12px' }}>
        <Typography fontWeight={700}>
          {partial ? 'Comparação parcial · ' : ''}
          {min == null
            ? 'Menos de dois critérios comparáveis'
            : (names.length > 1
                ? 'Empate na menor margem · '
                : 'Mais restritivo pela margem · ') +
              names.join(' e ') +
              ' · ' +
              marginText(min)}
        </Typography>
        {viewing ? (
          <Box>
            <Typography variant="body2">
              {archived ? 'Risco ocupacional da revisão' : 'Risco recalculado para consulta'} · <strong>{risk.label}</strong>
            </Typography>
            {risk.level !== 6 && <Typography variant="body2">{risk.reason}</Typography>}
          </Box>
        ) : (
          <>
            <Typography variant="body2">
              Política vigente da empresa ·{' '}
              <strong>
                {policy
                  ? policyLabels[policy.mode]
                  : policy === null
                    ? 'Indisponível'
                    : 'Carregando…'}
              </strong>
            </Typography>
            <Typography variant="body2">
              {decision && !selected && !decision.interrupted
                ? 'PGR pendente'
                : 'PGR previsto para novo envio'}{' '}
              ·{' '}
              <strong>
                {selected ?? (decision?.interrupted ? 'Teto NHO 06' : 'Pendente')}
              </strong>
              {(selected || risk.level === 6) && (
                <>
                  {' '}
                  · Risco ocupacional · <strong>{risk.label}</strong>
                </>
              )}
            </Typography>
            {decision && (
              <Typography variant="body2">
                {decision.reason} {decision.excluded.join(' ')}
                {selected &&
                  decision.riskSource !== selected &&
                  ' Classificação mantida por ' + decision.riskSource + '.'}
              </Typography>
            )}
            {selected && risk.level !== 6 && (
              <Typography variant="body2">{risk.reason}</Typography>
            )}
          </>
        )}
      </Box>
      {revision && data.heatSheetId && sources.isError && (
        <Alert severity="warning">
          Não foi possível conferir os vínculos atuais do inventário.
        </Alert>
      )}
      {receipts.map(({ name, at, decision: sent, status, period }, index) => (
        <Box
          key={index}
          sx={{ bgcolor: 'action.hover', borderRadius: 2, p: '12px' }}
        >
          <Typography fontWeight={700}>
            {status === 'active'
              ? 'PGR aplicado'
              : status === 'scheduled'
                ? 'PGR programado'
                : 'PGR aplicado na ocasião do envio'}{' '}
            · {name}
            {at && ' · ' + new Date(at).toLocaleDateString('pt-BR')}
          </Typography>
          {period && (
            <Typography variant="body2">Vigência · {period}</Typography>
          )}
          {status !== 'active' && status !== 'scheduled' && (
            <Typography variant="body2">
              {status === 'history'
                ? 'Este envio já não está ativo no vínculo.'
                : 'Vínculo atual não confirmado.'}
            </Typography>
          )}
          {sent ? (
            <>
              <Typography variant="body2">
                {'mode' in sent
                  ? 'Política no envio · ' +
                    policyLabels[sent.mode] +
                    ' · Revisão ' +
                    sent.revision
                  : 'Regra anterior da NR-9 · Política da época não registrada'}
              </Typography>
              <Typography variant="body2">
                <strong>
                  {sent.selected?.source ?? 'Teto NHO 06'} · Risco ocupacional ·{' '}
                  {sent.risk.label}
                </strong>
              </Typography>
              <Typography variant="body2">
                {'mode' in sent && (
                  <>
                    {sent.reason} {sent.excluded.join(' ')}{' '}
                  </>
                )}
                {sent.risk.reason}
              </Typography>
            </>
          ) : (
            <Typography variant="body2">
              Política e critério do envio indisponíveis no histórico.
            </Typography>
          )}
        </Box>
      ))}
      {onOpen && (
        <Box sx={{ overflowX: 'auto' }}>
          <Box
            component="table"
            aria-label="Resultados por finalidade"
            sx={{
              width: '100%',
              color: 'text.primary',
              borderCollapse: 'collapse',
              textAlign: 'left',
              '& th, & td': {
                p: 2,
                borderBottom: 1,
                borderColor: 'divider',
                color: 'text.primary',
              },
              '& thead': { bgcolor: 'action.hover' },
            }}
          >
            <thead>
              <tr>
                {['Finalidade', 'Critério', 'IBUTG', 'Limite', 'Resultado'].map(
                  (title) => (
                    <th key={title} scope="col">
                      {title}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {receipts.map(({ name, decision: sent, status }, index) => (
                <tr key={index}>
                  <th scope="row">
                    {status === 'active'
                      ? 'PGR aplicado'
                      : status === 'scheduled'
                        ? 'PGR programado'
                        : 'PGR no envio'}
                    {receipts.length > 1 && ' · ' + name}
                  </th>
                  <td>
                    {sent?.selected?.source ??
                      (sent?.interrupted ? 'Teto NHO 06' : 'Indisponível')}
                  </td>
                  <td>{sent?.selected ? temp(sent.selected.value) : '—'}</td>
                  <td>{sent?.selected ? temp(sent.selected.limit) : '—'}</td>
                  <td>{sent?.risk.label ?? 'Indisponível'}</td>
                </tr>
              ))}
              {viewing ? (
                <tr>
                  <th scope="row">{archived ? 'Risco da revisão' : 'Risco recalculado'}</th>
                  <td>NR-9</td>
                  <td>{temp(r.nr9.value)}</td>
                  <td>{temp(r.nr9.limit)}</td>
                  <td>{risk.label}</td>
                </tr>
              ) : (
                <tr>
                  <th scope="row">PGR previsto</th>
                  <td>{selected ?? '—'}</td>
                  <td>{temp(decision?.selected?.value ?? null)}</td>
                  <td>{temp(decision?.selected?.limit ?? null)}</td>
                  <td>
                    {selected || risk.level === 6 ? risk.label : 'Pendente'}
                  </td>
                </tr>
              )}
              {[1, 3].map((j) => (
                <tr key={j}>
                  <th scope="row">{j === 1 ? 'Insalubridade' : 'LTCAT'}</th>
                  <td>{j === 1 ? 'NR-15' : 'Método NHO 06 · Limite NR-15'}</td>
                  <td>{columns[j].reason ? '—' : temp(columns[j].value)}</td>
                  <td>{columns[j].reason ? '—' : temp(columns[j].limit)}</td>
                  <td>{rows[5][1][j]}</td>
                </tr>
              ))}
            </tbody>
          </Box>
          <Typography variant="body2">
            Insalubridade e LTCAT mostram a comparação quantitativa. A conclusão
            previdenciária depende da avaliação do período.
          </Typography>
        </Box>
      )}
      {!onOpen && (
        <>
          <Typography variant="body2">
            Taxa metabólica média · <b>{unit(r.metabolism, 'W')}</b>　 IBUTG sem
            ajuste · <b>{temp(r.raw)}</b>
          </Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <Box
              component="table"
              aria-label="Comparação dos critérios de calor"
              sx={{
                width: '100%',
                minWidth: 920,
                tableLayout: 'fixed',
                borderCollapse: 'collapse',
                typography: 'body2',
                fontVariantNumeric: 'tabular-nums',
                color: 'text.primary',
                '& tr > :nth-child(2)': {
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.09),
                  width: '18%',
                },
                '& thead': { bgcolor: 'action.hover' },
                '& th': { color: 'text.primary' },
                '& th, & td': {
                  p: '8px',
                  overflowWrap: 'anywhere',
                  textAlign: 'center',
                  borderBottom: 1,
                  borderColor: 'divider',
                },
                '& th:first-of-type': { textAlign: 'left', width: '19%' },
              }}
            >
              <thead>
                <tr>
                  <th scope="col">Referência</th>
                  <th scope="col">
                    Mais restritivo
                    <Typography display="block" variant="caption">
                      {names.join(' e ') || 'Sem comparação'}
                    </Typography>
                    {names.length > 1 && badge('Empate técnico')}
                    {policy?.mode === 'MOST_RESTRICTIVE' &&
                      selected &&
                      badge('Política vigente')}
                  </th>
                  {criteria.map((c) => (
                    <th scope="col" key={c.name}>
                      {c.name}
                      <Typography display="block" variant="caption">
                        {c.purpose}
                      </Typography>
                      {activeReceipts.some(
                        (item) => item.decision?.selected?.source === c.name,
                      ) && badge('PGR aplicado')}
                      {receipts.some(
                        (item) =>
                          item.status === 'scheduled' &&
                          item.decision?.selected?.source === c.name,
                      ) && badge('PGR programado')}
                      {selected === c.name &&
                        !activeReceipts.some(
                          (item) => item.decision?.selected?.source === c.name,
                        ) &&
                        badge('PGR previsto')}
                    </th>
                  ))}
                  <th scope="col">
                    LTCAT
                    <Typography display="block" variant="caption">
                      Previdenciário
                    </Typography>
                    <Typography display="block" variant="caption">
                      NHO 06 {n.edition && `(${n.edition})`} · Limite NR-15
                    </Typography>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, values], i) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <Box
                      component="td"
                      sx={
                        names.length && [1, 3, 4].includes(i)
                          ? { fontWeight: 700, color: 'primary.main' }
                          : { color: 'text.primary' }
                      }
                    >
                      {combined(values)}
                    </Box>
                    {values.map((v, j) => (
                      <Box
                        component="td"
                        key={columns[j].name}
                        sx={
                          ((i === 1 || i === 3) && v !== 'Pendente') ||
                          (i === 4 && names.includes(columns[j].name))
                            ? { color: 'primary.main', fontWeight: 700 }
                            : { color: 'text.primary' }
                        }
                      >
                        {((j === 1 && r.nr15.outOfScope) ||
                          (columns[j].name === 'LTCAT' && columns[j].reason)) &&
                        i !== 5
                          ? '—'
                          : v}
                      </Box>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Box>
          </Box>
          {r.nr15.outOfScope && (
            <Typography variant="body2">
              NR-15 fora da comparação por{' '}
              {a.routine === 'NON_ROUTINE'
                ? 'atividade eventual ou não rotineira'
                : 'trabalho a céu aberto sem fonte artificial de calor'}
              .
            </Typography>
          )}
          {a.acclimatization === 'NO' && (
            <Typography variant="body2">
              Incerteza de medição ·{' '}
              {u != null && u > 0 && a.uncertaintySource?.trim()
                ? '± ' + temp(u) + ' · ' + a.uncertaintySource
                : 'Sem documentação completa'}
            </Typography>
          )}
          {a.acclimatization === 'YES' &&
            a.routine !== 'NON_ROUTINE' &&
            n.uncertainty && (
              <Typography variant="body2">
                Região de incerteza da NHO 06 · {temp(n.uncertainty[0])} a{' '}
                {temp(n.uncertainty[1])}
              </Typography>
            )}
          <Typography variant="caption">
            A menor margem é apurada antes do arredondamento e exclui o LTCAT. A
            coluna LTCAT compara o IBUTG da NHO 06 com o limite da NR-15. A
            conclusão previdenciária depende da análise do período de exposição.
          </Typography>
        </>
      )}
      {!n.ceilingExceeded && (
        <Typography variant="body2">NHO 06 · {nhoDecision(r)[0]}</Typography>
      )}
      {onOpen && (
        <Box>
          <SActionButton appearance="command" onClick={onOpen}>
            Consultar comparação
          </SActionButton>
        </Box>
      )}
    </Stack>
  );
}
