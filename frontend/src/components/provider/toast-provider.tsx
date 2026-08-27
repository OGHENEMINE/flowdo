import { Toaster } from '../ui/sonner';
import { useTheme } from '@/hooks/use-theme';

const ToastProvider = () => {
  const { theme } = useTheme();

  return <Toaster theme={theme} position="top-right" richColors />;
};

export default ToastProvider;
