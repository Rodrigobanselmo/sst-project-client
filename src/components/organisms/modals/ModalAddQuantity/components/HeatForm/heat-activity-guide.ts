type Channel = 'movement' | 'posture' | 'load' | 'limbs' | 'effort' | 'cycle';
export type Responses = Record<string, string>;
export type Step = {
  key: string;
  title: string;
  channel: Channel;
  items?: string[];
  unit?: string;
  max?: number;
  step?: number;
};
const fixed: Record<string, string[]> = {
  Mãos: ['46', '47', '48', '60', '61', '62'],
  'Um braço': ['49', '50', '51', '63', '64', '65'],
  'Dois braços': ['52', '53', '54', '66', '67', '68'],
  'Braços e pernas': ['55', '56', '57'],
  'Corpo inteiro': ['69', '70', '71'],
};
const work: Record<string, string> = {
  'Uso moderado dos braços': '104',
  'Levantar ou empurrar com esforço moderado': '105',
  'Empurrar carrinho de mão com carga no plano': '106',
  'Carregar pesos ou mover os braços vigorosamente': '107',
  'Levantar, empurrar ou arrastar pesos com esforço pesado': '108',
};
// Percurso, inclinação em graus, velocidade em km/h e carga em kg.
const routes: Record<string, string> = {
  'Plano/0/2/0': '75',
  'Plano/0/3/0': '76',
  'Plano/0/4/0': '77',
  'Plano/0/5/0': '78',
  'Plano/0/4/10': '80',
  'Plano/0/4/30': '81',
  'Corrida/0/9/0': '83',
  'Corrida/0/12/0': '84',
  'Corrida/0/15/0': '85',
  'Subida/5/4/0': '88',
  'Subida/15/3/0': '89',
  'Subida/25/3/0': '90',
  'Subida/15/4/20': '92',
  'Subida/25/4/20': '93',
  'Descida/5/5/0': '95',
  'Descida/15/5/0': '96',
  'Descida/25/5/0': '97',
};
export function guide(r: Responses) {
  const steps: Step[] = [];
  const ask = (
    key: string,
    title: string,
    channel: Channel,
    items: string[],
  ) => {
    steps.push({ key, title, channel, items });
    return items.includes(r[key]) ? r[key] : '';
  };
  const slider = (
    key: string,
    title: string,
    channel: Channel,
    unit: string,
    max: number,
    step = 1,
  ) => {
    steps.push({ key, title, channel, unit, max, step });
    return r[key];
  };
  const mode = ask('mode', 'O que faz nesta etapa?', 'movement', [
    'Fica no posto',
    'Caminha',
    'Corre no plano',
    'Usa escadas',
    'Trabalha em movimento',
    'Alterna entre tarefas',
  ]);
  let id: string | undefined;
  let mixed = mode === 'Alterna entre tarefas';
  if (mode === 'Fica no posto') {
    const posture = ask('posture', 'Qual é a postura?', 'posture', [
      'Em pé',
      'Sentado',
      'Agachado',
      'Ajoelhado',
      'Alterna',
    ]);
    const effort = ask('effort', 'Qual é o esforço?', 'effort', [
      'Repouso',
      'Leve',
      'Moderado',
      'Pesado',
    ]);
    mixed = posture === 'Alterna';
    const seated = posture === 'Sentado';
    if (effort === 'Repouso') id = seated ? '45' : '59';
    else if (effort) {
      const limb = ask('limb', 'O que faz mais esforço?', 'limbs', [
        'Mãos',
        'Um braço',
        'Dois braços',
        seated ? 'Braços e pernas' : 'Corpo inteiro',
      ]);
      const load = ask('lift', 'Levanta cargas?', 'load', ['Não', 'Sim']);
      if (load === 'Sim') {
        slider('weight', 'Peso por carga', 'load', 'kg', 100);
        ask('frequency', 'Com que frequência?', 'load', [
          'Uma vez',
          'Às vezes',
          'Repetidamente',
        ]);
      } else if (load === 'Não' && limb) {
        const offset = !seated && limb !== 'Corpo inteiro' ? 3 : 0;
        id =
          fixed[limb][offset + ['Leve', 'Moderado', 'Pesado'].indexOf(effort)];
      }
    }
  } else if (mode === 'Trabalha em movimento') {
    const action = ask(
      'action',
      'Em pé e em movimento, qual é a ação?',
      'effort',
      Object.keys(work),
    );
    id = work[action];
  } else if (mode && !mixed) {
    const stairs = mode === 'Usa escadas';
    const run = mode === 'Corre no plano';
    const path = run
      ? 'Corrida'
      : ask(
          'path',
          'Qual é o percurso?',
          'movement',
          stairs
            ? ['Subida', 'Descida', 'Misto']
            : ['Plano', 'Subida', 'Descida', 'Misto'],
        );
    mixed = path === 'Misto';
    const slope =
      !stairs && ['Subida', 'Descida'].includes(path)
        ? ask('angle', 'Qual é a inclinação da rampa?', 'movement', [
            '5°',
            '15°',
            '25°',
            'Outra',
          ]).replace('°', '')
        : '0';
    const speed = stairs
      ? ''
      : slider(
          'speed',
          'Velocidade média',
          'movement',
          'km/h',
          run ? 16 : 10,
          0.5,
        );
    const load = ask('carry', 'Transporta carga durante o percurso?', 'load', [
      'Não',
      'Sim',
      'Só em parte',
    ]);
    mixed ||= load === 'Só em parte';
    const kg =
      load === 'Sim'
        ? slider('weight', 'Peso transportado', 'load', 'kg', 100)
        : '0';
    if (stairs) {
      const standard = ask(
        'stairs',
        'São 80 degraus por minuto, com 17 cm de altura cada?',
        'movement',
        ['Sim', 'Não'],
      );
      if (standard === 'Sim' && (kg === '0' || kg === '20'))
        id =
          path === 'Subida'
            ? kg === '0'
              ? '99'
              : '100'
            : kg === '0'
              ? '102'
              : '103';
    } else id = routes[[path, slope, speed, kg].join('/')];
  }
  if (mixed)
    return {
      steps,
      message:
        'Avalie cada etapa separadamente e indique a permanência de cada uma no planejamento. Para consultar uma delas, escolha apenas essa tarefa.',
    };
  if (steps.some((s) => !r[s.key]))
    return {
      steps,
      message: 'Marque as opções para ver a sugestão automática.',
    };
  if (steps.some((s) => r[s.key] === 'Não sei'))
    return {
      steps,
      message:
        'Faltam detalhes para identificar uma única opção. Confira as respostas ou escolha manualmente.',
    };
  return {
    steps,
    id,
    message: id
      ? 'Correspondência na lista para esta etapa'
      : 'Nenhuma opção exata para essa combinação. Compare as opções da lista.',
  };
}
// Perfis de comparação. A aplicação automática continua restrita ao resultado de guide.
const profiles: Record<string, Responses> = {};
for (const [key, id] of Object.entries(routes)) {
  const [path, angle, speed, weight] = key.split('/');
  profiles[id] = {
    mode: path === 'Corrida' ? 'Corre no plano' : 'Caminha',
    path,
    angle: angle + '°',
    speed,
    weight,
    carry: weight === '0' ? 'Não' : 'Sim',
  };
}
for (const [action, id] of Object.entries(work))
  profiles[id] = { mode: 'Trabalha em movimento', action };
