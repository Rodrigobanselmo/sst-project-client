import registry from './hosted-legal-sources.registry.json';
export type HostedCitation = { url: string; label: string };
export type HostedCitationContext = {
  riskId?: string;
  scope?: string;
  context?: string;
  condition?: string;
  code?: string | null;
  kind?: string;
};
const documents = registry.documents;
const targets = registry.targets as Record<string, HostedCitation[]>;
const pdf = (
  key: 'nr15' | 'rps' | 'fundacentro',
  page: number,
  detail: string,
): HostedCitation => ({
  url: `${documents[key].path}#page=${page}`,
  label: `${documents[key].title} · ${detail} · p. ${page}`,
});
function citationKey(value: string) {
  let a = 0x811c9dc5,
    b = 0x9e3779b9;
  for (let i = 0; i < value.length; i++) {
    const c = value.charCodeAt(i);
    a = Math.imul(a ^ c, 16777619);
    b = Math.imul(b ^ c, 2246822519);
  }
  return (
    (a >>> 0).toString(16).padStart(8, '0') +
    (b >>> 0).toString(16).padStart(8, '0')
  );
}
/** Original source addresses remain provenance; every recognized citation opens our immutable copy. */
export function hostedLegalCitations(
  url: string,
  ctx: HostedCitationContext = {},
): HostedCitation[] {
  const mapped =
    targets[
      citationKey(
        JSON.stringify([
          ctx.riskId || '',
          ctx.scope || '',
          ctx.context || '',
          ctx.condition || '',
          url,
          ctx.code || null,
        ]),
      )
    ];
  if (mapped) return mapped;
  const base = url.split('#')[0];
  // Explicit references to our hosted PDFs retain the reviewed physical page.
  const hostedPath = base.replace(/^https:\/\/www\.simplesst\.com\.br/, '');
  const hosted = Object.values(documents).find(
    (doc) => doc.format === 'pdf' && doc.path === hostedPath,
  );
  const hostedPage = /#page=(\d+)$/.exec(url)?.[1];
  if (hosted && hostedPage && Number(hostedPage) > 0)
    return [
      {
        url: hosted.path + '#page=' + hostedPage,
        label: hosted.title + ' · p. ' + hostedPage,
      },
    ];
  if (url.startsWith('/biblioteca/manual-aposentadoria-especial-inss-2018.pdf'))
    return [
      {
        url,
        label:
          'INSS · Manual de Aposentadoria Especial (2018)' +
          (/#page=(\d+)$/.exec(url)?.[1]
            ? ' · p. ' + /#page=(\d+)$/.exec(url)![1]
            : ''),
      },
    ];
  if (
    base.includes('gov.br/') &&
    /nr-15-(?:anexo-\d+|atualizada-2025)\.pdf$/.test(base)
  ) {
    const n = /nr-15-anexo-(\d+)\.pdf$/.exec(base)?.[1];
    if (n && ['11', '12', '13', '14'].includes(n)) {
      const d = documents[`nr15-${n}` as 'nr15-11'];
      return [
        {
          url: d.path + '#page=1',
          label: d.title + ' · âmbito do anexo · p. 1',
        },
      ];
    }
    const annex = /Anexo\s+(\d+(?:-A)?)/i.exec(ctx.context || '')?.[1];
    const pages = registry.nr15AnnexPages as Record<string, number>;
    return [
      pdf(
        'nr15',
        (annex && pages[annex]) || 1,
        annex ? 'Anexo ' + annex : 'âmbito e relação de anexos',
      ),
    ];
  }
  if (
    /^https:\/\/www\.planalto\.gov\.br\/ccivil_03\/decreto\/d3048(?:anexoii-iii-iv)?\.htm$/i.test(
      base,
    )
  ) {
    const text = ctx.context || '';
    if (/art\.?\s*68/i.test(text))
      return [pdf('rps', 51, 'art. 68 (continua na p. 52)')];
    const item = /\b([1234]\.0\.\d{1,2})\b/.exec(text)?.[1];
    const pages = registry.rpsItems as Record<string, number>;
    return [
      pdf(
        'rps',
        (item && pages[item]) || (base.endsWith('/d3048.htm') ? 51 : 241),
        item
          ? 'Anexo IV · item ' + item
          : base.endsWith('/d3048.htm')
            ? 'art. 68 (continua na p. 52)'
            : 'Anexo IV · relação de agentes',
      ),
    ];
  }
  if (base === 'https://portalin.inss.gov.br/in/540') {
    const articles = new Set<number>();
    for (const match of (ctx.context || '').matchAll(
      /art(?:s|igo|igos)?\.?\s*(2\d{2}|300)\b/gi,
    ))
      articles.add(Number(match[1]));
    if (!articles.size) {
      const kinds: Record<string, number[]> = {
        NOISE: [292],
        IMPACT_NOISE: [292],
        VIBRATION: [296],
        BIOLOGICAL: [299],
        CHEMICAL: [297, 298],
      };
      (kinds[ctx.kind || ''] || [286, 288, 289]).forEach((n) =>
        articles.add(n),
      );
    }
    return [...articles]
      .filter((n) => n >= 284 && n <= 300)
      .map((n) => ({
        url: documents.in128.path + '#art-' + n,
        label: 'INSS · IN 128/2022 · art. ' + n + ' · cópia de consulta',
      }));
  }
  if (base.includes('/esocial/') && base.endsWith('/tabelas.html')) {
    const code = ctx.code;
    return [
      {
        url:
          documents.esocial.path +
          (code && (registry.esocialCodes as string[]).includes(code)
            ? '#codigo-' + code.replaceAll('.', '-')
            : '#24'),
        label:
          'eSocial · Tabela 24' +
          (code ? ' · código ' + code : ' · relação de agentes'),
      },
    ];
  }
  if (base === documents.fundacentro.origin)
    return [pdf('fundacentro', 2, 'item 3.2.4')];
  if (base === documents.tst.origin)
    return [
      {
        url: documents.tst.path + '#sumula-448',
        label: 'TST · referência jurisprudencial complementar · Súmula 448',
      },
    ];
  return [{ url, label: 'Fonte original' }];
}

/** Page labels follow the physical PDF target, including copied documents with different pagination. */
export function hostedCitationLabel(link: HostedCitation): string {
  const label = link.label.replace(/( · Anexo \d+(?:-A)?)\1/g, '$1');
  const page = /#page=(\d+)$/.exec(link.url)?.[1];
  return page && !new RegExp('\\bp\\.\\s*' + page + '\\b').test(label)
    ? label + ' · p. ' + page
    : label;
}
