import { useRouter } from 'next/router';

/** Detail selection belongs to the URL so reload and browser Back retain context. */
export function useFormCatalogSelection(
  key: 'questionId' | 'blockId' | 'structureId',
) {
  const router = useRouter();
  const selected =
    typeof router.query[key] === 'string'
      ? (router.query[key] as string)
      : null;
  const select = (id: string | null) => {
    const query = { ...router.query };
    delete query.questionId;
    delete query.blockId;
    delete query.structureId;
    if (key === 'questionId') query.libraryView = 'questions';
    if (key === 'blockId') query.libraryView = 'blocks';
    if (id) query[key] = id;
    void router.push({ pathname: router.pathname, query }, undefined, {
      shallow: true,
    });
  };
  return [selected, select] as const;
}