for (const [limb, ids] of Object.entries(fixed)) {
  ids.forEach((id, i) => {
    profiles[id] = {
      mode: 'Fica no posto',
      posture: i < 3 && limb !== 'Corpo inteiro' ? 'Sentado' : 'Em pé',
      effort: ['Leve', 'Moderado', 'Pesado'][i % 3],
      limb,
      lift: 'Não',
    };
  });
}
for (const id of ['45', '59'])
  profiles[id] = {
    mode: 'Fica no posto',
    posture: id === '45' ? 'Sentado' : 'Em pé',
    effort: 'Repouso',
  };
for (const id of ['99', '100', '102', '103']) {
  const loaded = id === '100' || id === '103';
  profiles[id] = {
    mode: 'Usa escadas',
    path: id === '99' || id === '100' ? 'Subida' : 'Descida',
    stairs: 'Sim',
    carry: loaded ? 'Sim' : 'Não',
    weight: loaded ? '20' : '0',
  };
}
export function filterActivities(r: Responses) {
  const known = (v: string) =>
    v && !['Não sei', 'Alterna', 'Misto', 'Só em parte'].includes(v);
  if (!known(r.mode) || r.mode === 'Alterna entre tarefas') return null;
  let ids = Object.keys(profiles).filter((id) => profiles[id].mode === r.mode);
  const differences: string[] = [];
  const criteria = { ...r };
  if (['Agachado', 'Ajoelhado'].includes(r.posture)) criteria.posture = 'Em pé';
  // Priorizar a tarefa e o percurso. Se uma condição não existir, manter apenas
  // as referências mais próximas dentro do grupo, sem interpolar a taxa.
  for (const key of [
    'posture',
    'effort',
    'limb',
    'action',
    'path',
    'angle',
    'stairs',
    'lift',
    'carry',
    'weight',
    'speed',
  ]) {
    const value = criteria[key];
    if (!known(value)) continue;
    const exact = ids.filter((id) => profiles[id][key] === value);
    if (exact.length) {
      ids = exact;
      continue;
    }
    if (key === 'speed' || key === 'weight') {
      if (key === 'weight' && !ids.some((id) => profiles[id].carry === 'Sim'))
        continue;
      const distance = (id: string) =>
        Math.abs(Number(profiles[id][key]) - Number(value));
      const min = Math.min(...ids.map(distance));
      ids = ids.filter((id) => distance(id) === min);
      const unit = key === 'speed' ? ' km/h' : ' kg';
      const refs = [...new Set(ids.map((id) => profiles[id][key] + unit))].join(
        ' ou ',
      );
      differences.push(
        (key === 'speed' ? 'Velocidade' : 'Carga') +
          ' de ' +
          value.replace('.', ',') +
          unit +
          ' · tabela com ' +
          refs,
      );
    } else if (key === 'carry')
      differences.push(
        'Carga de ' +
          (Number(r.weight) ? r.weight + ' kg' : 'peso não definido') +
          ' · tabela sem carga',
      );
    else if (key === 'lift')
      differences.push(
        'A tabela não especifica o levantamento de carga nessa postura.',
      );
    else if (key === 'stairs')
      differences.push('A tabela considera 80 degraus/min e degraus de 17 cm.');
    else if (key === 'angle')
      differences.push('A inclinação indicada não consta neste grupo.');
  }
  return { ids, differences };
}

