import CreateWorkspaceModal from './create-workspace-modal';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserAvatar } from '@/components/user-avatar';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { cn } from '@/lib/utils';
import { useLogout } from '@/services/auth/auth.query';
import { useAuthStore } from '@/stores/auth.store';
import { toastError } from '@/utils/toast-error';
import { fullNameOf } from '@/utils/user-name';
// Lucide throughout, matching the bar this menu hangs off — the two Iconsax
// icons that used to sit here were the last mixed-family pair on the surface.
import { ArrowLeftRight, Check, ChevronDown, LogOut, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';

const ACTION_ITEM =
  'h-9 px-2 cursor-pointer focus:bg-primary/10 dark:focus:bg-primary/30';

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
    }))
  );
  const workspaces = user?.workspaces ?? [];
  const activeWorkspace = useActiveWorkspace();

  const { mutate: logout, isPending: isLoggingOut } = useLogout({
    onSettled: () => {
      clearAuth();
      toast.success('Logged out');
      navigate('/auth/sign-in');
    },
    onError: (error) => {
      toastError(error);
    },
  });

  const fullName = fullNameOf(user?.firstname, user?.lastname) || 'N/A User';

  return (
    <>
      <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            aria-label="Account menu"
            className="h-10 cursor-pointer gap-2 rounded-lg"
          >
            <UserAvatar name={fullName} className="size-7" />
            <div className="hidden max-w-40 min-w-0 text-left sm:block">
              <p className="truncate text-sm leading-tight font-medium">
                {fullName}
              </p>
              <p className="text-muted-foreground truncate text-xs leading-tight first-letter:uppercase">
                {activeWorkspace?.name}
              </p>
            </div>
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.8}
              className="text-muted-foreground size-4 transition-transform duration-200 ease-out motion-reduce:transition-none [[data-state=open]>&]:rotate-180"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="bg-card! border-border w-64 rounded-lg p-2"
        >
          <DropdownMenuItem
            asChild
            className="bg-muted/60 focus:bg-muted h-auto cursor-pointer flex-col items-center gap-0 rounded-lg px-2 py-3"
          >
            <Link to="/settings">
              <UserAvatar name={fullName} className="mb-2 size-10" />
              <span className="text-sm leading-tight font-medium">
                {fullName}
              </span>
              <span
                title={user?.email}
                className="text-muted-foreground max-w-full truncate text-xs leading-tight"
              >
                {user?.email}
              </span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger
              className={cn(
                ACTION_ITEM,
                'data-[state=open]:bg-primary/10 dark:data-[state=open]:bg-primary/30 gap-2'
              )}
              indicator={
                <ChevronDown
                  strokeWidth={1.8}
                  className="text-muted-foreground ml-auto size-4 transform-gpu transition-transform duration-200 ease-out will-change-transform motion-reduce:transition-none [[data-state=open]>&]:rotate-180"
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
            <DropdownMenuSubContent className="bg-card! border-border w-56 rounded-lg p-2">
              <DropdownMenuItem
                className={cn(ACTION_ITEM, 'justify-start gap-2')}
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
                  className={cn(ACTION_ITEM, 'justify-between')}
                  onClick={() => {
                    setActiveWorkspaceId(workspace.id);
                    setUserMenuOpen(false);
                  }}
                >
                  <span className="inline-block truncate text-sm first-letter:uppercase">
                    {workspace.name}
                  </span>
                  {workspace.id === activeWorkspace?.id && (
                    <Check
                      className="text-primary size-4"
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
            className="h-9 cursor-pointer gap-2 px-2"
            onClick={() => logout()}
          >
            <LogOut className="size-4" strokeWidth={1.8} aria-hidden="true" />
            {isLoggingOut ? 'Logging out…' : 'Log out'}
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
