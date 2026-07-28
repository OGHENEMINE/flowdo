import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useActiveWorkspace } from "@/hooks/use-active-workspace";
import { useAuthStore } from "@/stores/auth.store";
import { Check, ChevronDown, Plus } from "lucide-react";
import { useState } from "react";
import CreateWorkspaceModal from "./create-workspace-modal";

const SwitchWorkspace = () => {
  const [createWorkspaceModalOpen, setCreateWorkspaceModalOpen] =
    useState(false);
  const [workspacePopoverOpen, setWorkspacePopoverOpen] = useState(false);
  const { user, setActiveWorkspaceId } = useAuthStore();
  const workspaces = user?.workspaces ?? [];

  const activeWorkspace = useActiveWorkspace();

  return (
    <>
      <DropdownMenu
        open={workspacePopoverOpen}
        onOpenChange={setWorkspacePopoverOpen}
      >
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            className="h-auto gap-2 rounded-md p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Avatar className="size-8">
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="hidden sm:block text-left">
              <p className="flex items-center gap-2 leading-tight text-sm font-medium">
                {user?.firstname || user?.lastname
                  ? `${user?.firstname} ${user?.lastname}`
                  : "N/A User"}
              </p>
              <p className="text-xs text-muted-foreground first-letter:uppercase">
                {activeWorkspace?.name}
              </p>
            </div>
            <ChevronDown
              className={cn(
                "size-4 text-muted-foreground transition-transform duration-200 ease-out transform-gpu will-change-transform motion-reduce:transition-none",
                {
                  "rotate-180": workspacePopoverOpen,
                },
              )}
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="center"
          className="w-64 p-2 bg-card! border-slate-200/70 dark:border-neutral-800"
        >
          <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
            Switch workspace
          </div>
          {workspaces.map((workspace) => (
            <DropdownMenuItem
              key={workspace.id}
              className="h-9 justify-between px-2 cursor-pointer"
              onClick={() => {
                setActiveWorkspaceId(workspace.id);
                setWorkspacePopoverOpen(false);
              }}
            >
              <span className="truncate text-sm">{workspace.name}</span>
              {workspace.id === activeWorkspace?.id && (
                <Check className="size-4 text-primary" />
              )}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator className="my-1" />
          <DropdownMenuItem
            className="h-9 justify-start gap-2 px-2 cursor-pointer"
            onClick={() => {
              setCreateWorkspaceModalOpen(true);
              setWorkspacePopoverOpen(false);
            }}
          >
            <Plus className="size-4" />
            Create workspace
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

export default SwitchWorkspace;
