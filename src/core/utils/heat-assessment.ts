import { HEAT_ACTIVITIES, HEAT_TABLES } from './heat-tables';

export const HEAT_V4 = 'HEAT/4-NR9-NR15-2017-NHO06-2025';
export const HEAT_ENGINE_VERSION = 'HEAT/5-NR9-NR15-2017-NHO06-2025';
export const HEAT_CLOTHING = [
  { id: 'SHORT', label: 'Calça e camisa de manga curta', nho: -1, nr9: null, nr15: null },
  { id: 'UNIFORM', label: 'Calça e camisa de manga longa', nho: 0, nr9: 0, nr15: 0 },
  { id: 'COVERALL', label: 'Macacão de tecido simples', nho: 0, nr9: 0, nr15: 0 },
  { id: 'SMS', label: 'Macacão de polipropileno SMS', nho: 0.5, nr9: 0.5, nr15: 0.5 },
  { id: 'POLYOLEFIN', label: 'Macacão de poliolefina', nho: 1, nr9: 2, nr15: 2 },
  { id: 'DOUBLE', label: 'Vestimenta de tecido duplo', nho: 3, nr9: 3, nr15: 3 },
  { id: 'APRON', label: 'Avental longo de manga longa impermeável ao vapor', nho: 4, nr9: 4, nr15: 4 },
  { id: 'VAPOR', label: 'Macacão impermeável ao vapor', nho: 10, nr9: 10, nr15: 10 },
  { id: 'VAPOR_OVER', label: 'Macacão impermeável ao vapor sobre a roupa de trabalho', nho: 12, nr9: 12, nr15: 12 },
] as const;
export type SensorRow = { tbn: string; tg: string; tbs: string };
export type HeatSituation = {
  id: string; location: string; task: string; activityId: string; minutes: string;
  time: string; nextDay?: boolean; endTime?: string; periodRationale?: string; stabilizationMinutes?: string; readings: string[];
  mode?: 'SIMPLE' | 'DETAILED' | 'DIRECT' | 'VARIABLE';
  directValue?: string; declared?: boolean;
  samples?: SensorRow[]; interval?: 1 | 2 | 3; variableConfirmed?: boolean;
  solar?: 'YES' | 'NO' | 'UNKNOWN'; sensors?: SensorRow[];
};
export const emptySensorRow = (): SensorRow => ({ tbn: '', tg: '', tbs: '' });

