type CidPage<T> = { data: T[]; count?: number };

export function getNextCidOffset<T>(
  lastPage: CidPage<T>,
  pages: CidPage<T>[],
  pageSize = 50,
) {
  const loaded = pages.reduce((total, page) => total + page.data.length, 0);
  if (!lastPage.data.length) return undefined;
  if (typeof lastPage.count === 'number')
    return loaded < lastPage.count ? loaded : undefined;
  return lastPage.data.length === pageSize ? loaded : undefined;
}

export function mergeCidPages<T extends { cid: string }>(
  pages: CidPage<T>[],
): T[] {
  const seen = new Set<string>();
  return pages
    .flatMap((page) => page.data)
    .filter((cid) => {
      if (seen.has(cid.cid)) return false;
      seen.add(cid.cid);
      return true;
    });
}

export function cidWheelDestination(
  delta: number,
  top: number,
  height: number,
  viewport: number,
  complete: boolean,
): number | undefined {
  if (!complete || height <= viewport) return undefined;
  if (delta > 0 && top + viewport >= height - 1) return 0;
  if (delta < 0 && top <= 0) return height - viewport;
  return undefined;
}
