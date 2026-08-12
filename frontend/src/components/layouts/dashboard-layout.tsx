import SideBar from "../navigation/dashboard-side-bar";
import TopNavigation from "../navigation/dashboard-top-nav";
import { Navigate, Outlet, useLocation } from "react-router";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "../ui/sidebar";
import { useAuthStore } from "@/stores/auth.store";

const DashboardLayout = () => {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/auth/sign-in"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return (
    <SidebarProvider className="h-svh overflow-hidden">
      <SideBar />
      <SidebarInset className="shadow-none! border-none min-h-0">
        <header className="bg-sidebar rounded-md py-2 shadow-sm shadow-gray-200/60 dark:shadow-neutral-800/80 shrink-0 flex items-center gap-2 sticky top-0 z-50 px-2 md:px-5">
          <SidebarTrigger className="size-10 shrink-0 rounded-lg text-muted-foreground hover:text-foreground [&_svg]:stroke-[1.8]" />
          <TopNavigation />
        </header>
        <section className="flex-1 min-h-0 bg-sidebar shadow-sm shadow-gray-200 dark:shadow-none rounded-md mt-3 overflow-y-auto p-4 md:px-5 md:py-4">
          <Outlet />
        </section>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;
