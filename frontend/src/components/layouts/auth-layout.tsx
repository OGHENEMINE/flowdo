import { getRedirectUrl } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { Navigate, Outlet } from "react-router";

const AuthLayout = () => {
  // ✅ Check for the accessToken instead of user.id
  const { user } = useAuthStore();
  const prevUrl = getRedirectUrl();

  // ✅ Synchronous check: Do this BEFORE returning the UI
  if (user?.id) {
    // 'replace' prevents the user from hitting the back button to return to the login screen
    return <Navigate to={prevUrl || "/"} replace />;
  }

  return (
    <div className="relative flex items-center justify-center h-dvh overflow-hidden max-sm:p-4">
      <Outlet />
    </div>
  );
};

export default AuthLayout;
