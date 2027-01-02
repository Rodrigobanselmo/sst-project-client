import type { FieldItem } from './FieldNavigation';
import type { Sample, assess } from 'core/utils/impact-assessment';
import { num } from 'core/utils/impact-assessment';

// Display only. Saving and applying remain governed by the assessment and API.
export function impactNavigation(
  sections: string[][],
  sample: Sample,
  r: ReturnType<typeof assess>,
  equipment: string[],
  reviewed: boolean,
  needsReason: boolean,
  links: number,
  applying: boolean,
  official: boolean,
  needsAdoptionChoice = false,
) {
  const f = sample.fields,
    nr = f.nr === '1',
    nho = f.nho === '1';
  const pending = new Map<number, string[]>(),
    alerts = new Map<number, string[]>();
  function add(map: Map<number, string[]>, id: number, text: string) {
    if (map.get(id)?.includes(text)) return;
    map.set(id, [...(map.get(id) ?? []), text]);
  }
  const circuitMissing =
    nr &&
    (!['LINEAR', 'FAST_C'].includes(f.circuit) ||
      (f.circuit === 'FAST_C' && f.noImpact !== '1'));
  for (const msg of r.problems) {
    if (msg === 'Confira a data.' && !f.day?.trim()) continue;
    if (msg.startsWith('Confira o circuito')) {
      if (circuitMissing) add(pending, 15, 'Confira o circuito da NR-15.');
      if (!r.na || sample.rows.some((row) => !(num(row.nr) > 0)))
        add(pending, 16, 'Confira as leituras da NR-15.');
      continue;
    }
    if (msg.startsWith('Confira integridade')) {
      if (!(num(f.before) > 0)) add(pending, 13, 'Verificação inicial');
      if (num(f.before) > 0 || !(num(f.after) > 0) || f.integrity !== '1')
        add(pending, 17, msg);
      continue;
    }
    if (msg.startsWith('Verifique a representatividade')) {
      if (f.position && f.position !== 'Próximo ao ouvido')
        add(pending, 14, 'Posição do microfone');
      if (f.representative !== '1')
        add(pending, 21, 'Representatividade da amostra');
      continue;
    }
    const page =
      /^(Identificação|Data da coleta|Atividade|Confira a data)/.test(msg)
        ? 11
        : msg.startsWith('Responsável')
          ? 12
          : /^(Medidor|Calibrador)/.test(msg)
            ? 13
            : /^(Posição|Confira a duração)/.test(msg)
              ? 14
              : msg.startsWith('Escolha')
                ? 15
                : /^(Frequência|Ruído entre)/.test(msg)
                  ? 21
                  : /^(Proteção|Fundamente)/.test(msg)
                    ? 22
                    : 16;
    add(pending, page, msg);
  }
  for (const issue of equipment) add(pending, 13, issue);
  for (const msg of r.alerts) {
    const page = msg.startsWith('NR-15')
      ? 32
      : msg.startsWith('NHO 01')
        ? 33
        : /^(Mais de|Complete a contagem)/.test(msg)
          ? 16
          : msg.startsWith('Avaliar também')
            ? 21
            : /^(Interromper|Patamar)/.test(msg)
              ? 22
              : 35;
    add(alerts, page, msg);
  }
  const incomplete = pending.size > 0;
  if (needsAdoptionChoice)
    add(pending, 42, 'Confira a adoção anterior em 4.2.4.');
  if (!reviewed) add(pending, 42, 'Revisão profissional');
  if (needsReason) add(pending, 44, 'Justificativa da correção');
  if (applying && !r.level)
    add(pending, 43, 'Confira o critério preventivo antes de aplicar.');
  const started: Record<number, unknown> = {
    11: f.name || f.day || f.task || f.place,
    12: f.worker || f.assistant,
    13: f.instrument || f.calibrator || f.before,
    14: f.duration || f.interval || f.position || f.shift,
    15: nr || nho,
    16: sample.rows.some((x) => x.nr || x.peak),
    17: f.after || f.integrity === '1',
    21: f.frequency || f.concurrent || f.representative === '1',
    22: f.protection,
  };
  return sections.map((group, i) =>
    group.flatMap((title, j): FieldItem[] => {
      const page = (i + 1) * 10 + j + 1;
      if (
        (page === 32 && !nr) ||
        (page === 33 && !nho) ||
        (page === 34 && !(nr && nho))
      )
        return [];
      const problems = pending.get(page) ?? [];
      let state: FieldItem['state'] = problems.length ? 'pending' : 'complete';
      let statusLabel = problems.length
        ? started[page]
          ? 'Em andamento'
          : 'Pendente'
        : 'Preenchido';
      if (page === 16 && !nr && !nho && !problems.length) {
        state = 'info';
        statusLabel = 'Aguardando critério';
      }
      if (i === 2) {
        const available =
          page === 35
            ? r.level
            : page === 32
              ? r.na
              : page === 33
                ? r.nb
                : page === 34
                  ? r.na && r.nb
                  : r.na || r.nb;
        state = available && !incomplete ? 'complete' : 'info';
        statusLabel = available
          ? incomplete
            ? 'Prévia'
            : 'Disponível'
          : 'Aguardando dados';
      }
      if (page === 41) {
        state = 'info';
        statusLabel = incomplete ? 'Conferir pendências' : 'Conferência';
      }
      if (page === 42 && reviewed && !needsAdoptionChoice)
        statusLabel = 'Revisão técnica confirmada';
      if (page === 43 && !problems.length) {
        state = 'optional';
        statusLabel =
          links === 1
            ? '1 vínculo'
            : links
              ? links + ' vínculos'
              : 'Sem vínculo';
      }
      if (page === 44 && !problems.length) {
        state = official ? 'complete' : 'info';
        statusLabel = official ? 'Oficializada' : 'Conferência';
      }
      if (page === 45) {
        state = 'info';
        statusLabel = 'Consulta';
      }
      return [
        {
          id: String(page),
          number: i + 1 + '.' + (j + 1),
          title,
          state,
          statusLabel,
          preliminary:
            (i === 2 && state === 'info') || (page === 44 && !official),
          help: '',
          pending: problems,
          alerts: alerts.get(page) ?? [],
        },
      ];
    }),
  );
}

