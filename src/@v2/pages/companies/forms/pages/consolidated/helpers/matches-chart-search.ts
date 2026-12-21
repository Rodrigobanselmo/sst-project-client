/** Text-only projection: never changes participant membership or answers. */
export function matchesChartSearch(text: string, search: string) {
  const normalize = (value: string) =>
    value
      .replace(/<[^>]*>/g, ' ')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('pt-BR')
      .trim();
  return normalize(text).includes(normalize(search));
}
