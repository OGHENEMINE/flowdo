import { useAuthStore } from '@/stores/auth.store';
import { useSyncExternalStore } from 'react';

/**
 * True once the auth store has finished reading persisted state out of
 * localStorage.
 *
 * That read is now asynchronous (see utils/encrypted-storage.ts), so persist
 * hydrates in a microtask instead of at store creation and `user` is still null
 * on the very first render. Anything that redirects on `!user` has to wait for
 * this, or reloading any dashboard route bounces a signed-in user to sign-in.
 *
 * zustand documents this as a useState + useEffect pair, but persist's
 * hydration flag is an external store like any other, and subscribing to it
 * through useSyncExternalStore avoids both the cascading render the effect
 * version causes and the read-before-subscribe race it has to work around.
 */
const subscribe = (onStoreChange: () => void) => {
  const unsubHydrate = useAuthStore.persist.onHydrate(onStoreChange);
  const unsubFinishHydration =
    useAuthStore.persist.onFinishHydration(onStoreChange);

  return () => {
    unsubHydrate();
    unsubFinishHydration();
  };
};

const getSnapshot = () => useAuthStore.persist.hasHydrated();

export const useAuthHydrated = () =>
  useSyncExternalStore(subscribe, getSnapshot);
