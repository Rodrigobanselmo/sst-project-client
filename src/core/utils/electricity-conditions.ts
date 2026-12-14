/** Shared contract with the API electricity-conditions validator. */
export type ElectricityConditions = {
  version: 1;
  voltageV?: number;
  current?: 'AC' | 'DC';
  system?: 'SEC' | 'SEP' | 'UNKNOWN';
  energy?:
    | 'ENERGIZED'
    | 'DEENERGIZED_RISK'
    | 'DEENERGIZED_RELEASED'
    | 'UNKNOWN';
  exposureNature?: 'ROUTINE' | 'EVENTUAL' | 'UNKNOWN';
  basis?: string;
  proximity?: {
    distanceM?: number;
    unsegregated?: 'YES' | 'NO' | 'UNKNOWN';
    entryConfirmed?: 'YES' | 'NO' | 'UNKNOWN';
  };
  lowVoltage?: {
    protectionCompliance?: 'COMPLIANT' | 'NONCOMPLIANT' | 'UNKNOWN';
    elementaryOperation?: 'YES' | 'NO' | 'UNKNOWN';
    equipmentCompliant?: 'YES' | 'NO' | 'UNKNOWN';
  };
  sep?: {
    group?: 'I' | 'II' | 'III' | 'IV';
    area?: string;
    areaPosition?: 'INSIDE' | 'OUTSIDE' | 'UNKNOWN';
    operationMatches?: 'YES' | 'NO' | 'UNKNOWN';
  };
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
  II: [
    'Pontos de medição e cabinas de distribuição',
    'Salas de controle, casas de máquinas e barragens de usinas e geradoras',
    'Pátios e salas de operação de subestações',
  ],
  III: [
    'Oficinas e laboratórios de testes e manutenção com equipamentos energizados ou passíveis de energização acidental',
    'Salas de controle e casas de máquinas de usinas e geradoras',
    'Pátios e salas de operação de subestações',
    'Salas de ensaios elétricos de alta tensão',
    'Salas de controle dos centros de operações',
  ],
  IV: [
    'Área de treinamento correspondente a uma das áreas dos grupos I, II ou III',
  ],
} as const;
export type ElectricalHypothesis =
  | 'HIGH_VOLTAGE'
  | 'PROXIMITY'
  | 'LOW_VOLTAGE'
  | 'SEP';
export function selectedElectricalHypotheses(
  activities: any[],
): ElectricalHypothesis[] {
  const selected = new Set<ElectricalHypothesis>();
  for (const a of activities) {
    if (a.activityType !== 'PERICULOSIDADE') continue;
    const code = a.normativeCode || '';
    const text = `${a.description || ''} ${a.subActivity || ''}`
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    if (
      code === 'NR16_IV_1a' ||
      (!code && /alta[ -]tensao/.test(text) && /energizad/.test(text))
    )
      selected.add('HIGH_VOLTAGE');
    if (
      code === 'NR16_IV_1b' ||
      (!code && /trabalho em proximidade/.test(text))
    )
      selected.add('PROXIMITY');
    if (
      code === 'NR16_IV_1c' ||
      (!code && /baixa tensao/.test(text) && /10.2.8/.test(text))
    )
      selected.add('LOW_VOLTAGE');
    if (
      /^NR16_IV_(1d|4\.[12]_[a-q]|Q(I|II|III|IV))$/.test(code) ||
      (!code && /SEP|sistema eletrico de potencia/i.test(text))
    )
      selected.add('SEP');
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

export function normalizeElectricityConditionsDraft(
  draft: any,
  activities: any[],
  exposure?: string,
) {
  const selected = selectedElectricalHypotheses(activities);
  if (!selected.length) return undefined;
  const value: any = { ...draft, version: 1 };
  delete value.exposureNature;
  for (const key of ['current', 'system', 'energy', 'exposureNature'])
    if (value[key] === '') delete value[key];
  for (const key of ['proximity', 'lowVoltage', 'sep'])
    if (value[key]) {
      value[key] = { ...value[key] };
      for (const field of Object.keys(value[key]))
        if (value[key][field] === '') delete value[key][field];
    }
  for (const [name, min, max] of [['voltageV', 0, 1000000]] as const) {
    const raw = value[name];
    if (raw === '' || raw === undefined) delete value[name];
    else {
      const parsed = Number(String(raw).replace(',', '.'));
      if (!Number.isFinite(parsed) || parsed <= min || parsed > max)
        throw new Error('Informe uma tensão válida, em volts.');
      value[name] = parsed;
    }
  }
  if (!selected.includes('PROXIMITY')) delete value.proximity;
  if (!selected.includes('LOW_VOLTAGE')) delete value.lowVoltage;
  if (!selected.includes('SEP')) delete value.sep;
  if (value.proximity) {
    value.proximity = { ...value.proximity };
    const raw = value.proximity.distanceM;
    if (raw === '' || raw === undefined) delete value.proximity.distanceM;
    else {
      const parsed = Number(String(raw).replace(',', '.'));
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10000)
        throw new Error('Informe uma distância válida, em metros.');
      value.proximity.distanceM = parsed;
    }
  }
  if (value.lowVoltage?.elementaryOperation !== 'YES' && value.lowVoltage) {
    value.lowVoltage = { ...value.lowVoltage };
    delete value.lowVoltage.equipmentCompliant;
  }
  if (
    value.sep?.area &&
    (!value.sep.group ||
      !(
        (SEP_AREAS[value.sep.group as keyof typeof SEP_AREAS] ||
          []) as readonly string[]
      ).includes(value.sep.area))
  ) {
    value.sep = { ...value.sep };
    delete value.sep.area;
  }
  return value as ElectricityConditions;
}

/** Table projections may omit otherAppendix; retain the explicit catalogue reference. */
export function isElectricalPericulosidadeRisk(risk: {
  otherAppendix?: string | null;
  activities?: any[] | null;
}) {
  const isAnnex4 = (text?: string) =>
    /NR\s*[-–]?\s*16.*Anexo\s*4/i.test(text || '');
  return (
    isAnnex4(risk.otherAppendix || '') ||
    (risk.activities || []).some(
      (a) =>
        a.activityType === 'PERICULOSIDADE' &&
        (/^NR16_IV_/.test(a.normativeCode || '') ||
          isAnnex4(a.description) ||
          isAnnex4(a.normativeReference)),
    )
  );
}
