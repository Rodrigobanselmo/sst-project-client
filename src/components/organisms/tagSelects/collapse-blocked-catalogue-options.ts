type CatalogueOption = {
  id?: string;
  medName?: string | null;
  recName?: string | null;
  medType?: string | null;
  recType?: string | null;
  locked?: boolean;
  lockedLabel?: string;
};

/**
 * Uma mesma recomendação do fator pode bloquear versões locais e globais.
 * Resume somente essas opções indisponíveis na lista; não une registros ou IDs
 * selecionados, nem interfere na verificação feita antes de adicionar um item.
 */
export function collapseBlockedCatalogueOptions<T extends CatalogueOption>(
  options: T[],
  role: 'measure' | 'recommendation',
  selectedIds: (string | number)[] = [],
): T[] {
  const selected = new Set(selectedIds.map(String));
  const seen = new Set<string>();
  return options.filter((option) => {
    if (
      !option.lockedLabel ||
      !option.locked ||
      selected.has(String(option.id))
    )
      return true;
    const label = role === 'measure' ? option.medName : option.recName;
    if (!label?.trim()) return true;
    const key = JSON.stringify([
      label.trim().replace(/\s+/g, ' '),
      role === 'measure' ? option.medType : option.recType,
      option.lockedLabel,
    ]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
