export const FLAMMABLES_PUBLIC_SOURCE = '/biblioteca/nr16-texto-oficial-2025.pdf';
/** NR-16 Annex II: facts are required independently of catalog selection. */
export const FLAMMABLES_SOURCE =
  'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-16-atualizada-2025-ii.pdf';
export const FLAMMABLE_AREAS: Record<string, { label: string; rule: string; distance?: number; minimum?: boolean; page: number; materials: string[] }> = Object.fromEntries(
  [
    ['a', 'Poço em produção de gás', 'Círculo mínimo de 30 m centrado na boca do poço.', 30, true, 7, 'GAS'],
    ['b', 'Processamento de refinaria', 'Faixa mínima de 30 m contornando a área de operação.', 30, true, 7, 'LIQUID,LPG,GAS'],
    ['c', 'Outros locais da refinaria', 'Faixa mínima de 15 m; confirmar volatilização ou possibilidade por falha dos sistemas.', 15, true, 7, 'LIQUID,LPG,GAS'],
    ['d', 'Tanque de líquido inflamável', 'Toda a bacia de segurança.', null, false, 7, 'LIQUID'],
    ['e', 'Tanque elevado de gás', 'Raio de 3 m centrado em cada ponto de vazamento eventual.', 3, false, 7, 'LPG,GAS'],
    ['f', 'Carga/descarga de líquido em embarcação', '15 m da beira do cais durante a operação, na extensão da embarcação.', 15, false, 7, 'LIQUID'],
    ['g', 'Abastecimento de aeronave', 'Toda a área de operação, sem raio fixo neste dispositivo.', null, false, 7, 'LIQUID'],
    ['h', 'Enchimento de vagão/caminhão-tanque com líquido', 'Raio de 15 m centrado nas bocas de enchimento.', 15, false, 7, 'LIQUID'],
    ['i', 'Enchimento de vagão/caminhão-tanque com gás liquefeito', 'Círculo de 7,5 m centrado nos pontos de vazamento eventual.', 7.5, false, 7, 'LPG'],
    ['j', 'Enchimento de vasilhames com gás liquefeito', 'Raio de 15 m centrado nos bicos de enchimento.', 15, false, 7, 'LPG'],
    ['l', 'Enchimento de vasilhames com líquido em local aberto', 'Raio de 7,5 m centrado nos bicos de enchimento.', 7.5, false, 8, 'LIQUID'],
    ['m', 'Enchimento de vasilhames com líquido em recinto fechado', 'Toda a área interna do recinto.', null, false, 8, 'LIQUID'],
    ['n', 'Manutenção de viaturas-tanques, bombas e vasilhames', 'Local de operação e faixa de 7,5 m em torno dos pontos externos.', 7.5, false, 8, 'LIQUID,EMPTY_UNPURGED'],
    ['o', 'Desgaseificação, decantação e reparos', 'Local de operação e faixa de 7,5 m em torno dos pontos externos.', 7.5, false, 8, 'LIQUID,LPG,EMPTY_UNPURGED'],
    ['p', 'Testes de aparelhos de consumo de gás', 'Local da operação e faixa de 7,5 m em torno dos pontos extremos.', 7.5, false, 8, 'LPG,GAS'],
    [
      'q',
      'Abastecimento de inflamáveis',
      'Toda a área de operação: círculos mínimos de 7,5 m no ponto de abastecimento e na bomba, e faixas de 7,5 m dos dois lados da máquina.',
      null,
      false,
      8,
      'LIQUID',
    ],
    ['r', 'Armazenagem de vasilhames em local aberto', 'Área de armazenagem e faixa de 3 m em torno dos pontos externos.', 3, false, 8, 'LIQUID,EMPTY_UNPURGED'],
    ['s', 'Armazenagem de vasilhames em recinto fechado', 'Toda a área interna do recinto.', null, false, 8, 'LIQUID,EMPTY_UNPURGED'],
    ['t', 'Carga/descarga de vasilhames em embarcação', '3 m da beira do cais durante a operação, na extensão da embarcação.', 3, false, 8, 'LIQUID,EMPTY_UNPURGED'],
  ].map(([k, label, rule, distance, minimum, page, materials]) => [k, { label, rule, ...(distance === null ? {} : { distance }), minimum, page, materials: String(materials).split(',') }]),
);
FLAMMABLE_AREAS.OPERATION = {
  label: 'Área de operação delimitada conforme atividade e item 2',
  rule: 'Delimitação profissional da área de operação; sem raio genérico calculado. Registrar fundamentos e limites na atividade real.',
  page: 6,
  materials: ['LIQUID', 'LPG', 'GAS', 'EMPTY_UNPURGED'],
};
export const FLAMMABLE_OPERATIONS: Record<string, string> = {
  '1a': 'Produção, transporte, processamento e armazenamento de gás liquefeito',
  '1b': 'Transporte e armazenagem de inflamáveis e vasilhames não desgaseificados',
  '1c': 'Reabastecimento de aeronaves',
  '1d': 'Carregamento e enchimento',
  '1e': 'Descarga',
  '1f': 'Operação e manutenção',
  '1g': 'Desgaseificação, decantação e reparos',
  '1h': 'Testes de aparelhos de gás',
  '1i': 'Transporte em caminhão-tanque',
  '1j': 'Transporte de vasilhames com líquido em caminhão de carga',
  '1l': 'Transporte de vasilhames com gás liquefeito em carreta/caminhão',
  '1m': 'Postos e bombas de abastecimento',
  '2I': 'Operação/manutenção de líquidos',
  '2II': 'Operação/manutenção de gases liquefeitos',
  '2III': 'Armazenagem de líquidos',
  '2IV': 'Armazenagem de gases liquefeitos',
  '2V': 'Abastecimento direto de viaturas',
  '2VI': 'Atividades auxiliares em postos',
  '2VII': 'Enchimento, fechamento e arrumação com líquido',
  '2VIII': 'Enchimento e operações com GLP',
  ...Object.fromEntries(
    Object.entries(FLAMMABLE_AREAS)
      .filter(([k]) => k !== 'OPERATION')
      .map(([k, v]) => ['3' + k, v.label]),
  ),
};
export const FLAMMABLE_DETAILS: Record<string, string[]> = {
  '2I': [
    'a — Inspeção, calibração, medição, estoque e amostragem em recipientes cheios',
    'b — Vigilância, arrumação de vazios não desgaseificados, bombas em recinto fechado e superintendência',
    'c — Manutenção, reparos, lavagem e pintura de recipientes cheios ou não desgaseificados',
    'd — Desgaseificação e lavagem de equipamentos que contiveram líquido',
    'e — Outras atividades dentro da área perigosa, ad referendum do MTE',
  ],
  '2II': [
    'a — Inspeção de pontos de vazamento e medição por escapamento direto',
    'b — Superintendência',
    'c — Manutenção da frota na área dos pontos de escapamento',
    'd — Decantação, desgaseificação, lavagem, reparos, pintura e areação de recipientes com GLP',
    'e — Outras atividades na área perigosa, ad referendum do MTE',
  ],
  '2III': ['a — Atividade dentro da bacia de segurança', 'b — Atividade no prédio/recinto aberto com recipientes cheios ou não desgaseificados'],
  '2IV': ['a — Arrumação ou outra atividade no prédio/recinto aberto com recipientes cheios ou não desgaseificados'],
  '2V': ['a — Atividade diretamente ligada ao abastecimento de viaturas'],
  '2VI': ['Atividade auxiliar, ad referendum do MTE: manutenção, lubrificação, lavagem, mecânica, eletricidade, vendas ou gerência'],
  '2VII': ['a — Enchimento, fechamento e arrumação de latas ou caixas com latas'],
  '2VIII': ['a — Enchimento, pesagem, inspeção, estiva e arrumação de cilindros/botijões cheios de GLP', 'b — Outras atividades dentro da área perigosa, ad referendum do MTE'],
};
export const FLAMMABLE_PACKAGES: Record<string, { label: string; unit: 'L' | 'kg'; limits: number[]; viscous?: boolean; combined?: boolean }> = {};
for (const material of ['Aço', 'Alumínio', 'Outros metais', 'Plástico'])
  for (const lid of ['não removível', 'removível'])
    for (const drum of [true, false]) {
      const label = `${drum ? 'Tambor' : 'Bombona'} de ${material.toLowerCase()}, tampa ${lid}`;
      FLAMMABLE_PACKAGES[label] = { label, unit: 'L', limits: drum ? [250, 450, 450] : [60, 60, 60], viscous: lid === 'removível' || (drum && material === 'Plástico') };
    }
