import React from 'react';
import type { IRiskData } from 'core/interfaces/api/IRiskData';
import { chemicalMeasurementToday } from 'core/utils/chemical-measurement';
import {
  HEAT_ENGINE_VERSION,
  HEAT_V4,
  historicalHeatRisk,
  heatPgrValues,
  validHeatAssessment,
  savedHeatForHygiene,
} from 'core/utils/heat-assessment';
import type { resolveHeatPolicy } from 'core/utils/heat-pgr-policy';

type Decision = ReturnType<typeof resolveHeatPolicy> & {
  reclassification?: { method?: string };
};
type Measurement = Parameters<typeof savedHeatForHygiene>[0] & {
  type?: string;
  heatInventoryDecisions?: Record<string, Decision>;
  heatAssessment?: unknown;
  fieldOrigin?: { pending?: boolean; pgr?: Decision };
  heatMeasurementTimeline?: {
    revision?: number;
    effectiveFrom?: string;
    history?: {
      revision?: number;
      change: string;
      effectiveFrom?: string;
      effectiveThrough: string;
      measurement: Measurement;
      engineResult: Measurement['heatResult'];
      fieldOrigin?: Measurement['fieldOrigin'];
    }[];
  };
};

export function heatProbabilityTip(
  json: unknown,
  q?: IRiskData['quantitativeProbability'],
) {
  let m = json as Measurement;
  if (m?.type !== 'HEAT' || !q?.probability) return;
  const timeline = m.heatMeasurementTimeline;
  const decisions = m.heatInventoryDecisions;
  let period = timeline?.revision;
  if (timeline?.effectiveFrom) {
    const today = chemicalMeasurementToday();
    if (timeline.effectiveFrom > today) {
      const h = timeline.history
        ?.slice()
        .reverse()
        .find(
          (x) =>
            x.change === 'NEW_MEASUREMENT' &&
            x.effectiveThrough >= today &&
            (!x.effectiveFrom || x.effectiveFrom <= today),
        );
      if (!h) return;
      period = h.revision;
      m = {
        ...h.measurement,
        heatResult: h.engineResult,
        fieldOrigin: h.fieldOrigin,
      };
    }
  }
  const a = m.heatAssessment;
  const r = savedHeatForHygiene(m);
  if (!r || !validHeatAssessment(a) || m.fieldOrigin?.pending) return;
  const decision = decisions?.[period ?? 0] ?? m.fieldOrigin?.pgr;
  const risk = decision?.risk ?? historicalHeatRisk(a, r);
  if (risk.level !== q.riskLevel) return;
  const source = decision?.riskSource ?? 'NR-9';
  const pair = decision
    ? decision.candidates?.find((x) => x.source === source)
    : heatPgrValues(r);
  const method = decision?.reclassification?.method ?? decision?.engine ?? r.version;
  const current = method === HEAT_ENGINE_VERSION || method === HEAT_V4;
  const accl =
    a.acclimatization === 'YES' &&
    !(source === 'NHO 06' && a.routine === 'NON_ROUTINE');
  const margin = pair && pair.limit - pair.value;
  const rows = [
    accl ? 'Até o nível de ação' : 'Mais de 2 °C abaixo do limite',
    accl
      ? method === HEAT_V4
        ? 'Acima do nível de ação, antes do limite inferior da região de incerteza'
        : 'Acima do nível de ação, até o limite inferior da região de incerteza, inclusive'
      : 'Mais de 1 até 2 °C abaixo',
    accl
      ? method === HEAT_V4
        ? 'A partir do limite inferior da região de incerteza (regra histórica)'
        : 'Na região de incerteza da NHO 06'
      : 'Mais de 0,5 até 1 °C abaixo',
    'De 0 a 0,5 °C abaixo, incluindo igualdade',
    'Acima do limite',
    'Valor teto ultrapassado',
  ];
  const labels = [
    'Muito baixo',
    'Baixo',
    'Moderado',
    'Alto',
    'Muito alto',
    'Interromper atividades',
  ];
  return (
    <div style={{ fontSize: 12, lineHeight: 1.45, padding: 4 }}>
      <strong>
        {source} ·{' '}
        {risk.level === 6
          ? 'Interromper atividades'
          : 'Risco ' +
            risk.label.toLowerCase() +
            ' · S' +
            q.severity +
            ' → P' +
            q.probability}
      </strong>
      {margin != null && Number.isFinite(margin) && risk.level !== 6 && (
        <div>
          Margem (limite − IBUTG) · {margin.toFixed(4).replace('.', ',')} °C
        </div>
      )}
      <div style={{ marginTop: 5 }}>{risk.reason}</div>
      {current && a.acclimatization !== 'UNKNOWN' && (
        <>
          <div style={{ marginBlock: 6 }}>
            <strong>
              Faixas do SimpleSST ·{' '}
              {accl ? 'aclimatizados' : 'não aclimatizados'}
            </strong>
          </div>
          {rows.map((row, i) => (
            <div
              key={row}
              style={{ fontWeight: risk.level === i + 1 ? 700 : 400 }}
            >
              {risk.level === i + 1 && '▸ '}
              {labels[i]} — {row}
            </div>
          ))}
          <div style={{ marginTop: 6 }}>
            Prevalece a faixa mais grave. Se o intervalo de medição alcançar o
            limite, o risco é no mínimo moderado.
          </div>
        </>
      )}
    </div>
  );
}
