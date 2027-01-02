import ArrowForward from '@mui/icons-material/ArrowForward';
import { useHeatSources } from '@v2/pages/companies/ho-monitoring/HeatBindingPicker';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';
import { heatPgrReceipts } from './heat-pgr-receipts';
import { useEffect, useState } from 'react';
import { HeatCriteriaPanel } from './HeatCriteriaPanel';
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
  historicalHeatRisk,
  savedHeatForHygiene,
  type HeatAssessment,
  type calculateHeat,
} from 'core/utils/heat-assessment';
import { heatComparison, ltcatComparison } from './heat-comparison';
import { unit } from './HeatResultTable';
import { nhoDecision } from './HeatNhoResult';
const temp = (v: number | null) => unit(v, '°C');
export function HeatComparison({
  a,
  r,
  data,
  measuredOn,
  route,
  navigate,
  onOpen,
}: {
  a: HeatAssessment;
  r: ReturnType<typeof calculateHeat>;
  data: IUseModalQuantity['data'];
  measuredOn?: string;
  route?: number;
  navigate?: (step: number, id: string) => void;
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
  const policy =
    companyId && !viewing
      ? loaded?.id === companyId
        ? loaded.policy
        : undefined
      : null;
  const decision = policy && resolveHeatPolicy(a, policy, r);
  const selected = decision?.selected?.source;
  const risk = decision?.risk ?? historicalHeatRisk(a, r);
  const columns = [...criteria, ltcatComparison(r)];
  const alerts = (
    <>
      {risk.level === 6 ? (
        <Alert severity="error">
          <strong>{risk.label}</strong> · {risk.reason}
        </Alert>
      ) : n.ceilingPending ? (
        <Alert severity="warning">Verificação do teto pendente em 3.4.</Alert>
      ) : null}
    </>
  );
  const application = (
    <>
      <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: '12px' }}>
        {viewing ? (
          <Box>
            <Typography variant="body2">
              {archived
                ? 'Risco ocupacional da revisão'
                : 'Risco recalculado para consulta'}{' '}
              · <strong>{risk.label}</strong>
            </Typography>
            {risk.level !== 6 && (
              <Typography variant="body2">{risk.reason}</Typography>
            )}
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
                {selected ??
                  (decision?.interrupted ? 'Teto NHO 06' : 'Pendente')}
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
    </>
  );
  if (!onOpen)
    return (
      <HeatCriteriaPanel
        {...{
          a,
          r,
          route,
          navigate,
          columns,
          names,
          min,
          partial,
          selected,
          application,
          alerts,
          viewing,
        }}
        applied={activeReceipts.map((item) => item.decision?.selected?.source)}
        scheduled={receipts
          .filter((item) => item.status === 'scheduled')
          .map((item) => item.decision?.selected?.source)}
      />
    );
  return (
    <Stack spacing={1}>
      <Typography fontWeight={700} color="primary.main">
        Resultados por finalidade
      </Typography>
      {alerts}
      {partial && <Typography>Comparação parcial</Typography>}
      {application}
      <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
        <Box
          component="table"
          data-review-results=""
          aria-label="Resultados por finalidade"
          sx={{
            width: '100%',
            tableLayout: 'fixed',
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
                <td data-label="Critério">
                  {sent?.selected?.source ??
                    (sent?.interrupted ? 'Teto NHO 06' : 'Indisponível')}
                </td>
                <td data-label="IBUTG">
                  {sent?.selected ? temp(sent.selected.value) : '—'}
                </td>
                <td data-label="Limite">
                  {sent?.selected ? temp(sent.selected.limit) : '—'}
                </td>
                <td data-label="Resultado">
                  {sent?.risk.label ?? 'Indisponível'}
                </td>
              </tr>
            ))}
            {viewing ? (
              <tr>
                <th scope="row">
                  {archived ? 'Risco da revisão' : 'Risco recalculado'}
                </th>
                <td data-label="Critério">NR-9</td>
                <td data-label="IBUTG">{temp(r.nr9.value)}</td>
                <td data-label="Limite">{temp(r.nr9.limit)}</td>
                <td data-label="Resultado">{risk.label}</td>
              </tr>
            ) : (
              <tr>
                <th scope="row">PGR previsto</th>
                <td data-label="Critério">{selected ?? '—'}</td>
                <td data-label="IBUTG">
                  {temp(decision?.selected?.value ?? null)}
                </td>
                <td data-label="Limite">
                  {temp(decision?.selected?.limit ?? null)}
                </td>
                <td data-label="Resultado">
                  {selected || risk.level === 6 ? risk.label : 'Pendente'}
                </td>
              </tr>
            )}
            {[1, 3].map((j) => (
              <tr key={j}>
                <th scope="row">{j === 1 ? 'Insalubridade' : 'LTCAT'}</th>
                <td data-label="Critério">
                  {j === 1 ? 'NR-15' : 'Método NHO 06 · Limite NR-15'}
                </td>
                <td data-label="IBUTG">
                  {columns[j].reason ? '—' : temp(columns[j].value)}
                </td>
                <td data-label="Limite">
                  {columns[j].reason ? '—' : temp(columns[j].limit)}
                </td>
                <td data-label="Resultado">
                  {columns[j].reason ||
                    (columns[j].margin == null
                      ? '—'
                      : Math.abs(columns[j].margin!) <= 1e-9
                        ? 'No limite'
                        : columns[j].margin! < 0
                          ? 'Acima do limite'
                          : 'Abaixo do limite')}
                </td>
              </tr>
            ))}
          </tbody>
        </Box>
        <Typography variant="body2">
          Insalubridade e LTCAT mostram a comparação quantitativa. A conclusão
          previdenciária depende da avaliação do período.
        </Typography>
      </Box>
      {!n.ceilingExceeded && (
        <Typography variant="body2">NHO 06 · {nhoDecision(r)[0]}</Typography>
      )}
      <Box>
        <SActionButton
          appearance="command"
          endIcon={<ArrowForward fontSize="small" />}
          onClick={onOpen}
        >
          Consultar comparação
        </SActionButton>
      </Box>
    </Stack>
  );
}
