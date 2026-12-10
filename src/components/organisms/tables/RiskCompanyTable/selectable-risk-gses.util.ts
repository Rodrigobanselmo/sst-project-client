import type { IGho } from 'core/interfaces/api/IGho';

/** Selection uses the company catalogue, independently of existing risk links. */
export function selectableRiskGses(
  ghos: IGho[],
  workspaceId: string,
  search = '',
) {
  const normalize = (value: string) =>
    value
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  return ghos.filter(
    (gho) =>
      !gho.type &&
      gho.status === 'ACTIVE' &&
      (!workspaceId ||
        !gho.workspaceIds?.length ||
        gho.workspaceIds.includes(workspaceId)) &&
      normalize(gho.name || '').includes(normalize(search)),
  );
}
