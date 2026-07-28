import SideBar from "../navigation/dashboard-side-bar";
import TopNavigation from "../navigation/dashboard-top-nav";
import { Navigate, Outlet } from "react-router";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "../ui/sidebar";
import { useAuthStore } from "@/stores/auth.store";

const DashboardLayout = () => {
  const { user } = useAuthStore();

  if (!user) {
    return <Navigate to="/auth/sign-in" replace />;
  }

  return (
    <SidebarProvider className="">
      <SideBar />
      <SidebarInset className="shadow-none! border-none">
        <header className="bg-sidebar rounded-md py-2 shadow-sm shadow-gray-200/60 dark:shadow-neutral-800/80 shrink-0 flex items-center md:items-center sticky top-0 z-50 px-5">
          <SidebarTrigger />
          <TopNavigation />
        </header>
        <section className="flex-1 bg-sidebar shadow-sm shadow-gray-200 dark:shadow-none rounded-md mt-3 overflow-y-auto p-4 md:px-5 md:py-4">
          <Outlet />
        </section>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;