function clockMinutes(value?: string) {
  if (!value || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

// The schedule is derived, never stored as observed timestamps.
export function heatReadingSchedule(s: HeatSituation) {
  const start = clockMinutes(s.time);
  const end = clockMinutes(s.endTime);
  const count = heatCount(s);
  const step = s.mode === 'VARIABLE' ? s.interval ?? 1 : 1;
  const last = start === null ? null : start + (count - 1) * step;
  const nextDay = last !== null && last >= 1440;
  const at = (index: number) => {
    if (start === null) return '—';
    const minute = start + index * step;
    const hh = String(Math.floor(minute / 60) % 24).padStart(2, '0');
    const mm = String(minute % 60).padStart(2, '0');
    const days = Math.floor(minute / 1440) + (s.nextDay ? 1 : 0);
    return hh + ':' + mm + (days ? (days === 1 ? ' (+1 dia)' : ' (+2 dias)') : '');
  };
  const startError = start === null ? 'Informe o horário da primeira leitura (HH:mm).' : '';
  let endError = '';
  // Historical sheets without a reading mode recorded only one time.
  if (s.mode || s.endTime !== undefined) {
    if (end === null) endError = 'Informe o horário final da medição (HH:mm).';
    else if (last !== null && start !== null &&
      ((end === start && count > 1) || (end < start && !nextDay) || (end < start ? end + 1440 : end) < last))
      endError = 'O fim deve ser igual ou posterior à última leitura, às ' + at(count - 1) + '.';
  }
  const offset = s.nextDay ? 1440 : 0;
  return { at, lastTime: at(count - 1), startError, endError,
    from: start === null ? null : start + offset, to: last === null ? null : last + offset };
}

export function withHeatEnd(s: HeatSituation): HeatSituation {
  const schedule = heatReadingSchedule(s);
  return { ...s, endTime: schedule.startError ? '' : schedule.lastTime.slice(0, 5) };
}

export function heatCollectionPeriod(rows: HeatSituation[]) {
  const times = rows.map(heatReadingSchedule);
  const errors: string[] = [];
  const adjustments: Array<{ time: string; nextDay: boolean; label: string; end: string }> = [];
  let latest = -1;
  times.forEach(({ from, to }, i) => {
    if (from === null || to === null) return;
    if (latest >= 0 && from <= times[latest].to!) {
      const prior = times[latest];
      const firstAllowed = prior.at(prior.to! - prior.from! + 1);
      const minute = prior.to! + 1;
      // Start times can be represented on the collection date or the following day.
      if (minute < 2880) {
        const time = firstAllowed.slice(0, 5);
        const nextDay = minute >= 1440;
        const end = heatReadingSchedule({ ...rows[i], time, nextDay }).lastTime;
        adjustments[i] = { time, nextDay, label: firstAllowed, end };
      }
      const reason = from < prior.from!
        ? `A situação ${i+1} começa antes da situação ${latest+1}. Mude a ordem ou informe o início a partir de ${firstAllowed}.`
        : `A situação ${latest+1} termina às ${prior.lastTime}. Inicie a situação ${i+1} a partir de ${firstAllowed}.`;
      errors[i] = reason;
    }
    if (latest < 0 || to > times[latest].to!) latest = i;
  });
  const period = latest >= 0 && !errors.length && times.every(t => t.from !== null)
    ? times[0].at(0) + ' às ' + times[latest].lastTime : '';
  return { period, errors, adjustments };
}

export function heatSequenceError(a: HeatAssessment) {
  return heatCollectionPeriod(a.situations).errors.find(Boolean) || '';
}

export function heatCount(s: HeatSituation) {
  if (s.mode === 'DIRECT') return 1;
  if (s.mode === 'VARIABLE') return s.samples!.length;
  return s.mode === 'DETAILED' ? s.sensors!.length : s.readings.length;
}

export function heatPoint(s: HeatSituation, r: SensorRow) {
  const wet = heatNumber(r.tbn), globe = heatNumber(r.tg), dry = heatNumber(r.tbs);
  if (wet === null || globe === null) return null;
  if (s.solar === 'NO') return (7 * wet + 3 * globe) / 10;
  return s.solar === 'YES' && dry !== null ? (7 * wet + 2 * globe + dry) / 10 : null;
}

export function heatSamplingPlan(s: HeatSituation, total: number) {
  const minutes = heatNumber(s.minutes);
  const step = s.interval ?? 1;
  // A one-minute series may represent the planned hour only after professional confirmation.
  const size = s.samples?.length ?? 0;
  const minuteSeries = total === 1 && minutes === 60 && s.mode === 'VARIABLE' &&
    step === 1 && size >= 20 && size <= 60;
  const target = minuteSeries ? size : total === 1 ? Math.ceil(60 / step)
    : minutes && minutes > 0 && minutes <= 60 ? Math.ceil(minutes) : 0;
  const values = (s.samples ?? []).map(r => heatPoint(s, r));
  const complete = values.length > 0 && values.every((v): v is number => v !== null);
  const mean = complete ? values.reduce((sum, v) => sum + v, 0) / values.length : null;
  const peak = complete ? Math.max(...values) : null;
  const issue = !target ? 'Informe a duração no planejamento.'
    : total > 1 && step !== 1 ? 'Use intervalos de um minuto para o plano com várias situações.'
    : values.length !== target ? 'Confira o plano de ' + target + ' leituras e o intervalo escolhido.'
    : !complete ? 'Complete os sensores de todas as amostras.'
    : !s.variableConfirmed ? 'Confirme a representatividade da série e a análise das variações térmicas.' : '';
  return { target, step, mean, peak, issue };
}

function validRows(rows: any, min: number) {
  return Array.isArray(rows) && rows.length >= min && rows.length <= 120 &&
    rows.every((r: any) => object(r) && Object.keys(r).every(k => ['tbn','tg','tbs'].includes(k)) &&
      text(r.tbn,30) && text(r.tg,30) && text(r.tbs,30));
}

function validSensorInput(s: any) {
  return (s.mode === undefined || s.mode === 'SIMPLE' || s.mode === 'DETAILED' || s.mode === 'DIRECT' || s.mode === 'VARIABLE') &&
    (s.directValue === undefined || text(s.directValue,30)) &&
    (s.declared === undefined || typeof s.declared === 'boolean') &&
    (s.variableConfirmed === undefined || typeof s.variableConfirmed === 'boolean') &&
    (s.interval === undefined || [1,2,3].includes(s.interval)) &&
    (s.mode !== 'VARIABLE' || (s.samples && s.interval)) &&
    (s.samples === undefined || validRows(s.samples,1)) &&
    (s.nextDay === undefined || typeof s.nextDay === 'boolean') &&
    (s.endTime === undefined || text(s.endTime, 5)) &&
    (s.solar === undefined || ['YES','NO','UNKNOWN'].includes(s.solar)) &&
    (s.mode !== 'DETAILED' || !!s.sensors) &&
    (s.sensors === undefined || validRows(s.sensors,5));
}

// NHO 06 (2025), 5.1 and 8.2. Use only the last five consecutive readings, never isolated windows per sensor.
export function heatSensors(s: HeatSituation) {
  const rows = s.sensors ?? [];
  const keys: (keyof SensorRow)[] = s.solar === 'YES' ? ['tbn','tg','tbs'] : ['tbn','tg'];
  const solarKnown = s.solar === 'YES' || s.solar === 'NO';
  const series = keys.map(key => {
    const values = rows.map(r => heatNumber(r[key]));
    let low = Infinity, high = -Infinity, count = 0;
    for (let i = values.length - 1; i >= 0 && count < 5; i--) {
      const v = values[i];
      if (v === null) break;
      low = Math.min(low,v);
      high = Math.max(high,v);
      if (high-low > 0.4 + 1e-9) break;
      count++;
    }
    const last = values.slice(-5);
    const range = last.length === 5 && last.every((v): v is number => v !== null)
      ? Math.max(...last) - Math.min(...last) : null;
    return { key, values, count, range };
  });
  const incomplete = series.some(sensor => sensor.values.includes(null));
  const count = Math.min(...series.map(sensor => sensor.count));
  const stable = solarKnown && !incomplete && count >= 5;
  const averages = series.map(sensor => {
    const samples = sensor.values.slice(-count) as number[];
    return { key: sensor.key, range: sensor.range, stable: sensor.count >= 5,
      mean: stable ? samples.reduce((sum,v) => sum + v,0)/count : null };
  });
  const mean = stable ? (7*averages[0].mean! + (s.solar === 'YES'
    ? 2*averages[1].mean! + averages[2].mean! : 3*averages[1].mean!))/10 : null;
  return { averages, count, mean, incomplete, solarKnown };
}
export type HeatAssessment = {
  version: 1;
  environment: 'CLOSED' | 'OPEN' | 'UNKNOWN';
  artificialSource: 'YES' | 'NO' | 'UNKNOWN';
  routine: 'DAILY' | 'NON_ROUTINE' | 'UNKNOWN';
  acclimatization: 'YES' | 'NO' | 'UNKNOWN';
  clothing: string;
  hood: boolean;
  instrument: string;
  calibration: string;
  measurementUncertainty?: string;
  uncertaintySource?: string;
  representative: boolean;
  stabilized: boolean;
  reviewed: boolean;
  nr15ReviewEdition?: 2017;
  situations: HeatSituation[];
};
export function emptyHeatAssessment(field = false, initialMode: 'DIRECT' | 'SIMPLE' = 'SIMPLE'): HeatAssessment {
  return {
    version: 1,
    environment: 'UNKNOWN',
    artificialSource: 'UNKNOWN',
    routine: 'UNKNOWN',
    acclimatization: 'UNKNOWN',
    clothing: '',
    hood: false,
    instrument: '',
    calibration: '',
    representative: false,
    stabilized: false,
    reviewed: false,
    situations: [{ id: '1', location: '', task: '', activityId: '', minutes: '', time: '', ...(field ? { endTime: '', mode: initialMode } : {}), readings: ['', '', '', '', ''] }],
  };
}
export function heatNumber(v: unknown): number | null {
  if (!['string', 'number'].includes(typeof v) || !/^-?\d+(?:[.,]\d+)?$/.test(String(v).trim())) return null;
  const n = Number(String(v).trim().replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}
const object = (v: any) => v && typeof v === 'object' && !Array.isArray(v);
const text = (v: any, max: number) => typeof v === 'string' && v.length <= max;
/** Strict shape permits incomplete drafts, but never partially accepts malformed contracts. */
export function validHeatAssessment(a: any): a is HeatAssessment {
  return !!(
    object(a) &&
    a.version === 1 &&
    Object.keys(a).every((k) =>
      ['version', 'environment', 'artificialSource', 'routine', 'acclimatization', 'clothing', 'hood', 'instrument', 'calibration', 'measurementUncertainty', 'uncertaintySource', 'representative', 'stabilized', 'reviewed', 'nr15ReviewEdition', 'situations'].includes(
        k,
      ),
    ) &&
    ['CLOSED', 'OPEN', 'UNKNOWN'].includes(a.environment) &&
    ['YES', 'NO', 'UNKNOWN'].includes(a.artificialSource) &&
    ['DAILY', 'NON_ROUTINE', 'UNKNOWN'].includes(a.routine) &&
    ['YES', 'NO', 'UNKNOWN'].includes(a.acclimatization) &&
    (a.nr15ReviewEdition === undefined || a.nr15ReviewEdition === 2017) &&
    text(a.clothing, 50) &&
    (a.clothing === '' || HEAT_CLOTHING.some((c) => c.id === a.clothing)) &&
    ['hood', 'representative', 'stabilized', 'reviewed'].every((k) => typeof a[k] === 'boolean') &&
    text(a.instrument, 500) &&
    text(a.calibration, 1000) &&
    (a.measurementUncertainty === undefined || text(a.measurementUncertainty, 32)) &&
    (a.uncertaintySource === undefined || text(a.uncertaintySource, 1000)) &&
    Array.isArray(a.situations) &&
    a.situations.length > 0 &&
    a.situations.length <= 100 &&
    new Set(a.situations.map((s: any) => s?.id)).size === a.situations.length &&
    a.situations.every(
      (s: any) =>
        object(s) &&
        Object.keys(s).every((k) => ['id', 'location', 'task', 'activityId', 'minutes', 'time', 'nextDay', 'endTime', 'mode', 'solar', 'sensors', 'stabilizationMinutes', 'periodRationale', 'readings', 'directValue', 'declared', 'samples', 'interval', 'variableConfirmed'].includes(k)) &&
        text(s.id, 80) &&
        !!s.id &&
        text(s.location, 500) &&
        text(s.task, 2000) &&
        text(s.activityId, 20) &&
        (s.activityId === '' || HEAT_ACTIVITIES.some((v) => v.id === s.activityId)) &&
        text(s.minutes, 30) &&
        text(s.time, 5) && validSensorInput(s) &&
        (s.periodRationale === undefined || text(s.periodRationale, 1000)) &&
        (s.stabilizationMinutes === undefined || (text(s.stabilizationMinutes, 6) && /^\d*$/.test(s.stabilizationMinutes))) &&
        Array.isArray(s.readings) &&
        s.readings.length >= 5 &&
        s.readings.length <= 120 &&
        s.readings.every((v: any) => text(v, 30)),
    )
  );
}
export function heatLookup<T extends readonly number[]>(table: readonly T[], metabolism: number): T | null {
  if (!Number.isFinite(metabolism) || metabolism < table[0][0] || metabolism > table[table.length - 1][0]) return null;
  return table.find((r) => r[0] >= metabolism) || null;
}
const compare = (value: number, limit: number) => (value > limit + 1e-9 ? 'ABOVE' : Math.abs(value - limit) <= 1e-9 ? 'EQUAL' : 'BELOW');
export function calculateHeat(a: HeatAssessment) {
  if (!validHeatAssessment(a)) throw Error('Ficha de calor inválida.');
  const missing: Array<{ field: string; message: string }> = [];
  const need = (field: string, message: string) => missing.push({ field, message });
  const order = a.situations.some(s => s.mode || s.endTime !== undefined)
    ? heatCollectionPeriod(a.situations).errors : [];
  const situations = a.situations.map((s, index) => {
    if (order[index]) need('situations.' + index + '.time', order[index]);
    const prefix = `situations.${index}`;
    const activity = HEAT_ACTIVITIES.find((v) => v.id === s.activityId);
    const minutes = heatNumber(s.minutes);
    const readings = s.readings.map(heatNumber);
    if (!s.location.trim()) need(prefix + '.location', `Situação ${index + 1}: falta o local.`);
    if (!s.task.trim()) need(prefix + '.task', `Situação ${index + 1}: falta a atividade observada.`);
    if (!activity) need(prefix + '.activityId', `Situação ${index + 1}: selecione a atividade análoga e sua taxa metabólica.`);
    if (minutes === null || minutes <= 0 || minutes > 60) need(prefix + '.minutes', `Situação ${index + 1}: informe o tempo de permanência, maior que zero e até 60 minutos.`);
    const detailed = s.mode === 'DETAILED';
    const schedule = heatReadingSchedule(s);
    if (schedule.startError) need(prefix + '.time', `Situação ${index + 1}: ${schedule.startError}`);
    if (schedule.endError) need(prefix + '.endTime', `Situação ${index + 1}: ${schedule.endError}`);
    if (s.mode === 'DIRECT') {
      const mean = heatNumber(s.directValue ?? '');
      if (mean === null) need(prefix+'.directValue', 'Situação '+(index+1)+': informe o IBUTG do equipamento.');
      if (!s.declared) need(prefix+'.declared', 'Situação '+(index+1)+': confirme a estabilização em campo.');
      return { id: s.id, minutes, metabolism: activity?.watts ?? null, mean: s.declared ? mean : null };
    }
    if (s.mode === 'VARIABLE') {
      const plan = heatSamplingPlan(s, a.situations.length);
      if (plan.issue) need(prefix+'.samples', 'Situação '+(index+1)+': '+plan.issue);
      return { id: s.id, minutes, metabolism: activity?.watts ?? null, mean: plan.issue ? null : plan.mean, peak: plan.peak };
    }
    if (detailed) {
      const sensors = heatSensors(s);
      const label = 'Situação '+(index+1)+': ';
      if (!sensors.solarKnown) need(prefix+'.solar', label+'indique se há carga solar direta.');
      else if (sensors.mean === null) need(prefix+'.sensors', label+(sensors.incomplete ? 'complete as leituras dos sensores.' : 'continue até obter cinco leituras estáveis em todos os sensores aplicáveis.'));
      return { id: s.id, minutes, metabolism: activity?.watts ?? null, mean: sensors.mean };
    }
    // Older series have no per-situation declaration. Keep their original review rules.
    if (s.declared === false) need(prefix+'.declared', 'Situação '+(index+1)+': confirme a estabilização dos sensores em campo.');
    if (readings.some((v) => v === null))
      need(prefix + '.readings.' + readings.findIndex((v) => v === null), `Situação ${index + 1}: complete a leitura ${readings.findIndex((v) => v === null) + 1} de IBUTG; campo vazio não é zero.`);
    const mean = s.declared !== false && readings.every((v) => v !== null) ? (readings as number[]).reduce((x, y) => x + y, 0) / readings.length : null;
    return { id: s.id, minutes, metabolism: activity?.watts ?? null, mean };
  });
  const variableIndex = a.situations.findIndex(s => s.mode === 'VARIABLE');
  if (variableIndex >= 0) {
    const samples = a.situations.reduce((n,s) => n + (s.mode === 'VARIABLE' ? heatCount(s) : 0), 0);
    if (samples < 20) need('situations.'+variableIndex+'.samples', 'A estratégia de variações requer ao menos 20 medições consecutivas em intervalos fixos. Revise a distribuição do período crítico.');
    a.situations.forEach((s,i) => {
      if (!i || s.mode !== 'VARIABLE' || a.situations[i-1].mode !== 'VARIABLE') return;
      const before = heatReadingSchedule(a.situations[i-1]).to;
      const start = heatReadingSchedule(s).from;
      if (before !== null && start !== null && start !== before + 1)
        need('situations.'+i+'.time', 'Situação '+(i+1)+': mantenha a sequência de um minuto entre as séries do plano.');
    });
  }
  const minutes = situations.reduce((sum, s) => sum + (s.minutes ?? 0), 0);
  if (Math.abs(minutes - 60) > 1e-7) need('situations', `A composição soma ${Number(minutes.toFixed(6))} minutos; complete os mesmos 60 minutos críticos de exposição.`);
  if (!a.instrument.trim()) need('instrument', 'Identifique o medidor utilizado.');
  if (!a.calibration.trim()) need('calibration', 'Identifique o certificado e a condição de calibração do medidor.');
  if (!a.stabilized) need('stabilized', 'Confirme a adequação das leituras e da estabilização ao procedimento da NHO 06.');
  if (!a.representative) need('representative', 'Confirme que a composição representa os 60 minutos críticos da exposição examinada.');
  const clothes = HEAT_CLOTHING.find((c) => c.id === a.clothing);
  if (!clothes) need('clothing', 'Selecione a vestimenta efetivamente utilizada.');
  const timeReady = Math.abs(minutes - 60) < 1e-7 && situations.every((s) => s.minutes !== null && s.minutes > 0 && s.minutes <= 60);
  const rawReady = timeReady && situations.every((s) => s.mean !== null);
  const metabolismReady = timeReady && situations.every((s) => s.metabolism !== null);
  const raw = rawReady ? situations.reduce((sum, s) => sum + s.mean! * s.minutes!, 0) / 60 : null;
  const metabolism = metabolismReady ? situations.reduce((sum, s) => sum + s.metabolism! * s.minutes!, 0) / 60 : null;
  const action = metabolism !== null ? heatLookup(HEAT_TABLES.action, metabolism) : null;
  const limit = metabolism !== null ? heatLookup(HEAT_TABLES.limit, metabolism) : null;
  const uncertainty = metabolism !== null ? heatLookup(HEAT_TABLES.uncertainty, metabolism) : null;
  if (metabolismReady && !limit) need('situations', 'O metabolismo médio está fora do domínio das tabelas; é necessária avaliação técnica específica, sem extrapolar o limite.');
  const adjustment = clothes ? clothes.nho + (a.hood ? 1 : 0) : null;
  const nr9Adjustment = clothes && clothes.nr9 !== null ? clothes.nr9 + (a.hood ? 1 : 0) : null;
  const nr15Adjustment = clothes && clothes.nr15 !== null ? clothes.nr15 + (a.hood ? 1 : 0) : null;
  const nr15Value = raw !== null && nr15Adjustment !== null ? raw + nr15Adjustment : null;
  const value = raw !== null && adjustment !== null ? raw + adjustment : null;
  const nr9Value = raw !== null && nr9Adjustment !== null ? raw + nr9Adjustment : null;
  const valid = missing.length === 0;
  const scopeMissing: string[] = [];
  if (a.environment === 'UNKNOWN') scopeMissing.push('Defina se o ambiente é fechado ou a céu aberto.');
  if (a.environment === 'OPEN' && a.artificialSource === 'UNKNOWN') scopeMissing.push('Defina a presença de fonte artificial no ambiente a céu aberto.');
  if (a.routine === 'UNKNOWN') scopeMissing.push('Defina se a situação integra a rotina diária ou se é eventual/não rotineira.');
  const excluded = (a.environment === 'OPEN' && a.artificialSource === 'NO') || a.routine === 'NON_ROUTINE';
  if (excluded) scopeMissing.length = 0;
  if (!excluded && clothes?.nr15 === null)
    scopeMissing.push('A vestimenta de manga curta não tem incremento no Quadro 2 da NHO 06 de 2017. O ajuste exige avaliação técnica específica.');
  const relation = nr15Value !== null && limit ? compare(nr15Value, limit[1]) : null;
  const reviewPending = !excluded && a.reviewed && clothes?.id === 'POLYOLEFIN' && a.nr15ReviewEdition !== 2017;
  const nr15Status = excluded
    ? a.reviewed
      ? 'OUT_OF_SCOPE'
      : 'PENDING'
    : scopeMissing.length || !valid || !limit || nr15Value === null
      ? 'INCONCLUSIVE'
      : !a.reviewed || reviewPending
        ? 'PENDING'
        : relation === 'ABOVE'
          ? 'CHARACTERIZED'
          : 'NOT_CHARACTERIZED';
  const ceiling = situations.map((s) => {
    // Tabela 3: a primeira linha abrange M ≤ 240 W.
    const row = s.metabolism !== null ? heatLookup(HEAT_TABLES.ceiling, Math.max(240, s.metabolism)) : null;
    const point = s.mean === null ? null : s.peak ?? s.mean;
    const corrected = point !== null && adjustment !== null ? point + adjustment : null;
    return { id: s.id, reference: row?.[0] ?? null, value: corrected, limit: row?.[1] ?? null, relation: corrected !== null && row ? compare(corrected, row[1]) : null };
  });
  const nhoAccl = a.routine === 'NON_ROUTINE' ? 'NO' : a.acclimatization;
  const band = (v: number | null, accl: string) => {
    if (v === null || !limit) return 'INCONCLUSIVE';
    if (accl === 'UNKNOWN') return 'ACCLIMATIZATION_REQUIRED';
    if (accl === 'NO') return !action ? 'INCONCLUSIVE' : compare(v, action[1]) === 'ABOVE' ? 'LIMIT_EXCEEDED' : 'ACCEPTABLE';
    if (compare(v, limit[1]) === 'ABOVE') return 'LIMIT_EXCEEDED';
    if (uncertainty && compare(v, uncertainty[1]) === 'ABOVE') return 'UNCERTAINTY';
    if (!action) return 'INCONCLUSIVE';
    return compare(v, action[1]) === 'ABOVE' ? 'ACTION_EXCEEDED' : 'ACCEPTABLE';
  };
  const nr9Band = () => {
    if (nr9Value === null || !limit) return 'INCONCLUSIVE';
    if (a.acclimatization === 'UNKNOWN') return 'ACCLIMATIZATION_REQUIRED';
    if (a.acclimatization === 'NO') return !action ? 'INCONCLUSIVE' : compare(nr9Value, action[1]) === 'ABOVE' ? 'LIMIT_EXCEEDED' : 'ACCEPTABLE';
    if (compare(nr9Value, limit[1]) === 'ABOVE') return 'LIMIT_EXCEEDED';
    if (!action) return 'INCONCLUSIVE';
    return compare(nr9Value, action[1]) === 'ABOVE' ? 'ACTION_EXCEEDED' : 'ACCEPTABLE';
  };
  return {
    version: HEAT_ENGINE_VERSION,
    missing,
    valid,
    situations,
    minutes,
    raw,
    metabolism,
    adjustment,
    value,
    nr15: { status: nr15Status, outOfScope: excluded, scopeMissing, reviewPending, edition: 2017, adjustment: nr15Adjustment, value: nr15Value, limit: limit?.[1] ?? null, limitMetabolism: limit?.[0] ?? null, relation },
    nr9: {
      value: nr9Value,
      adjustment: nr9Adjustment,
      action: action?.[1] ?? null,
      limit: a.acclimatization === 'NO' ? (action?.[1] ?? null) : a.acclimatization === 'YES' ? (limit?.[1] ?? null) : null,
      band: nr9Band(),
      actionPending: action === null,
      clothingPending: !!clothes && clothes.nr9 === null,
    },
    nho06: {
      edition: 2025,
      adjustment,
      value,
      action: action?.[1] ?? null,
      limit: nhoAccl === 'NO' ? (action?.[1] ?? null) : nhoAccl === 'YES' ? (limit?.[1] ?? null) : null,
      uncertainty: uncertainty ? [uncertainty[1], uncertainty[2]] : null,
      band: band(value, nhoAccl),
      ceiling,
      ceilingExceeded: ceiling.some((c) => c.relation === 'ABOVE'),
      ceilingPending: ceiling.some((c) => c.relation === null),
    },
  };
}

/** Only a complete preventive comparison can supply the PGR. */
export function heatPgrValues(result: ReturnType<typeof calculateHeat>) {
  const { value, limit, band } = result.nr9;
  if (!result.valid || value == null || limit == null || !Number.isFinite(value) || !Number.isFinite(limit) ||
      band === 'INCONCLUSIVE' || band === 'ACCLIMATIZATION_REQUIRED') return null;
  return { value, limit };
}

// Internal preventive policy. The NR-9 comparison and NR-15 conclusion remain independent.
export function heatOccupationalRisk(a: HeatAssessment, r = calculateHeat(a)) {
  if (r.nho06.ceilingExceeded) return heatGrade(6, 'Valor teto da NHO 06 ultrapassado em situação térmica, independentemente da média.');
  const pgr = heatPgrValues(r);
  if (!pgr) return heatGrade(0, 'Complete a avaliação preventiva da NR-9.');
  return preventiveGrade(a, pgr, a.acclimatization === 'YES', r.nr9.band, r.nho06.uncertainty, 'NR-9', r.version);
}

const heatGrade = (level: 0|1|2|3|4|5|6, reason: string) => ({
    level, reason, label: ['Pendente', 'Muito baixo', 'Baixo', 'Moderado', 'Alto', 'Muito alto', 'Interromper atividades'][level],
  });

export function preventiveGrade(
  a: HeatAssessment, pgr: {value:number;limit:number}, acclimatized:boolean,
  band:string, uncertainty:number[] | null, source:'NR-9'|'NHO 06'|'NR-15',
  engine: string = HEAT_ENGINE_VERSION,
) {
  const relation = compare(pgr.value, pgr.limit);
  if (relation === 'ABOVE') return heatGrade(5, 'O IBUTG ultrapassou o limite da ' + source + '.');
  if (relation === 'EQUAL') return heatGrade(4, 'O IBUTG igualou o limite da ' + source + ', sem ultrapassá-lo.');
  const margin = pgr.limit - pgr.value;
  const hasU = !!(a.measurementUncertainty?.trim() || a.uncertaintySource?.trim());
  const u = heatNumber(a.measurementUncertainty);
  if (hasU && (u === null || u <= 0 || !a.uncertaintySource?.trim()))
    return heatGrade(0, 'Informe a incerteza expandida positiva do IBUTG e sua fonte.');

  // Internal preventive bands. Compare before rounding, independently of legal conclusions.
  let grade: ReturnType<typeof heatGrade>;
  if (compare(margin, 0.5) !== 'ABOVE')
    grade = heatGrade(4, 'O IBUTG está a até 0,5 °C abaixo do limite da ' + source + '.');
  else if (acclimatized) {
    // Quadro 3 includes the lower endpoint in ACTION_EXCEEDED. Replay v4 as recorded.
    const lower = uncertainty ? compare(pgr.value, uncertainty[0]) : null;
    if (lower === 'ABOVE' || (lower === 'EQUAL' && engine === HEAT_V4))
      grade = heatGrade(3, 'O IBUTG atingiu a região de incerteza da Tabela 4 da NHO 06.');
    else if (band === 'ACCEPTABLE')
      grade = heatGrade(1, 'O IBUTG não ultrapassou o nível de ação.');
    else if (lower === 'EQUAL')
      grade = heatGrade(2, 'Nível de ação ultrapassado. O IBUTG igualou o limite inferior, sem entrar na região de incerteza da Tabela 4 da NHO 06.');
    else grade = heatGrade(2, 'Nível de ação ultrapassado, abaixo da região de incerteza.');
  } else if (compare(margin, 1) !== 'ABOVE')
    grade = heatGrade(3, 'Margem superior a 0,5 °C e de até 1 °C.');
  else if (compare(margin, 2) !== 'ABOVE')
    grade = heatGrade(2, 'Margem superior a 1 °C e de até 2 °C.');
  else grade = heatGrade(1, 'Margem superior a 2 °C.');

  if (hasU && u !== null && compare(pgr.value + u, pgr.limit) !== 'BELOW') {
    const note = 'O intervalo de medição alcança ou ultrapassa o limite.';
    return grade.level < 3 ? heatGrade(3, note) : { ...grade, reason: grade.reason + ' ' + note };
  }
  return hasU ? grade : { ...grade, reason: grade.reason + ' Incerteza de medição não documentada.' };
}

// Historical measurements without a frozen PGR decision retain the original grading.
export function historicalHeatRisk(a: HeatAssessment, r: ReturnType<typeof calculateHeat>) {
  // Revision risk is independent of the PGR decision applied to each destination.
  const frozen = (r as typeof r & {
    revisionRisk?: ReturnType<typeof heatOccupationalRisk> & { engine: string };
  }).revisionRisk;
  if (frozen && frozen.engine === r.version && Number.isInteger(frozen.level) &&
      frozen.level >= 0 && frozen.level <= 6 && typeof frozen.label === 'string' &&
      typeof frozen.reason === 'string' && frozen.label.trim() && frozen.reason.trim()) {
    return { level: frozen.level, label: frozen.label, reason: frozen.reason };
  }
  if (r.version === HEAT_ENGINE_VERSION || r.version === HEAT_V4 || r.nho06.ceilingExceeded) return heatOccupationalRisk(a, r);
  const pgr = heatPgrValues(r);
  if (!pgr || compare(pgr.value, pgr.limit) !== 'BELOW') return heatOccupationalRisk(a, r);
  const acclimatized = a.acclimatization === 'YES';
  const band = r.nr9.band;
  const uncertainty = r.nho06.uncertainty;
  if (acclimatized) {
    if (band === 'ACCEPTABLE') return heatGrade(1, 'O IBUTG não ultrapassou o nível de ação.');
    if (uncertainty && compare(pgr.value, uncertainty[0]) !== 'BELOW')
      return heatGrade(3, 'O IBUTG preventivo atingiu a região de incerteza da Tabela 4 da NHO 06.');
    return heatGrade(2, 'Nível de ação ultrapassado, abaixo da região de incerteza.');
  }
  const u = heatNumber(a.measurementUncertainty);
  if (!a.measurementUncertainty?.trim() && !a.uncertaintySource?.trim())
    return heatGrade(2, 'Abaixo do limite. Sem incerteza de medição documentada, a margem não foi confirmada.');
  if (u === null || u <= 0 || !a.uncertaintySource?.trim())
    return heatGrade(0, 'Informe a incerteza expandida positiva do IBUTG e sua fonte.');
  return compare(pgr.value + u, pgr.limit) === 'BELOW'
    ? heatGrade(1, 'O intervalo de medição permanece abaixo do limite.')
    : heatGrade(3, 'A média está abaixo do limite, mas o intervalo de medição alcança ou ultrapassa o limite.');
}

// Read-only hygiene views retain the original calculation. Editing always uses live inputs.
export function savedHeatForHygiene(data: { heatResult?: ReturnType<typeof calculateHeat> }) {
  const r = data.heatResult;
  return r?.version && r.nr9 && r.nr15 && r.nho06 && Array.isArray(r.missing) &&
    Array.isArray(r.situations) && Array.isArray(r.nr15.scopeMissing) && Array.isArray(r.nho06.ceiling)
    ? r : undefined;
}
