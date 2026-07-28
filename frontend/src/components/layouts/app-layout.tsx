import { Outlet } from 'react-router'
import NuqProvider from '@/components/provider/nuq-provider'

const AppLayout = () => {
  return (
    <NuqProvider>
      <Outlet/>
    </NuqProvider>
  )
}

export default AppLayout
