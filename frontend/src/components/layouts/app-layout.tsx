import NuqProvider from '@/components/provider/nuq-provider';
import { Outlet } from 'react-router';

const AppLayout = () => {
  return (
    <NuqProvider>
      <Outlet />
    </NuqProvider>
  );
};

export default AppLayout;
