import {
  calculateHeat,
  HEAT_ENGINE_VERSION,
  historicalHeatRisk,
  HeatAssessment,
} from './heat-assessment';

type Result = ReturnType<typeof calculateHeat>;
type Sheet = { heatAssessment?: HeatAssessment; heatResult?: Result };
const labels: Record<string, string> = {
  ABOVE: 'Acima',
  BELOW: 'Abaixo',
  EQUAL: 'Igual',
  ACCEPTABLE: 'Aceitável',
  ACTION_EXCEEDED: 'Nível de ação ultrapassado',
  LIMIT_EXCEEDED: 'Limite ultrapassado',
  UNCERTAINTY: 'Região de incerteza',
  ACCLIMATIZATION_REQUIRED: 'Aclimatização pendente',
  OUT_OF_SCOPE: 'Fora do escopo',
  PENDING: 'Pendente',
  INCONCLUSIVE: 'Inconclusivo',
  CHARACTERIZED: 'Caracterizada',
  NOT_CHARACTERIZED: 'Não caracterizada',
};

function display(value: unknown, unit = '', digits = 4): string {
  if (value == null) return 'Indisponível';
  if (Array.isArray(value))
    return value.map((v) => display(v, unit, digits)).join(' – ') || 'Nenhuma';
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
  if (typeof value === 'number')
    return (
      value.toLocaleString('pt-BR', { maximumFractionDigits: digits }) + unit
    );
  return labels[String(value)] ?? String(value);
}

// Hold the original inputs fixed so that editing or clearing a review cannot look like an engine change.
export function heatEngineComparison(previous?: Sheet) {
  const a = previous?.heatAssessment;
  const old = previous?.heatResult;
  if (!a || !old?.version || old.version === HEAT_ENGINE_VERSION) return null;
  if (!old.nr15 || !old.nr9 || !old.nho06)
    return {
      rows: [],
      reason:
        'O cálculo anterior está incompleto. Não foi possível comparar os resultados.',
      context: '',
    };
  const next = calculateHeat(a);
  const rows: { label: string; before: string; after: string }[] = [];
  function compare(label: string, before: unknown, after: unknown, unit = '') {
    if (JSON.stringify(before ?? null) === JSON.stringify(after ?? null))
      return;
    const digits = display(before, unit) === display(after, unit) ? 16 : 4;
    rows.push({
      label,
      before: display(before, unit, digits),
      after: display(after, unit, digits),
    });
  }
  const risk = historicalHeatRisk(a, next);
  const prior = historicalHeatRisk(a, old);
  compare('Risco ocupacional', prior.label, risk.label);
  compare('Avaliação válida', old.valid, next.valid);
  compare('IBUTG médio sem ajuste', old.raw, next.raw, ' °C');
  compare('Metabolismo', old.metabolism, next.metabolism, ' W');
  compare('Duração', old.minutes, next.minutes, ' min');
  compare('Ajuste global', old.adjustment, next.adjustment, ' °C');
  compare('IBUTG ajustado', old.value, next.value, ' °C');
  for (const [key, name] of [
    ['nr15', 'NR-15'],
    ['nr9', 'NR-9'],
    ['nho06', 'NHO 06'],
  ] as const) {
    compare(name + ' · IBUTG', old[key].value, next[key].value, ' °C');
    compare(
      name + ' · Ajuste',
      old[key].adjustment,
      next[key].adjustment,
      ' °C',
    );
    compare(name + ' · Limite', old[key].limit, next[key].limit, ' °C');
    if (key !== 'nr15') {
      compare(
        name + ' · Nível de ação',
        old[key].action,
        next[key].action,
        ' °C',
      );
      compare(name + ' · Faixa', old[key].band, next[key].band);
    }
  }
  compare('NR-15 · Insalubridade', old.nr15.status, next.nr15.status);
  compare('NR-15 · Fora do escopo', old.nr15.outOfScope, next.nr15.outOfScope);
  compare(
    'NR-15 · Pendências',
    [...(old.nr15.scopeMissing ?? [])].sort(),
    [...next.nr15.scopeMissing].sort(),
  );
  compare(
    'NR-15 · Metabolismo de referência',
    old.nr15.limitMetabolism,
    next.nr15.limitMetabolism,
    ' W',
  );
  compare(
    'NR-15 · Relação com o limite',
    old.nr15.relation,
    next.nr15.relation,
  );
  compare(
    'NR-9 · Nível de ação pendente',
    !!old.nr9.actionPending,
    !!next.nr9.actionPending,
  );
  compare(
    'NR-9 · Vestimenta pendente',
    !!old.nr9.clothingPending,
    !!next.nr9.clothingPending,
  );
  compare(
    'NHO 06 · Incerteza',
    old.nho06.uncertainty,
    next.nho06.uncertainty,
    ' °C',
  );
  compare(
    'NHO 06 · Teto ultrapassado',
    !!old.nho06.ceilingExceeded,
    !!next.nho06.ceilingExceeded,
  );
  compare(
    'NHO 06 · Teto pendente',
    !!old.nho06.ceilingPending,
    !!next.nho06.ceilingPending,
  );
  const ceilings = old.nho06.ceiling;
  if (!ceilings) compare('NHO 06 · Verificação do teto', null, true);
  for (
    let i = 0;
    i < Math.max(ceilings?.length ?? 0, next.nho06.ceiling.length);
    i++
  ) {
    const from = ceilings?.[i],
      to = next.nho06.ceiling[i];
    const label = 'NHO 06 · Situação ' + (i + 1);
    compare(label + ' · IBUTG', from?.value, to?.value, ' °C');
    compare(label + ' · Teto', from?.limit, to?.limit, ' °C');
    compare(label + ' · Relação com o teto', from?.relation, to?.relation);
  }
  if (!rows.length) return null;
  const { value, limit } = next.nr9;
  const context =
    prior.level !== risk.level && value != null && limit != null
      ? 'NR-9 · IBUTG de ' +
        display(value, ' °C') +
        ' e limite de ' +
        display(limit, ' °C') +
        '.'
      : '';
  const reason =
    prior.level !== risk.level
      ? risk.reason
      : 'Com os mesmos dados da coleta, o novo motor recalculou os itens destacados abaixo.';
  return { rows, reason, context };
}

export function heatEngineChanged(previous?: Sheet) {
  return !!heatEngineComparison(previous);
}