// Cada pergunta depende apenas das anteriores. Alterar o percurso pode
// invalidar a velocidade, mas a velocidade nunca trava a troca de percurso.
export function guidedOptions(r: Responses) {
  const allowed: Record<string, string[]> = {};
  const compatible: Responses = {};
  let rows = Object.values(profiles);
  for (const step of guide(r).steps) {
    const key = step.key;
    const normalize = (v: string) =>
      key === 'posture' && ['Ajoelhado', 'Agachado'].includes(v) ? 'Em pé' : v;
    const choices = new Set(rows.map((row) => row[key]).filter(Boolean));
    allowed[key] = step.items
      ? step.items.filter((v) => choices.has(normalize(v)))
      : Array.from(choices)
          .filter((v) => Number(v) > 0)
          .sort((a, b) => Number(a) - Number(b));
    const answer = r[key];
    if (answer === 'Não sei') compatible[key] = answer;
    else if (answer && allowed[key].includes(answer)) {
      compatible[key] = answer;
      rows = rows.filter((row) => row[key] === normalize(answer));
    }
  }
  const visible = guide(compatible).steps;
  const values = Object.fromEntries(
    visible
      .filter((s) => compatible[s.key])
      .map((s) => [s.key, compatible[s.key]]),
  );
  return {
    allowed,
    values,
    hasExceptions: Object.keys(r).some((k) => r[k] && r[k] !== values[k]),
  };
}

// Verifica a linha completa antes de oferecer uma confirmação. Uma referência
// aproximada ou uma resposta desconhecida nunca vira confirmação implícita.
export function uniqueReference(r: Responses, filter = filterActivities(r)) {
  if (!filter || filter.ids.length !== 1 || filter.differences.length) return;
  const id = filter.ids[0];
  const profile = profiles[id];
  const completed = { ...r };
  const pending: string[] = [];
  const labels: Record<string, string> = {
    speed: 'Velocidade média',
    weight: 'Peso transportado',
    angle: 'Inclinação',
    path: 'Percurso',
    carry: 'Transporte de carga',
    lift: 'Levantamento de carga',
    posture: 'Postura',
    limb: 'Esforço predominante',
    effort: 'Intensidade',
    stairs: '80 degraus por minuto, com 17 cm de altura cada',
    action: 'Ação',
    mode: 'Atividade',
  };
  for (const step of guide({ ...profile, ...r }).steps) {
    const k = step.key;
    if (r[k]) continue;
    if (!profile[k]) return;
    completed[k] = profile[k];
    const value =
      k === 'posture' && profile[k] === 'Em pé'
        ? 'Em pé, agachado ou ajoelhado'
        : profile[k];
    pending.push(
      labels[k] + ' · ' + value + (step.unit ? ' ' + step.unit : ''),
    );
  }
  if (guide(completed).id !== id) return;
  return { id, pending };
}
