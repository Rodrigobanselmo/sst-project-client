import type { IOs } from 'core/interfaces/api/IOs';

export const OS_FIELDS = [
  'med',
  'rec',
  'obligations',
  'prohibitions',
  'procedures',
  'cipa',
  'declaration',
] as const;
export type OsContent = Partial<Pick<IOs, (typeof OS_FIELDS)[number]>>;

export function pickOsContent(source?: OsContent | null): OsContent {
  return Object.fromEntries(
    OS_FIELDS.map((field) => [field, source?.[field] || null]),
  );
}

export function buildOsSavePayload(
  content: OsContent,
  targetCompanyId: string,
  saved?: Pick<IOs, 'id' | 'companyId'> | null,
) {
  return {
    ...pickOsContent(content),
    companyId: targetCompanyId,
    ...(saved?.companyId === targetCompanyId ? { id: saved.id } : {}),
  };
}
