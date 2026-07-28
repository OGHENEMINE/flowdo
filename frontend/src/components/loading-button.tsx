import type { ComponentProps, ReactNode } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

type LoadingButtonProps = ComponentProps<typeof Button> & {
  isLoading?: boolean;
  loadingText?: ReactNode;
  icon?: ReactNode;
  loadingIcon?: ReactNode;
};

const LoadingButton = ({
  isLoading = false,
  loadingText,
  icon,
  loadingIcon = (
    <Loader2 size={16} aria-hidden="true" className="animate-spin" />
  ),
  disabled,
  children,
  ...props
}: LoadingButtonProps) => {
  return (
    <Button disabled={disabled || isLoading} {...props}>
      {isLoading ? loadingIcon : icon}
      {isLoading && loadingText ? loadingText : children}
    </Button>
  );
};

export default LoadingButton;
