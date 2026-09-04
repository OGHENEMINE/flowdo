import FlowdoLoader from '@/components/flowdo-loader';
import NuqProvider from '@/components/provider/nuq-provider';
import { Suspense } from 'react';
import { Outlet } from 'react-router';

const AppLayout = () => {
  return (
    <NuqProvider>
      <Suspense fallback={<FlowdoLoader className="h-dvh" />}>
        <Outlet />
      </Suspense>
    </NuqProvider>
  );
};

export default AppLayout;
