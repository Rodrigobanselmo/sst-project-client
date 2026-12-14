/** NR-16, Anexo I, item 3, Quadros 2–4. Ranges are not minimum entitlement thresholds. */
export const EXPLOSIVES_AREA_TABLES = {
  PYROTECHNIC: {
    title:
      'Pólvoras químicas, pirotécnicos e produtos para misturas explosivas ou fogos',
    table: 2,
    limits: [4500, 45000, 90000, 225000],
    distances: [45, 90, 110, 180],
  },
  INITIATING: {
    title: 'Explosivos iniciadores',
    table: 3,
    limits: [20, 200, 900, 2200, 4500, 6800, 9000],
    distances: [75, 220, 300, 370, 460, 500, 530],
  },
  RUPTURE: {
    title:
      'Explosivos de ruptura e pólvoras mecânicas (negra, chocolate ou parda)',
    table: 4,
    limits: [
      23, 45, 90, 135, 180, 225, 270, 300, 360, 400, 450, 680, 900, 1300, 1800,
      2200, 2700, 3100, 3600, 4000, 4500, 6800, 9000, 11300, 13600, 18100,
      22600, 34000, 45300, 68000, 90700, 113300,
    ],
    distances: [
      45, 75, 110, 160, 200, 220, 250, 265, 280, 300, 310, 345, 365, 405, 435,
      460, 480, 490, 510, 520, 530, 570, 620, 660, 700, 780, 860, 1000, 1100,
      1150, 1250, 1350,
    ],
  },
} as const;
export type ExplosivesMaterial = keyof typeof EXPLOSIVES_AREA_TABLES;
export type ExplosivesAreaFields = {
  areaMethod?: 'TABLE' | 'CONFIRMED';
  materialType?: ExplosivesMaterial;
  quantityBand?: number;
  barricaded?: boolean;
  areaPosition?: 'INSIDE' | 'OUTSIDE' | 'UNKNOWN';
};
export const explosiveBandLabel = (limits: readonly number[], band: number) => {
  const n = (v: number) => v.toLocaleString('pt-BR');
  return band === 0
    ? `Até ${n(limits[0])} kg`
    : `Mais de ${n(limits[band - 1])} até ${n(limits[band])} kg`;
};
export function validExplosivesAreaFields(c: any) {
  return (
    (c.areaMethod === undefined ||
      ['TABLE', 'CONFIRMED'].includes(c.areaMethod)) &&
    (c.materialType === undefined ||
      Object.prototype.hasOwnProperty.call(
        EXPLOSIVES_AREA_TABLES,
        c.materialType,
      )) &&
    (c.quantityBand === undefined ||
      (Number.isInteger(c.quantityBand) &&
        c.quantityBand >= 0 &&
        c.quantityBand <
          (EXPLOSIVES_AREA_TABLES[c.materialType as ExplosivesMaterial]?.limits
            .length || 0))) &&
    (c.barricaded === undefined || typeof c.barricaded === 'boolean') &&
    (c.areaPosition === undefined ||
      ['INSIDE', 'OUTSIDE', 'UNKNOWN'].includes(c.areaPosition))
  );
}
export function evaluateExplosivesArea(
  c: ExplosivesAreaFields & { riskAreaConfirmed?: string },
) {
  // Preserve previously saved professional confirmation, without inventing quantities.
  const method =
    c.areaMethod || (c.riskAreaConfirmed ? 'CONFIRMED' : undefined);
  if (method === 'CONFIRMED')
    return {
      distance: null,
      inside:
        c.riskAreaConfirmed === 'YES'
          ? true
          : c.riskAreaConfirmed === 'NO'
            ? false
            : null,
      basis:
        'Área previamente classificada: confirmação do profissional, sem cálculo pelo sistema e sem tipo ou quantidade presumidos.',
      pending: ['YES', 'NO'].includes(c.riskAreaConfirmed || '')
        ? []
        : [
            'Confirmar se o trabalhador permanece dentro da área já classificada.',
          ],
    };
  const table =
    c.materialType &&
    Object.prototype.hasOwnProperty.call(EXPLOSIVES_AREA_TABLES, c.materialType)
      ? EXPLOSIVES_AREA_TABLES[c.materialType]
      : undefined;
  const band = c.quantityBand;
  const validBand =
    table &&
    Number.isInteger(band) &&
    band! >= 0 &&
    band! < table.limits.length;
  const pending: string[] = [];
  if (method !== 'TABLE')
    pending.push(
      'Escolher consulta à tabela ou confirmação de área já classificada.',
    );
  if (!table) pending.push('Selecionar o tipo de explosivo.');
  if (!validBand)
    pending.push(
      'Selecionar uma faixa de quantidade contemplada no quadro aplicável.',
    );
  if (!['INSIDE', 'OUTSIDE'].includes(c.areaPosition || ''))
    pending.push(
      'Informar a posição do trabalhador em relação à faixa indicada.',
    );
  const distance = validBand
    ? table.distances[band!] /
      (c.materialType === 'RUPTURE' && c.barricaded === true ? 2 : 1)
    : null;
  return {
    inside: pending.length ? null : c.areaPosition === 'INSIDE',
    distance,
    pending,
    basis:
      table && validBand
        ? `Área pelo Quadro ${table.table} do Anexo I da NR-16. Material: ${table.title}. Faixa selecionada: ${explosiveBandLabel(table.limits, band!)}; distância normativa: ${distance} m${c.materialType === 'RUPTURE' && c.barricaded === true ? ' (redução à metade para depósito barricado ou entricheirado, item 3, d)' : ' (sem redução)'}. Posição confirmada pelo profissional: ${c.areaPosition === 'INSIDE' ? 'dentro da faixa' : c.areaPosition === 'OUTSIDE' ? 'fora da faixa' : 'não verificada'}. A faixa selecionada não é uma quantidade exata nem uma medição de distância.`
        : 'Delimitação por tabela ainda incompleta.',
  };
}
