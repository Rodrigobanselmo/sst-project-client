type MappingRow = {
  line: number;
  sector: string;
  factor: string;
  sectorId?: string;
  riskId?: string;
  excluded: boolean;
};

/** Only collisions with another source binding can block this choice. */
export function incompatibleMappingGroups(
  rows: MappingRow[],
  kind: 'sector' | 'factor',
  source: string,
  candidateId: string,
): MappingRow[][] {
  const groups = new Map<string, { row: MappingRow; affected: boolean }[]>();
  for (const row of rows) {
    if (row.excluded) continue;
    const affected = (kind === 'sector' ? row.sector : row.factor) === source;
    const sectorId = affected && kind === 'sector' ? candidateId : row.sectorId;
    const riskId = affected && kind === 'factor' ? candidateId : row.riskId;
    if (!sectorId || !riskId) continue;
    const key = JSON.stringify([sectorId, riskId]);
    groups.set(key, [...(groups.get(key) || []), { row, affected }]);
  }
  return [...groups.values()]
    .filter(
      (group) =>
        group.some(({ affected }) => affected) &&
        group.some(({ affected }) => !affected),
    )
    .map((group) => group.map(({ row }) => row));
}

export function incompatibleMappingLines(
  rows: MappingRow[],
  kind: 'sector' | 'factor',
  source: string,
  candidateId: string,
): number[] {
  return [
    ...new Set(
      incompatibleMappingGroups(rows, kind, source, candidateId).flatMap(
        (group) => group.map((row) => row.line),
      ),
    ),
  ].sort((a, b) => a - b);
}
