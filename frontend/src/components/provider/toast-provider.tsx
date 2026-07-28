import { useTheme } from "@/hooks/use-theme";
import { Toaster } from "../ui/sonner";

const ToastProvider = () => {
  const { theme } = useTheme();

  return <Toaster theme={theme} position="top-right" richColors />;
};

export default ToastProvider;
