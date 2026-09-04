import FlowdoLoader from '@/components/flowdo-loader';
import { useAuthHydrated } from '@/hooks/use-auth-hydrated';
import { resolvePostLoginRedirect } from '@/lib/post-login-redirect';
import { useAuthStore } from '@/stores/auth.store';
import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';

const AuthLayout = () => {
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthHydrated();
  const location = useLocation();
  const { from } = (location.state ?? {}) as { from?: string };

  if (!hydrated) {
    return <FlowdoLoader className="h-dvh" />;
  }

  if (user?.id) {
    return <Navigate to={resolvePostLoginRedirect(from)} replace />;
  }

  return (
    <div className="relative flex h-dvh items-center justify-center overflow-hidden max-sm:p-4">
      <Suspense fallback={<FlowdoLoader />}>
        <Outlet />
      </Suspense>
    </div>
  );
};

export default AuthLayout;
