import registry from './hosted-niosh-sources.registry.json';
const sheets = registry as Record<string, { fields: Record<string, string> }>;
/** Resolve only verified public copies; retain unknown sources without fabricating a target. */
export function hostedNioshSource(url: string, field?: string): string {
  let source: URL;
  try {
    source = new URL(url);
  } catch {
    return url;
  }
  if (source.origin !== 'https://www.cdc.gov') return url;
  if (
    /^\/niosh\/docs\/2005-110\/(?:index\.html|default\.html)?$/.test(
      source.pathname,
    )
  )
    return '/biblioteca/niosh/2005-110.pdf#page=1';
  const file = source.pathname.split('/').pop() ?? '';
  if (
    ['pgintrod.html', 'firstaid.html', 'protect.html'].includes(file) &&
    source.pathname === `/niosh/npg/${file}`
  )
    return `/biblioteca/niosh/${file}${source.hash}`;
  const sheet = sheets[file];
  if (!source.pathname.startsWith('/niosh/npg/') || !sheet) return url;
  const target = field === 'Flammability/combustibility' ? '' : field;
  const id = target !== undefined ? sheet.fields[target] : undefined;
  return `/biblioteca/niosh/${file}${id ? `#${id}` : ''}`;
}
