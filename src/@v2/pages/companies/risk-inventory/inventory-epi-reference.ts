export type InventoryEpiReference = {
  ca?: string | null;
  equipment?: string | null;
};
export function inventoryEpiCode(epi: InventoryEpiReference): string {
  const ca = epi.ca?.trim();
  return ca && !['0', '1', '2'].includes(ca)
    ? `CA: ${ca}`
    : epi.equipment?.trim() || 'Sem CA';
}
export function inventoryEpiLegend(epis: InventoryEpiReference[]): string[] {
  const entries = epis.flatMap((epi) => {
    const ca = epi.ca?.trim();
    if (!ca || ['0', '1', '2'].includes(ca)) return [];
    return [
      `CA ${ca} — ${epi.equipment?.trim() || 'Descrição não disponível'}`,
    ];
  });
  return [...new Set(entries)].sort((a, b) =>
    a.localeCompare(b, 'pt-BR', { numeric: true }),
  );
}
