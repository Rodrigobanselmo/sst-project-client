import { useEffect, useRef } from 'react';

const observedTrees = new WeakMap<
  HTMLElement,
  { users: number; observer: MutationObserver }
>();

/** The last selected level is the current destination; earlier levels form its trail. */
export function useNavigationCurrentItem() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let tree = element.closest<HTMLElement>('[data-navigation-tree]');
    if (!tree) return;
    for (
      let parent = tree.parentElement;
      parent;
      parent = parent.parentElement
    ) {
      if (parent.hasAttribute('data-navigation-tree')) tree = parent;
    }
    const update = () => {
      const items = Array.from(
        tree.querySelectorAll<HTMLElement>('[data-nav-active="true"]'),
      );
      const current = items[items.length - 1];
      tree
        .querySelectorAll<HTMLElement>('[data-nav-current="true"]')
        .forEach((item) => {
          if (item !== current) item.removeAttribute('data-nav-current');
        });
      items.forEach((item) => {
        item.setAttribute(
          'aria-current',
          item === current ? 'page' : 'location',
        );
      });
      current?.setAttribute('data-nav-current', 'true');
    };
    let entry = observedTrees.get(tree);
    if (!entry) {
      const observer = new MutationObserver(update);
      observer.observe(tree, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-nav-active'],
      });
      entry = { users: 0, observer };
      observedTrees.set(tree, entry);
    }
    entry.users += 1;
    update();
    return () => {
      entry.users -= 1;
      if (!entry.users) {
        entry.observer.disconnect();
        observedTrees.delete(tree);
      }
    };
  }, []);
  return ref;
}