for (const [label, n] of Object.entries({
  'Tambor metálico': 250,
  'Tambor plástico': 250,
  'Tambor de compensado': 150,
  'Tambor de fibra': 75,
  'Caixa de aço/alumínio': 250,
  'Caixa de madeira/compensado': 150,
  'Caixa de aglomerado': 75,
  'Caixa de papelão': 75,
  'Caixa de plástico flexível': 60,
  'Caixa de plástico rígido': 150,
  'Bombona de aço/alumínio': 120,
  'Bombona de plástico': 120,
})) {
  const name = 'Combinada — ' + label;
  FLAMMABLE_PACKAGES[name] = { label: name, unit: 'kg', limits: label.includes('flexível') ? [60, 60, 60] : label.startsWith('Bombona') ? [120, 120, 120] : [n, 400, 400], combined: true };
}
for (const [label, limits] of Object.entries({
  'Plástico com tambor externo de aço/alumínio/fibra/plástico/compensado': [250, 250, 250],
  'Plástico com engradado/caixa externa ou vidro com tambor de aço/alumínio/fibra': [120, 250, 250],
  'Vidro com proteção externa de compensado/plástico flexível': [60, 60, 60],
  'Vidro em caixa de aço/alumínio/madeira/papelão/compensado': [60, 60, 60],
})) {
  const name = 'Composta — ' + label;
  FLAMMABLE_PACKAGES[name] = { label: name, unit: 'L', limits };
}
export type FlammablesConditions = {
  version: 1;
  operation: string;
  material?: string;
  involvement?: string;
  operationConfirmed?: string;
  area?: string;
  areaMode?: string;
  areaPosition?: string;
  distanceM?: number;
  completeGeometry?: string;
  duringOperation?: string;
  volatilization?: string;
  detail?: string;
  transport?: string;
  quantity?: number;
  ownConsumption?: string;
  exclusion?: string;
  compliance?: string;
  sealed?: string;
  capacityL?: number;
  certified?: string;
  packageType?: string;
  packageGroup?: string;
  packageAmount?: number;
  innerMaterial?: string;
  innerCapacityL?: number;
  viscosity?: number;
  extremelyReduced?: string;
};
export const FLAMMABLE_ENUMS: Record<string, string[]> = {
  material: ['LIQUID', 'LPG', 'GAS', 'EMPTY_UNPURGED', 'EMPTY_PURGED', 'COMBUSTIBLE', 'UNKNOWN'],
  involvement: ['DIRECT', 'RISK_AREA', 'DRIVER_HELPER', 'OUTSIDE', 'UNKNOWN'],
  operationConfirmed: ['YES', 'NO', 'UNKNOWN'],
  area: Object.keys(FLAMMABLE_AREAS),
  areaMode: ['CALCULATED', 'PROFESSIONAL'],
  areaPosition: ['INSIDE', 'OUTSIDE', 'UNKNOWN'],
  completeGeometry: ['YES', 'NO', 'UNKNOWN'],
  duringOperation: ['YES', 'NO', 'UNKNOWN'],
  volatilization: ['YES', 'NO', 'UNKNOWN'],
  transport: ['YES', 'NO', 'UNKNOWN'],
  ownConsumption: ['YES', 'NO', 'UNKNOWN'],
  exclusion: ['NONE', 'SEALED_5L', 'CERTIFIED', 'UNKNOWN'],
  compliance: ['YES', 'NO', 'UNKNOWN'],
  sealed: ['YES', 'NO', 'UNKNOWN'],
  certified: ['YES', 'NO', 'UNKNOWN'],
  packageType: Object.keys(FLAMMABLE_PACKAGES),
  packageGroup: ['I', 'II', 'III'],
  innerMaterial: ['GLASS', 'PLASTIC', 'METAL', 'UNKNOWN'],
  extremelyReduced: ['NO', 'REVIEW', 'UNKNOWN'],
};
const numeric = ['distanceM', 'quantity', 'capacityL', 'packageAmount', 'innerCapacityL', 'viscosity'];
export function validFlammablesConditions(value: unknown): value is FlammablesConditions {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const c = value as any;
  return (
    c.version === 1 &&
    Object.prototype.hasOwnProperty.call(FLAMMABLE_OPERATIONS, c.operation) &&
    Object.keys(c).every((k) => ['version', 'operation', 'detail', ...numeric, ...Object.keys(FLAMMABLE_ENUMS)].includes(k)) &&
    Object.entries(FLAMMABLE_ENUMS).every(([k, opts]) => c[k] === undefined || opts.includes(c[k])) &&
    numeric.every((k) => c[k] === undefined || (typeof c[k] === 'number' && Number.isFinite(c[k]) && c[k] >= 0)) &&
    (c.detail === undefined || (FLAMMABLE_DETAILS[c.operation] || []).includes(c.detail))
  );
}
export function selectedFlammablesOperations(activities: any): string[] {
  return [
    ...new Set<string>(
      (Array.isArray(activities) ? activities : [])
        .filter((a) => a?.activityType === 'PERICULOSIDADE' && /^NR16_II_/.test(a.normativeCode || ''))
        .map((a) => a.normativeCode.replace(/^NR16_II_/, ''))
        .filter((k) => Object.prototype.hasOwnProperty.call(FLAMMABLE_OPERATIONS, k)),
    ),
  ];
}
export function flammablesPackageExclusion(c: FlammablesConditions) {
  const pending: string[] = [];
  let excluded = false,
    basis = 'Sem exceção de embalagem aplicada.';
  if (!c.exclusion || c.exclusion === 'UNKNOWN') pending.push('Verificar exclusões dos itens 4.1 e 4.2.');
  if (c.exclusion === 'SEALED_5L') {
    if (c.material !== 'LIQUID') pending.push('Item 4.2 exige líquido inflamável.');
    if (!c.capacityL) pending.push('Informar capacidade positiva em L.');
    if (!['YES', 'NO'].includes(c.sealed || '') || !['YES', 'NO'].includes(c.compliance || '')) pending.push('Confirmar lacre de fábrica e conformidade normativa.');
    excluded = !pending.length && c.capacityL! <= 5 && c.sealed === 'YES' && c.compliance === 'YES';
    basis = 'Item 4.2: até 5 L inclusive, lacre de fábrica e conformidade normativa, independentemente do total de recipientes.';
  }
  if (c.exclusion === 'CERTIFIED') {
    const p = FLAMMABLE_PACKAGES[c.packageType || ''];
    const group = ['I', 'II', 'III'].indexOf(c.packageGroup || '');
    if (c.material !== 'LIQUID') pending.push('Item 4.1 exige líquido inflamável.');
    if (!p || group < 0 || !c.packageAmount) pending.push('Informar tipo, grupo e capacidade/massa positiva conforme Quadro I.');
    if (!['YES', 'NO'].includes(c.certified || '') || !['YES', 'NO'].includes(c.compliance || '')) pending.push('Confirmar certificação NBR 11564/91 e conformidade normativa.');
    if (p && group >= 0) {
      if (p.combined && p.label.includes('Bombona'))
        pending.push('Quadro I: célula de embalagem interna das bombonas combinadas sem especificação textual; revisar classificação e certificação sem presumir a faixa interna das demais linhas.');
      if (p.label.includes('Vidro com proteção externa'))
        pending.push('Quadro I: descrição da linha de compensado/plástico flexível é incompleta no texto oficial; confirmar classificação por revisão técnica.');
      if (p.viscous && group === 0 && c.viscosity === undefined) pending.push('Informar viscosidade em mm²/s para a nota **.');
      if (p.combined) {
        const max: Record<string, number> = { GLASS: 10, PLASTIC: 30, METAL: 40 };
        if (!max[c.innerMaterial || ''] || c.innerCapacityL === undefined) pending.push('Informar material e capacidade da embalagem interna.');
        else if (!(c.innerCapacityL > 5 && c.innerCapacityL <= max[c.innerMaterial!])) pending.push('Embalagem interna fora das faixas do Quadro I: revisar classificação.');
      }
      excluded =
        !pending.length && c.certified === 'YES' && c.compliance === 'YES' && c.packageAmount! <= p.limits[group] && (!p.viscous || group !== 0 || (c.viscosity !== undefined && c.viscosity > 200));
      basis = `Item 4.1, Quadro I: ${p.label}, grupo ${c.packageGroup}, máximo ${p.limits[group]} ${p.unit}${p.viscous && group === 0 ? '; viscosidade estritamente maior que 200 mm²/s' : ''}. Certificação e conformidade indispensáveis.`;
    }
  }
  return { excluded, pending, basis };
}
export function flammablesPackagingApplicable(c: FlammablesConditions) {
  const transport = ['1i', '1j', '1l'].includes(c.operation) || (['1a', '1b'].includes(c.operation) && c.transport === 'YES');
  return c.material === 'LIQUID' && (['1j', '3r', '3s'].includes(c.operation) || (['1b', '2III'].includes(c.operation) && (transport || ['r', 's'].includes(c.area || ''))));
}
export function evaluateFlammablesConditions(activities: any, raw: unknown) {
  const pending: string[] = [],
    basis: string[] = [];
  const selected = selectedFlammablesOperations(activities),
    c = validFlammablesConditions(raw) ? raw : undefined;
  if (selected.length !== 1) pending.push('Individualizar uma hipótese do Anexo II por avaliação.');
  if (!c || selected[0] !== c.operation) return { status: 'REQUIRES_REVIEW', pending: [...pending, 'Preencher condições válidas e compatíveis com a hipótese selecionada.'], basis: '', conditions: c };
  const op = c.operation;
  basis.push(`NR-16, Anexo II, ${op}: ${FLAMMABLE_OPERATIONS[op]}.`);
  if (!['YES', 'NO'].includes(c.operationConfirmed || '')) pending.push('Confirmar a operação e suas condições específicas.');
  if (!c.material || c.material === 'UNKNOWN') pending.push('Identificar material e estado físico.');
  if (!c.involvement || c.involvement === 'UNKNOWN') pending.push('Confirmar participação/posição do trabalhador.');
  if (FLAMMABLE_DETAILS[op] && !c.detail) pending.push('Individualizar a definição do item 2.');
  if (c.extremelyReduced !== 'NO') pending.push('Revisar tempo extremamente reduzido conforme o caso; minutos isolados não definem eventualidade.');
  if (c.detail?.includes('ad referendum')) pending.push('Dispositivo ad referendum do MTE: revisar o alcance e a documentação técnica pertinente antes de concluir automaticamente.');
  let excluded = c.operationConfirmed === 'NO' || c.involvement === 'OUTSIDE' || c.material === 'EMPTY_PURGED';
  if (c.material === 'COMBUSTIBLE') pending.push('Líquido combustível não é automaticamente líquido inflamável; revisão técnica necessária.');
  const transport = ['1i', '1j', '1l'].includes(op) || (['1a', '1b'].includes(op) && c.transport === 'YES');
  if (['1a', '1b'].includes(op) && !['YES', 'NO'].includes(c.transport || '')) pending.push('Distinguir transporte das demais operações.');
  const allowed =
    op === '1j' || ['2I', '2III', '2V', '2VI', '2VII', '1c', '1m'].includes(op)
      ? ['LIQUID', 'EMPTY_UNPURGED']
      : ['1a', '1l', '2II', '2IV', '2VIII'].includes(op)
        ? ['LPG', 'EMPTY_UNPURGED']
        : op === '1h'
          ? ['GAS', 'LPG']
          : null;
  if (allowed && c.material && !['UNKNOWN', 'COMBUSTIBLE', 'EMPTY_PURGED'].includes(c.material) && !allowed.includes(c.material)) pending.push('Material incompatível com a hipótese.');
  if (transport) {
    if (!['YES', 'NO'].includes(c.ownConsumption || '')) pending.push('Verificar consumo próprio nas condições dos itens 16.6.1/16.6.1.1 e CLT art. 193, §5º.');
    if (c.ownConsumption === 'YES') {
      excluded = true;
      basis.push('Consumo próprio confirmado nas condições dos itens 16.6.1/16.6.1.1 e CLT art. 193, §5º: exclusão do transporte.');
    }
    else if (!c.quantity) pending.push('Informar quantidade total positiva de líquido em L ou gás liquefeito em kg.');
    else if (!['LIQUID', 'LPG'].includes(c.material || '')) pending.push('Não estender limites de transporte a gás não liquefeito ou vasilhame vazio.');
    else {
      const limit = c.material === 'LIQUID' ? 200 : 135;
      if (c.quantity === limit && op !== '1i') pending.push('Divergência textual no limite: 16.6 exclui até o limite; alíneas j/l incluem quantidade igual. Revisão técnica necessária.');
      else if (c.quantity <= limit) excluded = true;
      basis.push(`Item 16.6: limite ${limit} ${c.material === 'LIQUID' ? 'L' : 'kg'}, exclusivo de transporte.`);
    }
    if (['1i', '1j', '1l'].includes(op) && !['DRIVER_HELPER', 'OUTSIDE', 'UNKNOWN'].includes(c.involvement || ''))
      pending.push('Alíneas i/j/l: confirmar motorista ou ajudante, sem inferência pelo cargo.');
  }
  const packaging = flammablesPackagingApplicable(c);
  if (packaging) {
    const p = flammablesPackageExclusion(c);
    pending.push(...p.pending);
    excluded ||= p.excluded;
    basis.push(p.basis);
  } else if (c.exclusion && c.exclusion !== 'NONE') pending.push('Não estender exceção de embalagem a outra operação.');
  if (op === '2III' && c.detail?.startsWith('a') && c.area !== 'd') pending.push('Item 2 III a exige atividade na bacia de segurança dos tanques.');
  if (op === '2III' && c.detail?.startsWith('b') && !['r', 's'].includes(c.area || '')) pending.push('Item 2 III b exige identificar o armazenamento de vasilhames aberto ou fechado.');
  if (op === '1b' && !transport && c.material === 'LIQUID' && c.area === 'OPERATION') pending.push('Individualizar tanque ou vasilhames e a área correspondente para líquidos.');
  const areaKey = op.startsWith('3') ? op.slice(1) : c.area;
  const compatible: Record<string, string[]> = {
    '1a': ['a', 'b', 'c', 'e', 'OPERATION'],
    '1b': ['d', 'e', 'r', 's', 'OPERATION'],
    '1c': ['g'],
    '1d': ['f', 'h', 'i', 'j', 'l', 'm', 't'],
    '1e': ['f', 't', 'OPERATION'],
    '1f': ['n', 'e', 'OPERATION'],
    '1g': ['o'],
    '1h': ['p'],
    '1m': ['q'],
    '2I': ['n', 'd', 'r', 's', 'OPERATION'],
    '2II': ['e', 'o', 'OPERATION'],
    '2III': ['d', 'r', 's'],
    '2IV': ['e', 'OPERATION'],
    '2V': ['q'],
    '2VI': ['q'],
    '2VII': ['l', 'm'],
    '2VIII': ['j', 'OPERATION'],
  };
  if (areaKey && !op.startsWith('3') && compatible[op] && !compatible[op].includes(areaKey)) pending.push('Área normativa incompatível com a operação selecionada.');
  if (c.operationConfirmed === 'YES' && c.material === 'EMPTY_PURGED' && ['1a', '1c', '1d', '1h', '1i', '1j', '1l', '1m', '2V', '2VII', '2VIII'].includes(op))
    pending.push('Operação com inflamável presente contradiz material comprovadamente descontaminado.');
  if (op.startsWith('3') || c.involvement === 'RISK_AREA' || (['1b', '2III', '2IV', '2VI'].includes(op) && !transport) || !!c.detail?.includes('Outras atividades')) {
    const area = FLAMMABLE_AREAS[areaKey || ''];
    if (!area) pending.push('Selecionar a área de risco pertinente.');
    else {
      basis.push(`Item 3${areaKey}: ${area.rule}`);
      if (c.area && op.startsWith('3') && c.area !== areaKey) pending.push('Área contraditória com a hipótese.');
      if (c.material && !['UNKNOWN', 'COMBUSTIBLE', 'EMPTY_PURGED'].includes(c.material) && !area.materials.includes(c.material)) pending.push('Material incompatível com a área normativa.');
      if (areaKey === 'c' && c.volatilization !== 'YES') pending.push('Confirmar volatilização ou possibilidade por falha/defeito dos sistemas.');
      if (['f', 't'].includes(areaKey || '')) {
        if (c.duringOperation === 'NO') excluded = true;
        else if (c.duringOperation !== 'YES') pending.push('Confirmar presença durante a operação.');
      }
      if (c.areaMode === 'PROFESSIONAL') {
        if (!['INSIDE', 'OUTSIDE'].includes(c.areaPosition || '')) pending.push('Confirmar posição na área previamente delimitada.');
        else excluded ||= c.areaPosition === 'OUTSIDE';
        basis.push(['INSIDE', 'OUTSIDE'].includes(c.areaPosition || '')
          ? `Posição ${c.areaPosition === 'INSIDE' ? 'dentro' : 'fora'} da área confirmada pelo profissional; sem determinação geométrica adicional nesta avaliação.`
          : 'Posição na área não confirmada; delimitação da área a esclarecer pelo profissional, sem determinação geométrica adicional nesta avaliação.');
        if (c.distanceM !== undefined) pending.push('Distância de cálculo incompatível com modo de confirmação profissional.');
      } else if (c.areaMode === 'CALCULATED' && area.distance !== undefined) {
        if (c.completeGeometry !== 'YES') pending.push('Confirmar geometria completa, referenciais e delimitação.');
        if (c.distanceM === undefined) pending.push('Informar distância ao referencial normativo em m.');
        else {
          const inside = c.distanceM <= area.distance;
          if (c.areaPosition && c.areaPosition !== (inside ? 'INSIDE' : 'OUTSIDE')) pending.push('Posição contradiz distância calculada.');
          if (!inside) {
            if (area.minimum) pending.push('Além do mínimo não comprova exterior da área delimitada; usar confirmação profissional.');
            else excluded = true;
          }
        }
      } else pending.push('Escolher cálculo compatível com a geometria ou confirmação profissional.');
    }
  }
  return { status: pending.length ? 'REQUIRES_REVIEW' : excluded ? 'NOT_CHARACTERIZED' : 'CHARACTERIZED', pending: [...new Set(pending)], basis: basis.join('\n'), conditions: c };
}
