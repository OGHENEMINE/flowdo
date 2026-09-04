import SideBar from '../navigation/dashboard-side-bar';
import TopNavigation from '../navigation/dashboard-top-nav';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '../ui/sidebar';
import FlowdoLoader from '@/components/flowdo-loader';
import { useAuthHydrated } from '@/hooks/use-auth-hydrated';
import { useAuthStore } from '@/stores/auth.store';
import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';

const DashboardLayout = () => {
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthHydrated();
  const location = useLocation();

  if (!hydrated) {
    return <FlowdoLoader className="h-svh" />;
  }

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
      <Suspense fallback={<FlowdoLoader />}>
        <SideBar />
        <SidebarInset className="min-h-0 border-none shadow-none!">
          <header className="bg-sidebar sticky top-0 z-50 flex shrink-0 items-center gap-2 rounded-md px-2 py-2 shadow-sm shadow-gray-200/60 md:px-5 dark:shadow-neutral-800/80">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground size-10 shrink-0 rounded-lg [&_svg]:stroke-[1.8]" />
            <TopNavigation />
          </header>
          <section className="bg-sidebar mt-3 min-h-0 flex-1 overflow-y-auto rounded-md p-4 shadow-sm shadow-gray-200 md:px-5 md:py-4 dark:shadow-none">
            <Outlet />
          </section>
        </SidebarInset>
      </Suspense>
    </SidebarProvider>
  );
};

export default DashboardLayout;
