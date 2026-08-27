/**
 * Where to send a user after they sign in.
 *
 * Two things bounce a user to sign-in, and they need different transports:
 *
 *  - The route guard in `dashboard-layout.tsx` redirects client-side, so it can
 *    hand the path over in router state.
 *  - A session that dies mid-use is caught in `lib/axios.ts`, which *reloads the
 *    document*. Router state does not survive that, so the path goes through
 *    sessionStorage instead.
 *
 * `document.referrer` used to play this role, and that is exactly what broke:
 * after a session-expiry redirect the referrer IS /auth/sign-in, so AuthLayout
 * redirected sign-in to itself and rendered <Navigate> forever instead of
 * <Outlet/> — a blank page stuck on /auth/sign-in.
 */
const STORAGE_KEY = 'flowdo-post-login-redirect';

/**
 * A landing path must be in-app and must never be an auth route. `//host` is
 * rejected because the browser reads it as a different origin.
 */
const isLandingPath = (path: unknown): path is string =>
  typeof path === 'string' &&
  path.startsWith('/') &&
  !path.startsWith('//') &&
  !path.startsWith('/auth');

/** Called just before a session-expiry reload, with the path to come back to. */
export const rememberPostLoginRedirect = (path: string): void => {
  if (!isLandingPath(path)) return;
  sessionStorage.setItem(STORAGE_KEY, path);
};

/**
 * Resolve where sign-in should land. `preferred` is the router-state path from
 * the guard, which is fresher than anything stored.
 *
 * Read-only on purpose: AuthLayout calls this during render, and StrictMode
 * renders twice — consuming the stored value here would make the second render
 * disagree with the first.
 */
export const resolvePostLoginRedirect = (preferred?: unknown): string => {
  if (isLandingPath(preferred)) return preferred;

  const stored = sessionStorage.getItem(STORAGE_KEY);
  return isLandingPath(stored) ? stored : '/';
};

/** Dropped on logout, so a deliberate sign-out lands on the default route. */
export const clearPostLoginRedirect = (): void => {
  sessionStorage.removeItem(STORAGE_KEY);
};