export function impactShortcutField(id: string, message: string) {
  const fields: Record<string, string> = {
    Identificação: 'name',
    'Data da coleta': 'day',
    'Confira a data.': 'day',
    Atividade: 'task',
    'Responsável pela coleta': 'operator',
    Medidor: 'instrument',
    Calibrador: 'calibrator',
    'Verificação inicial': 'before',
    'Posição do microfone': 'position',
    Frequência: 'frequency',
    'Ruído entre impactos': 'concurrent',
    Proteção: 'protection',
    'Representatividade da amostra': 'representative',
    'Revisão profissional': 'review',
    'Confira a adoção anterior em 4.2.4.': 'adopt',
    'Justificativa da correção': 'reason',
  };
  if (id === '13' && !fields[message])
    return /calibrador/i.test(message) ? 'calibrator' : 'instrument';
  if (id === '16') return 'situation';
  if (fields[message]) return fields[message];
  if (message.startsWith('Fundamente')) return 'proof';
  if (message.startsWith('Avaliar também')) return 'concurrent';
  if (message.startsWith('Confira o circuito')) return 'circuit';
  return (
    { 14: 'duration', 15: 'nr', 17: 'after', 22: 'protection' } as Record<
      string,
      string
    >
  )[id];
}

export function impactReview(
  groups: FieldItem[][],
  result: ReturnType<typeof assess>,
) {
  const items = groups.flat();
  const pending = items.flatMap((item) =>
    item.pending.map((message) => ({ item, message })),
  );
  const alerts = items.flatMap((item) =>
    item.alerts.map((message) => {
      const safety = /^(Interromper|Patamar)/.test(message);
      const exceeded =
        item.id === '32'
          ? result.a > result.lt
          : item.id === '33' && result.b > result.np;
      return {
        item,
        message,
        kind: safety
          ? 'Alerta de segurança'
          : exceeded
            ? 'Ultrapassagem de limite'
            : 'Alerta técnico',
        critical: safety && result.hold,
      };
    }),
  );
  return {
    pending,
    alerts,
    filling: pending.filter(
      ({ item }) => !['42', '43', '44'].includes(item.id),
    ),
    professional: pending.filter(({ item }) => ['42', '44'].includes(item.id)),
    application: pending.filter(({ item }) => item.id === '43'),
  };
}
