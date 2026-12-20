/** Semantic marker for classic navigation group captions. */
export const NAVIGATION_CLASSIFIER_TITLE_ATTR =
  'data-navigation-redundant-title';

/** Classic mode keeps classifier captions; roulette never renders them. */
export function shouldRenderNavigationClassifierTitles(
  roulette: boolean,
): boolean {
  return !roulette;
}
