import { UserAvatar } from "@/components/user-avatar";
import { fullNameOf } from "@/utils/user-name";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useActiveWorkspace } from "@/hooks/use-active-workspace";
import { cn } from "@/lib/utils";
import { useLogout } from "@/services/auth/auth.query";
import { useAuthStore } from "@/stores/auth.store";
import { toastError } from "@/utils/toast-error";
// Lucide throughout, matching the bar this menu hangs off — the two Iconsax
// icons that used to sit here were the last mixed-family pair on the surface.
import { ArrowLeftRight, Check, ChevronDown, LogOut, Plus } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import CreateWorkspaceModal from "./create-workspace-modal";
import { useShallow } from "zustand/react/shallow";

const ACTION_ITEM =
  "h-9 px-2 cursor-pointer focus:bg-primary/10 dark:focus:bg-primary/30";

const UserMenu = () => {
  const [createWorkspaceModalOpen, setCreateWorkspaceModalOpen] =
    useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, setActiveWorkspaceId, clearAuth } = useAuthStore(
    useShallow((state) => ({
      user: state.user,
      setActiveWorkspaceId: state.setActiveWorkspaceId,
      clearAuth: state.clearAuth,
    })),
  );
  const workspaces = user?.workspaces ?? [];
  const activeWorkspace = useActiveWorkspace();

  const { mutate: logout, isPending: isLoggingOut } = useLogout({
    onSettled: () => {
      clearAuth();
      toast.success("Logged out");
      navigate("/auth/sign-in");
    },
    onError: (error) => {
      toastError(error);
    },
  });

  const fullName = fullNameOf(user?.firstname, user?.lastname) || "N/A User";

  return (
    <>
      <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            aria-label="Account menu"
            className="h-10 gap-2 rounded-lg cursor-pointer"
          >
            <UserAvatar name={fullName} className="size-7" />
            <div className="hidden sm:block min-w-0 max-w-40 text-left">
              <p className="truncate leading-tight text-sm font-medium">
                {fullName}
              </p>
              <p className="truncate text-xs leading-tight text-muted-foreground first-letter:uppercase">
                {activeWorkspace?.name}
              </p>
            </div>
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.8}
              className="size-4 text-muted-foreground transition-transform duration-200 ease-out motion-reduce:transition-none [[data-state=open]>&]:rotate-180"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-64 p-2 rounded-lg bg-card! border-border"
        >
          <DropdownMenuItem
            asChild
            className="h-auto flex-col items-center gap-0 rounded-lg bg-muted/60 px-2 py-3 cursor-pointer focus:bg-muted"
          >
            <Link to="/settings">
              <UserAvatar name={fullName} className="size-10 mb-2" />
              <span className="text-sm font-medium leading-tight">
                {fullName}
              </span>
              <span
                title={user?.email}
                className="max-w-full truncate text-xs leading-tight text-muted-foreground"
              >
                {user?.email}
              </span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger
              className={cn(
                ACTION_ITEM,
                "gap-2 data-[state=open]:bg-primary/10 dark:data-[state=open]:bg-primary/30",
              )}
              indicator={
                <ChevronDown
                  strokeWidth={1.8}
                  className="ml-auto size-4 text-muted-foreground transition-transform duration-200 ease-out transform-gpu will-change-transform motion-reduce:transition-none [[data-state=open]>&]:rotate-180"
                />
              }
            >
              <ArrowLeftRight
                className="size-4"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span className="truncate text-sm">Switch workspace</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-56 p-2 rounded-lg bg-card! border-border">
              <DropdownMenuItem
                className={cn(ACTION_ITEM, "justify-start gap-2")}
                onClick={() => {
                  setCreateWorkspaceModalOpen(true);
                  setUserMenuOpen(false);
                }}
              >
                <Plus className="size-4" strokeWidth={1.8} aria-hidden="true" />
                Create workspace
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-1" />
              {workspaces.map((workspace) => (
                <DropdownMenuItem
                  key={workspace.id}
                  className={cn(ACTION_ITEM, "justify-between")}
                  onClick={() => {
                    setActiveWorkspaceId(workspace.id);
                    setUserMenuOpen(false);
                  }}
                >
                  <span className="truncate first-letter:uppercase inline-block text-sm">
                    {workspace.name}
                  </span>
                  {workspace.id === activeWorkspace?.id && (
                    <Check
                      className="size-4 text-primary"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuSeparator className="my-1" />

          <DropdownMenuItem
            variant="destructive"
            disabled={isLoggingOut}
            className="h-9 gap-2 px-2 cursor-pointer"
            onClick={() => logout()}
          >
            <LogOut className="size-4" strokeWidth={1.8} aria-hidden="true" />
            {isLoggingOut ? "Logging out…" : "Log out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CreateWorkspaceModal
        open={createWorkspaceModalOpen}
        onOpenChange={setCreateWorkspaceModalOpen}
      />
    </>
  );
};

export default UserMenu;
