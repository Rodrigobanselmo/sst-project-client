import { calibrationSummary } from './heat-calibration';
import { heatReadingSchedule } from 'core/utils/heat-assessment';
import type { calculateHeat, HeatAssessment } from 'core/utils/heat-assessment';
import { collectorMessage, heatFieldTarget, heatWizardSections } from './heat-wizard-flow';

type Result = ReturnType<typeof calculateHeat>;
export function thermalChecks(r: Result) {
  const means = r.situations.flatMap((s) => (s.mean == null ? [] : [s.mean]));
  const { value, limit, ceiling } = r.nho06;
  const peaks = ceiling.map(
    (c, i) =>
      r.situations[i].peak != null &&
      value != null &&
      limit != null &&
      value <= limit + 1e-9 &&
      c.value != null &&
      c.value > limit + 1e-9,
  );
  return {
    means,
    variation:
      means.length > 1 && Math.max(...means) - Math.min(...means) > 1e-9,
    peaks,
  };
}

type Notice = { id: string; message: string; part?: number };
export function heatAttention(a: HeatAssessment, r: Result) {
  const all: Notice[] = [];
  collectAttention(a, r, all, all);
  return all;
}

function collectAttention(
  a: HeatAssessment,
  r: Result,
  alerts: Notice[],
  findings: Notice[],
) {
  const add = (id: string, message: string, part = 2) => alerts.push({ id, message, part });
  const finding = (id: string, message: string) =>
    findings.push({ id, message });
  const { nr15, nr9, nho06: n } = r;
  const { variation, peaks } = thermalChecks(r);
  if (!nr15.outOfScope && !nr15.scopeMissing.length) {
    if (r.metabolism != null && nr15.limit == null)
      add(
        'nr15',
        'Taxa metabólica fora do Quadro 1 da NR-15. Avaliar a referência aplicável.',
      );
    else if (r.valid && nr15.relation === 'ABOVE')
      finding(
        'nr15',
        'O IBUTG supera o limite do Anexo 3. Conferir a fundamentação do resultado.',
      );
  }
  if (a.clothing && nr9.clothingPending)
    add(
      'nr9',
      'Vestimenta sem ajuste próprio no Quadro 4 da NR-9. Avaliar o incremento.', 1,
    );
  if (r.metabolism != null && nr9.actionPending)
    add('nr9', 'Taxa metabólica fora da faixa do Quadro 1 da NR-9.');
  if (r.valid && nr9.band === 'LIMIT_EXCEEDED')
    finding(
      'nr9',
      'Limite de exposição ultrapassado. Conferir a conduta preventiva.',
    );
  if (r.valid && nr9.band === 'ACTION_EXCEEDED')
    finding(
      'nr9',
      'Nível de ação ultrapassado. Conferir as medidas preventivas.',
    );
  if (r.valid && n.band === 'UNCERTAINTY')
    finding(
      'nho06',
      'Média na região de incerteza. Examinar as medidas preventivas e corretivas.',
    );
  if (r.valid && n.band === 'ACTION_EXCEEDED')
    finding(
      'nho06',
      'Nível de ação ultrapassado. Examinar as medidas preventivas.',
    );
  if (r.valid && n.band === 'LIMIT_EXCEEDED')
    finding(
      'nho06',
      'A média supera o limite de exposição. Examinar as medidas corretivas imediatas.',
    );
  if (r.metabolism != null && n.band === 'INCONCLUSIVE' && n.value != null)
    add(
      'nho06',
      'Comparação da média sem referência tabelada suficiente. Avaliar a faixa metabólica.',
    );
  n.ceiling.forEach((c, i) => {
    const prefix = 'Situação ' + (i + 1) + ' · ';
    if (c.relation === 'ABOVE')
      finding(
        'nho06',
        prefix +
          'Valor teto ultrapassado. Examinar a exposição e as proteções imediatamente.',
      );
    else if (c.limit == null && r.situations[i].metabolism != null)
      add(
        'nho06',
        prefix + 'Taxa fora da Tabela 3. O teto requer análise específica.', 4,
      );
    if (peaks[i])
      add(
        'nho06',
        prefix +
          'O máximo pontual supera o limite da média. Investigar as variações e a representatividade da série.', 4,
      );
  });
  if (variation)
    add(
      'nho06',
      'Verificar se há alternância rotineira e significativa entre ambientes quentes e frios.', 5,
    );
}

