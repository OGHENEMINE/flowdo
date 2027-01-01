import QueryProvider from './components/provider/query-provider.tsx';
import ToastProvider from './components/provider/toast-provider.tsx';
import { TooltipProvider } from './components/ui/tooltip.tsx';
import './index.css';
import { router } from './routes/index.tsx';
import { ThemeProvider } from '@/components/provider/theme-provider';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryProvider>
      <ThemeProvider defaultTheme="dark" storageKey="flowdo-ui-theme">
        <TooltipProvider>
          <RouterProvider router={router} />
          <ToastProvider />
        </TooltipProvider>
      </ThemeProvider>
    </QueryProvider>
  </StrictMode>
);
