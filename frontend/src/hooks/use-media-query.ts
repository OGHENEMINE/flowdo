import { useCallback, useSyncExternalStore } from 'react';

/**
 * @description
 * This hook is useful for tracking the media query matches.
 * @param query The media query string to track.
 * @returns A boolean value indicating whether the media query matches.
 * @example
 * const matches = useMediaQuery('(min-width: 768px)');
 * console.log(matches);
 // true
 */
const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mediaQuery = window.matchMedia(query);

      mediaQuery.addEventListener('change', onStoreChange);

      return () => {
        mediaQuery.removeEventListener('change', onStoreChange);
      };
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
};

export { useMediaQuery };
