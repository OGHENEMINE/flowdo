import { resolvePostLoginRedirect } from "@/lib/post-login-redirect";
import { useAuthStore } from "@/stores/auth.store";
import { Navigate, Outlet, useLocation } from "react-router";

const AuthLayout = () => {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const { from } = (location.state ?? {}) as { from?: string };

  // ✅ Synchronous check: Do this BEFORE returning the UI
  if (user?.id) {
    // 'replace' prevents the user from hitting the back button to return to the login screen
    return <Navigate to={resolvePostLoginRedirect(from)} replace />;
  }

  return (
    <div className="relative flex items-center justify-center h-dvh overflow-hidden max-sm:p-4">
      <Outlet />
    </div>
  );
};

export default AuthLayout;
