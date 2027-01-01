// import type { ReactNode } from "react";
// import { Navigate } from "react-router";

// interface AccessRouteProps {
//   allowedRoles?: string[];
//   requiredPermissions?: PermissionName[];
//   children: ReactNode;
// }

// export const AccessRoute = ({
//   allowedRoles,
//   requiredPermissions,
//   children,
// }: AccessRouteProps) => {
//   const { role } = useAuthStore((state) => state.user as User);

//   const hasRole = !allowedRoles || allowedRoles.includes(role.roleId);
//   const hasPermissions =
//     Array.isArray(requiredPermissions) && requiredPermissions.length > 0
//       ? requiredPermissions.every((perm) =>
//           role.permissions.map((p) => p.name).includes(perm)
//         )
//       : false;

//   if (hasRole || hasPermissions) {
//     return <>{children}</>;
//   }

//   console.log('Access denied: ', allowedRoles, hasRole, role);

//   return <Navigate to="/unauthorized" replace />;
// }
