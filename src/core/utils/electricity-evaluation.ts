// Pure evaluator mirrored from API electricity-conditions.ts; parity checked by tests.
export type ElectricityConditions = {
  version: 1;
  voltageV?: number;
  current?: 'AC' | 'DC';
  system?: 'SEC' | 'SEP' | 'UNKNOWN';
  energy?: 'ENERGIZED' | 'DEENERGIZED_RISK' | 'DEENERGIZED_RELEASED' | 'UNKNOWN';
  exposureNature?: 'ROUTINE' | 'EVENTUAL' | 'UNKNOWN';
  basis?: string;
  proximity?: { distanceM?: number; unsegregated?: 'YES' | 'NO' | 'UNKNOWN'; entryConfirmed?: 'YES' | 'NO' | 'UNKNOWN' };
  lowVoltage?: { protectionCompliance?: 'COMPLIANT' | 'NONCOMPLIANT' | 'UNKNOWN'; elementaryOperation?: 'YES' | 'NO' | 'UNKNOWN'; equipmentCompliant?: 'YES' | 'NO' | 'UNKNOWN' };
  sep?: { group?: 'I' | 'II' | 'III' | 'IV'; area?: string; areaPosition?: 'INSIDE' | 'OUTSIDE' | 'UNKNOWN'; operationMatches?: 'YES' | 'NO' | 'UNKNOWN' };
};
export const SEP_AREAS = {
  I: [
    'Estruturas e equipamentos de linhas aéreas',
    'Pátios e salas de operação de subestações',
    'Cabines de distribuição',
    'Redes de tração elétrica',
    'Valas, dutos, canaletas, caixas, poços, câmaras, galerias e terminais',
    'Áreas submersas em rios, lagos e mares',
  ],
  II: ['Pontos de medição e cabinas de distribuição', 'Salas de controle, casas de máquinas e barragens de usinas e geradoras', 'Pátios e salas de operação de subestações'],
  III: [
    'Oficinas e laboratórios de testes e manutenção com equipamentos energizados ou passíveis de energização acidental',
    'Salas de controle e casas de máquinas de usinas e geradoras',
    'Pátios e salas de operação de subestações',
    'Salas de ensaios elétricos de alta tensão',
    'Salas de controle dos centros de operações',
  ],
  IV: ['Área de treinamento correspondente a uma das áreas dos grupos I, II ou III'],
} as const;
const object = (v: any) => v && typeof v === 'object' && !Array.isArray(v);
export function validElectricityConditions(v: any): v is ElectricityConditions {
  if (!object(v) || v.version !== 1) return false;
  const schema: any = {
    version: [1],
    current: ['AC', 'DC'],
    system: ['SEC', 'SEP', 'UNKNOWN'],
    energy: ['ENERGIZED', 'DEENERGIZED_RISK', 'DEENERGIZED_RELEASED', 'UNKNOWN'],
    exposureNature: ['ROUTINE', 'EVENTUAL', 'UNKNOWN'],
  };
  if (Object.keys(v).some((key) => ![...Object.keys(schema), 'voltageV', 'basis', 'proximity', 'lowVoltage', 'sep'].includes(key))) return false;
  for (const key of Object.keys(schema)) if (v[key] !== undefined && !schema[key].includes(v[key])) return false;
  if (v.voltageV !== undefined && (typeof v.voltageV !== 'number' || !Number.isFinite(v.voltageV) || v.voltageV <= 0 || v.voltageV > 1000000)) return false;
  if (v.basis !== undefined && (typeof v.basis !== 'string' || v.basis.length > 4000)) return false;
  const nested: any = {
    proximity: { unsegregated: ['YES', 'NO', 'UNKNOWN'], entryConfirmed: ['YES', 'NO', 'UNKNOWN'] },
    lowVoltage: { protectionCompliance: ['COMPLIANT', 'NONCOMPLIANT', 'UNKNOWN'], elementaryOperation: ['YES', 'NO', 'UNKNOWN'], equipmentCompliant: ['YES', 'NO', 'UNKNOWN'] },
    sep: { group: ['I', 'II', 'III', 'IV'], areaPosition: ['INSIDE', 'OUTSIDE', 'UNKNOWN'], operationMatches: ['YES', 'NO', 'UNKNOWN'] },
  };
  for (const [key, fields] of Object.entries(nested) as any) {
    if (v[key] === undefined) continue;
    if (!object(v[key])) return false;
    const extra = key === 'proximity' ? 'distanceM' : key === 'sep' ? 'area' : '';
    if (Object.keys(v[key]).some((k) => !Object.keys(fields).includes(k) && k !== extra)) return false;
    for (const k of Object.keys(fields)) if (v[key][k] !== undefined && !fields[k].includes(v[key][k])) return false;
  }
  if (v.proximity?.distanceM !== undefined && (typeof v.proximity.distanceM !== 'number' || !Number.isFinite(v.proximity.distanceM) || v.proximity.distanceM < 0 || v.proximity.distanceM > 10000))
    return false;
  if (v.sep?.area !== undefined && (typeof v.sep.area !== 'string' || !v.sep.group || !(SEP_AREAS[v.sep.group] as readonly string[]).includes(v.sep.area))) return false;
  return true;
}
export type ElectricalHypothesis = 'HIGH_VOLTAGE' | 'PROXIMITY' | 'LOW_VOLTAGE' | 'SEP';
export function selectedElectricalHypotheses(activities: any[]): ElectricalHypothesis[] {
  const selected = new Set<ElectricalHypothesis>();
  for (const a of activities) {
    if (a.activityType !== 'PERICULOSIDADE') continue;
    const code = a.normativeCode || '';
    const text = `${a.description || ''} ${a.subActivity || ''}`
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    if (code === 'NR16_IV_1a' || (!code && /alta[ -]tensao/.test(text) && /energizad/.test(text))) selected.add('HIGH_VOLTAGE');
    if (code === 'NR16_IV_1b' || (!code && /trabalho em proximidade/.test(text))) selected.add('PROXIMITY');
    if (code === 'NR16_IV_1c' || (!code && /baixa tensao/.test(text) && /10.2.8/.test(text))) selected.add('LOW_VOLTAGE');
    if (/^NR16_IV_(1d|4\.[12]_[a-q]|Q(I|II|III|IV))$/.test(code) || (!code && /SEP|sistema eletrico de potencia/i.test(text))) selected.add('SEP');
  }
  return [...selected];
}
// NR-10 in force until 31/05/2027, Annex II, physical PDF page 14. Upper bounds exclusive.
export function controlledZoneRadius(voltageV: number): number | null {
  const bands = [
    [1, 0.7],
    [3, 1.22],
    [6, 1.25],
    [10, 1.35],
    [15, 1.38],
    [20, 1.4],
    [30, 1.56],
    [36, 1.58],
    [45, 1.63],
    [60, 1.83],
    [70, 1.9],
    [110, 2],
    [132, 3.1],
    [150, 3.2],
    [220, 3.6],
    [275, 3.8],
    [380, 4.5],
    [480, 5.2],
    [700, 7.2],
  ];
  return bands.find(([upper]) => voltageV / 1000 < upper)?.[1] ?? null;
}
export function evaluateElectricalConditions(activities: any[], conditions: unknown, exposure: unknown) {
  const selected = selectedElectricalHypotheses(activities);
  const valid = validElectricityConditions(conditions);
  const c: ElectricityConditions = valid ? conditions : { version: 1 };
  return selected.map((hypothesis) => {
    const pending: string[] = [],
      reasons: string[] = [];
    if (!valid) pending.push('Preencher condições elétricas válidas para a hipótese selecionada.');
    if (!c.voltageV || !c.current) pending.push('Informar tensão nominal em volts e tipo de corrente.');
    if (!c.energy || c.energy === 'UNKNOWN') pending.push('Informar o estado de energização durante a atividade.');
    // The assessment selection is authoritative; legacy exposureNature must not override it.
    if (exposure === 'O') return { hypothesis, status: 'NOT_CHARACTERIZED', pending: [], reasons: ['Exposição ocasional, definida como eventual/fortuita ou fora da rotina: exclusão do item 3 do Anexo 4 da NR-16.'] };
    if (!['HP', 'HI'].includes(String(exposure))) pending.push('Selecionar o tipo de exposição: habitual/permanente, habitual/intermitente ou ocasional (eventual/fora da rotina).');
    const ebt = c.voltageV && c.current && c.voltageV <= (c.current === 'AC' ? 50 : 120);
    if (ebt) reasons.push('Extra-baixa tensão: exclusão do item 2b do Anexo 4.');
    const low = c.voltageV && c.current && c.voltageV <= (c.current === 'AC' ? 1000 : 1500) && !ebt;
    if (c.energy === 'DEENERGIZED_RELEASED' && c.system === 'SEC') reasons.push('SEC desenergizado, liberado conforme NR-10 e sem possibilidade de energização acidental: item 2a.');
    if (hypothesis === 'HIGH_VOLTAGE' && c.voltageV && c.current) {
      if (low || ebt || c.energy === 'DEENERGIZED_RISK' || c.energy === 'DEENERGIZED_RELEASED') reasons.push('A hipótese 1a exige instalação ou equipamento energizado em alta tensão.');
    }
    if (hypothesis === 'PROXIMITY') {
      const p = c.proximity;
      if (!p || !['YES', 'NO'].includes(p.unsegregated || '') || !['YES', 'NO'].includes(p.entryConfirmed || '') || p.distanceM === undefined)
        pending.push('Informar distância mínima, existência de parte energizada não segregada e possibilidade de ingresso com corpo ou extensões condutoras.');
      const rc = c.voltageV ? controlledZoneRadius(c.voltageV) : null;
      if (c.voltageV && rc === null) pending.push('Faixa de tensão fora da tabela de distâncias adotada; requer revisão técnica.');
      if (c.energy && !['UNKNOWN', 'ENERGIZED'].includes(c.energy)) pending.push('Identificar o elemento que permanece energizado para caracterizar a proximidade.');
      if (p?.unsegregated === 'NO' || p?.entryConfirmed === 'NO') reasons.push('As condições declaradas não caracterizam trabalho em proximidade da parte energizada não segregada.');
      if (p?.distanceM !== undefined && rc !== null) {
        if (Math.abs(p.distanceM - rc) < 0.000001) pending.push('Distância no limite da zona controlada: confirmar o alcance efetivo antes de concluir.');
        else if (p.entryConfirmed === 'YES' && p.distanceM > rc) pending.push('A distância informada está fora da zona controlada, mas foi declarado ingresso; esclarecer a divergência.');
        else if (p.distanceM > rc) reasons.push('A distância mínima declarada permanece fora da zona controlada.');
        else if (p.entryConfirmed === 'NO') pending.push('A distância alcança a zona controlada, mas foi declarado que não há ingresso.');
      }
    }
    if (hypothesis === 'LOW_VOLTAGE') {
      const l = c.lowVoltage;
      if (!c.system || c.system === 'UNKNOWN') pending.push('Confirmar se a instalação pertence ao SEC.');
      else if (c.system !== 'SEC') reasons.push('A hipótese 1c é específica para baixa tensão no SEC.');
      if (c.voltageV && c.current && !low) reasons.push('A tensão declarada não corresponde à faixa de baixa tensão da hipótese 1c.');
      if (c.energy && !['UNKNOWN', 'ENERGIZED'].includes(c.energy)) reasons.push('A hipótese 1c exige instalação energizada.');
      if (!l || l.protectionCompliance === 'UNKNOWN' || !l.protectionCompliance || !['YES', 'NO'].includes(l.elementaryOperation || ''))
        pending.push('Avaliar as medidas do item 10.2.8 da NR-10 e identificar se a operação é elementar.');
      if (l?.protectionCompliance === 'COMPLIANT') reasons.push('Não foi declarado descumprimento do item 10.2.8 e subitens exigido pela hipótese 1c.');
      if (l?.elementaryOperation === 'YES') {
        if (!l.equipmentCompliant || l.equipmentCompliant === 'UNKNOWN') pending.push('Confirmar conformidade dos materiais e equipamentos na operação elementar.');
        if (l.equipmentCompliant === 'YES') reasons.push('Operação elementar em baixa tensão com materiais/equipamentos conformes: item 2c.');
      }
    }
    if (hypothesis === 'SEP') {
      const s = c.sep;
      if (!c.system || c.system === 'UNKNOWN') pending.push('Confirmar o enquadramento da instalação no SEP, até a medição inclusive.');
      else if (c.system !== 'SEP') reasons.push('A hipótese 1d/Quadro I exige instalação integrante do SEP.');
      if (!s?.group || !s.area || !['YES', 'NO'].includes(s.operationMatches || '')) pending.push('Selecionar grupo e área do Quadro I e confirmar a correspondência da operação real.');
      if (!s?.areaPosition || s.areaPosition === 'UNKNOWN') pending.push('Confirmar se o trabalhador atua ou permanece na área de risco do Quadro I selecionada.');
      if (s?.areaPosition === 'OUTSIDE') reasons.push('O trabalhador não atua nem permanece na área de risco do Quadro I selecionada.');
      if (s?.operationMatches === 'NO') reasons.push('A operação real não corresponde ao grupo/atividade do Quadro I selecionado.');
      if (c.energy === 'DEENERGIZED_RELEASED') reasons.push('O cenário declarado não apresenta energização nem possibilidade de energização acidental/falha exigida pelo Quadro I.');
      const groups = new Set(activities.map((a) => a.normativeCode?.match(/^NR16_IV_Q(I|II|III|IV)$/)?.[1]).filter(Boolean));
      if (s?.group && groups.size && (!groups.has(s.group) || groups.size > 1)) pending.push('Compatibilizar o grupo do Quadro I com as atividades selecionadas.');
      if (s?.group && activities.some((a) => /^NR16_IV_4\.1_/.test(a.normativeCode || '')) && s.group !== 'I') pending.push('A atividade do item 4.1 deve ser confrontada com o grupo I do Quadro I.');
      if (s?.group && activities.some((a) => /^NR16_IV_4\.2_/.test(a.normativeCode || '')) && s.group !== 'II')
        pending.push('A atividade do item 4.2 deve ser confrontada com o grupo II do Quadro I.');
    }
    return { hypothesis, status: pending.length ? 'PENDING' : reasons.length ? 'NOT_CHARACTERIZED' : 'CHARACTERIZED', pending, reasons };
  });
}

