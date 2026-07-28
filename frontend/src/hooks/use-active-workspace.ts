import { useAuthStore } from "@/stores/auth.store";

/**
 * Resolves the workspace the user is currently acting in.
 *
 * Prefers the explicitly selected workspace, then the personal one, then the
 * first available — so it always returns a valid workspace as long as the user
 * has any, even if the stored id is stale.
 */
export const useActiveWorkspace = () => {
  const workspaces = useAuthStore((state) => state.user?.workspaces);
  const activeWorkspaceId = useAuthStore((state) => state.activeWorkspaceId);

  const list = workspaces ?? [];

  return (
    list.find((workspace) => workspace.id === activeWorkspaceId) ??
    list.find((workspace) => workspace.isPersonal) ??
    list[0]
  );
};
