export const policies = {
  MOST_RESTRICTIVE: 'Mais restritivo entre os critérios disponíveis (padrão)',
  NR15: 'Exclusivamente NR-15 — Anexo 2',
  NHO01: 'Exclusivamente NHO 01*',
  NR_FIRST: 'Priorizar NR-15 e, na ausência, utilizar NHO 01*',
  NHO_FIRST: 'Priorizar NHO 01* e, na ausência, utilizar NR-15',
};
export type Mode = keyof typeof policies;
export const note =
  '* O limite variável da NHO 01 depende da contagem de picos da jornada, registrada na coleta ou estimada a partir de uma amostra representativa. O teto independe da contagem.';
export const grades = [
  'Pendente',
  'Muito baixo',
  'Baixo',
  'Moderado',
  'Alto',
  'Muito alto',
  'Interromper atividades',
];
export type Fields = Record<string, string>;
export type Sample = { fields: Fields; rows: Fields[] };
export const num = (v?: string) =>
  v && /^\d+(?:[.,]\d+)?$/.test(v) ? Number(v.replace(',', '.')) : NaN;
export const fmt = (x: number) =>
  Number.isFinite(x)
    ? x.toLocaleString('pt-BR', { maximumFractionDigits: 3 })
    : '—';
export function count(r: Fields) {
  const k = num(r.auto === '1' ? r.observed : r.total);
  if (!Number.isSafeInteger(k) || k <= 0) return NaN;
  if (r.auto !== '1') return k;
  const t = num(r.minutes),
    day = num(r.daily);
  return t > 0 && day >= t && day <= 1440 ? Math.ceil((k * day) / t) : NaN;
}
export function grade(x: number, l: number) {
  if (!Number.isFinite(x) || !Number.isFinite(l) || x <= 0) return 0;
  const margin = l - x;
  return margin > 3 * Math.log2(10)
    ? 1
    : margin > 6
      ? 2
      : margin > 3
        ? 3
        : margin >= 0
          ? 4
          : 5;
}
export function assess({ fields: f, rows }: Sample, mode: Mode) {
  const nr = f.nr === '1',
    nho = f.nho === '1',
    fast = f.circuit === 'FAST_C';
  const a = nr ? Math.max(...rows.map((r) => num(r.nr))) : NaN;
  const b = nho ? Math.max(...rows.map((r) => num(r.peak))) : NaN;
  const n = nho ? rows.reduce((v, r) => v + count(r), 0) : NaN;
  const lt = fast ? 120 : 130,
    np = n > 0 && n <= 10000 ? Math.min(140, 160 - 10 * Math.log10(n)) : NaN;
  const na = grade(a, lt),
    nb = grade(b, np);
  const alerts: string[] = [],
    problems: string[] = [];
  const ceiling =
    (nr && rows.some((r) => num(r.nr) > lt + 10)) ||
    (nho && rows.some((r) => num(r.peak) > 140));
  const hold =
    ceiling && !(f.protection === 'Adequada comprovada' && f.proof?.trim());
  if (ceiling)
    alerts.push(
      hold
        ? 'Interromper atividades · patamar de segurança ultrapassado. Verificar imediatamente a proteção.'
        : 'Patamar de segurança ultrapassado · conferir a comprovação da proteção.',
    );
  if (a > lt) alerts.push('NR-15 · limite de tolerância ultrapassado.');
  if (b > np) alerts.push('NHO 01 · adotar medidas imediatas de controle.');
  else if (b >= np - 3)
    alerts.push(
      'NHO 01 · nível de ação alcançado. Adotar medidas preventivas.',
    );
  if (n > 10000)
    alerts.push(
      'Mais de 10.000 impactos · avaliar como ruído contínuo ou intermitente.',
    );
  if (nho && !Number.isFinite(n))
    alerts.push(
      'Complete a contagem diária de impactos para calcular o limite variável.',
    );
  if (f.concurrent === 'Sim')
    alerts.push(
      'Avaliar também o ruído contínuo ou intermitente na ficha do Anexo 1.',
    );
  if (!nr && !nho) problems.push('Escolha ao menos um critério.');
  for (const [k, label] of Object.entries({
    name: 'Identificação',
    day: 'Data da coleta',
    task: 'Atividade',
    operator: 'Responsável pela coleta',
    instrument: 'Medidor',
    calibrator: 'Calibrador',
    frequency: 'Frequência',
    concurrent: 'Ruído entre impactos',
    protection: 'Proteção',
    position: 'Posição do microfone',
  }))
    if (!f[k]?.trim()) problems.push(label);
  if (
    !/^\d{4}-\d\d-\d\d$/.test(f.day) ||
    !Number.isFinite(Date.parse(f.day)) ||
    new Date(f.day).toISOString().slice(0, 10) !== f.day
  )
    problems.push('Confira a data.');
  if (!(num(f.duration) < 1 && num(f.duration) > 0 && num(f.interval) > 1))
    problems.push(
      'Confira a duração inferior a 1 s e o intervalo superior a 1 s.',
    );
  if (f.representative !== '1' || f.position !== 'Próximo ao ouvido')
    problems.push('Verifique a representatividade e a posição da medição.');
  if (f.protection === 'Adequada comprovada' && !f.proof?.trim())
    problems.push('Fundamente a adequação da proteção.');
  if (
    !(
      num(f.before) > 0 &&
      num(f.after) > 0 &&
      Math.abs(num(f.before) - num(f.after)) <= 1 &&
      f.integrity === '1'
    )
  )
    problems.push(
      'Confira integridade, bateria e verificações inicial e final (variação máxima de 1 dB).',
    );
  if (!rows.length || rows.some((r) => !r.name?.trim()))
    problems.push('Identifique cada situação.');
  if (
    nr &&
    (!['LINEAR', 'FAST_C'].includes(f.circuit) ||
      !na ||
      rows.some((r) => !(num(r.nr) > 0)) ||
      (fast && f.noImpact !== '1'))
  )
    problems.push('Confira o circuito e as leituras da NR-15.');
  if (nho && rows.some((r) => !(num(r.peak) > 0)))
    problems.push('Confira as leituras Linear Peak.');
  if (
    (nr && f[fast ? 'fast' : 'linear'] !== '1') ||
    (nho &&
      !(
        f.peak === '1' &&
        ['1', '2'].includes(f.class) &&
        num(f.min) <= 100 &&
        num(f.max) >= 150
      ))
  )
    problems.push('Medidor incompatível com o método.');
  if (
    rows.some((r) =>
      [...(nr ? [num(r.nr)] : []), ...(nho ? [num(r.peak)] : [])].some(
        (x) => !(x >= num(f.min) && x <= num(f.max)),
      ),
    )
  )
    problems.push('Verifique a faixa de medição e possíveis sobrecargas.');
  const choice =
    mode === 'NR15'
      ? na
      : mode === 'NHO01'
        ? nb
        : mode === 'NR_FIRST'
          ? na || nb
          : mode === 'NHO_FIRST'
            ? nb || na
            : Math.max(na, nb);
  const source = !choice
    ? 'Pendente'
    : mode === 'MOST_RESTRICTIVE' && na === nb
      ? 'NR-15 e NHO 01'
      : mode === 'NHO01' ||
          (mode === 'NHO_FIRST' && nb) ||
          !na ||
          (mode === 'MOST_RESTRICTIVE' && nb > na)
        ? 'NHO 01'
        : 'NR-15';
  if (!choice)
    alerts.push(
      'Dados insuficientes para a política da empresa. PGR pendente.',
    );
  if ((mode === 'NR_FIRST' && !na && nb) || (mode === 'NHO_FIRST' && !nb && na))
    alerts.push(
      'Critério prioritário indisponível. Aplicado o alternativo por falta de dados válidos do prioritário.',
    );
  return {
    a,
    b,
    n,
    lt,
    np,
    na,
    nb,
    source,
    level: hold ? 6 : problems.length ? 0 : choice,
    hold,
    alerts,
    problems,
  };
}