/** Composes declared facts only; observations never substitute technical answers. */
export function electricalTechnicalBasis(activities: any[], conditions: unknown, exposure: unknown): string {
  const c = validElectricityConditions(conditions) ? conditions : undefined;
  const selected = selectedElectricalHypotheses(activities);
  const lines: string[] = [];
  const add = (label: string, value: unknown) => lines.push(`${label}: ${value ?? 'não informado'}.`);
  const answer = (v?: string) => ({ YES: 'sim', NO: 'não', UNKNOWN: 'não verificado' })[v || ''];
  add('Tensão nominal', c?.voltageV ? `${c.voltageV.toLocaleString('pt-BR')} V` : undefined);
  add('Corrente', c?.current === 'AC' ? 'alternada (CA)' : c?.current === 'DC' ? 'contínua (CC)' : undefined);
  add(
    'Estado durante a atividade',
    {
      ENERGIZED: 'energizado',
      DEENERGIZED_RISK: 'desenergizado com possibilidade de energização acidental/falha',
      DEENERGIZED_RELEASED: 'desenergizado, liberado conforme NR-10 e sem possibilidade de energização acidental',
      UNKNOWN: 'não verificado',
    }[c?.energy || ''],
  );
  if (selected.includes('LOW_VOLTAGE') || selected.includes('SEP'))
    add('Sistema', { SEC: 'elétrico de consumo (SEC)', SEP: 'elétrico de potência (SEP), até a medição inclusive', UNKNOWN: 'não verificado' }[c?.system || '']);
  add(
    'Exposição',
    { HP: 'habitual/permanente, integrante da rotina', HI: 'habitual/intermitente, integrante da rotina com interrupções', O: 'ocasional, eventual/fortuita ou fora da rotina' }[String(exposure)],
  );
  if (selected.includes('PROXIMITY')) {
    add('Parte condutora energizada não segregada e acessível', answer(c?.proximity?.unsegregated));
    add('Distância mínima alcançável com corpo ou extensões condutoras', c?.proximity?.distanceM !== undefined ? `${c.proximity.distanceM.toLocaleString('pt-BR')} m` : undefined);
    const radius = c?.voltageV ? controlledZoneRadius(c.voltageV) : null;
    if (radius !== null) add('Limite entre zona controlada e livre (NR-10, Anexo II)', `${radius.toLocaleString('pt-BR')} m`);
    add('Possibilidade de ingresso na zona controlada', answer(c?.proximity?.entryConfirmed));
  }
  if (selected.includes('LOW_VOLTAGE')) {
    add(
      'Medidas do item 10.2.8 e subitens da NR-10',
      { COMPLIANT: 'cumprimento verificado', NONCOMPLIANT: 'descumprimento verificado', UNKNOWN: 'não verificadas' }[c?.lowVoltage?.protectionCompliance || ''],
    );
    add('Operação elementar', answer(c?.lowVoltage?.elementaryOperation));
    if (c?.lowVoltage?.elementaryOperation === 'YES') add('Conformidade dos materiais e equipamentos', answer(c.lowVoltage.equipmentCompliant));
  }
  if (selected.includes('SEP')) {
    add('Grupo do Quadro I', c?.sep?.group);
    add('Área de risco', c?.sep?.area);
    add('Posição do trabalhador na área do Quadro I', { INSIDE: 'atua ou permanece na área', OUTSIDE: 'fora da área', UNKNOWN: 'não verificada' }[c?.sep?.areaPosition || '']);
    add('Correspondência da operação real ao grupo e à atividade normativa', answer(c?.sep?.operationMatches));
  }
  return lines.join('\n');
}