export function checklist(
  sections: ReturnType<typeof heatWizardSections>,
  r: Result,
  a: HeatAssessment,
  timingError?: string,
  collectorMissing = false,
) {
  const reasons = [...r.missing];
  if (a.acclimatization === 'UNKNOWN')
    reasons.push({
      field: 'acclimatization',
      message: 'Defina a aclimatização para a comparação preventiva.',
    });
  for (const message of r.nr15.scopeMissing)
    reasons.push({
      message,
      field: message.includes('vestimenta')
        ? 'clothing'
        : message.includes('fonte artificial')
          ? 'artificialSource'
          : message.includes('rotina')
            ? 'routine'
            : 'environment',
    });
  if (timingError && !reasons.some((x) => x.message === timingError))
    reasons.push({ field: 'situations.0.time', message: timingError });
  return sections.slice(0, 2).flatMap((group, step) =>
    group.map((item, index) => {
      const problems = reasons.filter(
        (x) => heatFieldTarget(x.field).section === item.id,
      );
      if (item.id === 'identification' && collectorMissing) {
        if (item.statusLabel && item.statusLabel !== collectorMessage)
          problems.push({field: '', message: item.statusLabel});
        problems.push({field: 'heatCollectors', message: collectorMessage});
      }
      if (!problems.length && item.state === 'pending')
        problems.push({
          field: '',
          message: item.statusLabel || 'Verifique este item.',
        });
      return {
        step,
        id: item.id,
        label: `${step + 1}.${index + 1} ${item.title}`,
        problems,
      };
    }),
  );
}

// Display only. Keep checklist and the approval gates independent of these notices.
export function reviewNotices(
  a: HeatAssessment,
  r: Result,
  measuredOn?: string,
) {
  const calibration = calibrationSummary(a.calibration, measuredOn);
  const alerts: Notice[] = [];
  if (a.calibration.trim() && calibration.status === 'warning')
    alerts.push({ id: 'equipment', part: 2, message: calibration.message });
  a.situations.forEach((s, i) => {
    if (s.mode === 'DIRECT' || !s.endTime) return;
    const schedule = heatReadingSchedule(s);
    if (schedule.from != null && s.endTime !== schedule.lastTime.slice(0, 5))
      alerts.push({
        id: 'readings',
        part: i * 6 + 4,
        message:
          'Situação ' +
          (i + 1) +
          ' · Fim informado anteriormente em ' +
          s.endTime +
          '. Confira o início e as leituras.',
      });
  });
  const findings: Notice[] = [];
  collectAttention(a, r, alerts, findings);
  const uniqueAlerts = alerts.filter(
    (x, i, all) => all.findIndex((y) => y.id === x.id && y.message === x.message) === i,
  );
  const count = uniqueAlerts.length;
  const attention = count === 1 ? '1 alerta técnico' : count + ' alertas técnicos';
  const calibrationInfo = calibration.status === 'info' && a.calibration.trim()
    ? 'Informação complementar · 2.1 · ' + calibration.message
    : '';
  return { alerts: uniqueAlerts, findings, calibration, calibrationInfo, attention };
}

export function newCollectionHint({ date, readingsPending, applied }: {
  date: string;
  readingsPending: boolean;
  applied: boolean;
}) {
  return [
    'Confira as condições reaproveitadas da coleta anterior.',
    !date && 'Informe a data da nova coleta em 1.1.',
    readingsPending && 'Confira as leituras de IBUTG em 1.3.',
    applied && 'Salvar o rascunho mantém as aplicações vigentes desta ficha.',
  ].filter(Boolean).join(' ');
}
