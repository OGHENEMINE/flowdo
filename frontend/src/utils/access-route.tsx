import type { ReactNode } from "react";

interface AccessRouteProps {
  allowedRoles?: string[];
  requiredPermissions?: string[];
  children: ReactNode;
}

export const AccessRoute = ({
  // allowedRoles,
  // requiredPermissions,
  children,
}: AccessRouteProps) => {
  return children;
};
