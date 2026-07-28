import { ReusableBadge } from "@/components/reusable-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ColumnDef } from "@tanstack/react-table";
import { TickCircle } from "iconsax-reactjs";
import {
  Archive,
  Edit3,
  Fullscreen,
  MoreVertical,
  Trash2
} from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

export const iconMap: Record<string, ReactNode> = {
  completed: <TickCircle variant="Bold" />,
};

export const projectColumns = (isPersonal: boolean): ColumnDef<any>[] => [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      return (
        <ReusableBadge
          status={row.original.status || ""}
          badgeClassName="rounded-md! py-1 pr-2.5 [&>svg]:size-4!"
          icon={
            row.original.status !== "active"
            ? iconMap[row.original.status.toLowerCase() || ""] : null
          }
        />
      );
    },
  },
  {
    accessorKey: "totalTasks",
    header: "Tasks",
  },
  {
    accessorKey: "dueDate",
    header: "Due date",
    // cell: ({row}) => (
    //   <div className="text-sm font-medium text-foreground">
    //     {row.original?.due || "No due date"}
    //   </div>
    // )
  },
  ...(!isPersonal ? [{ accessorKey: "members", header: "Members" }] : []),
  {
    id: "progress",
    header: "Progress",
    cell: ({ row }) => {
      const completedTasks = Number(row.original?.completedTasks || 0);
      const totalTasks = Number(row.original?.totalTasks || 0);
      const rawProgress =
        totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
      const taskProgress = Math.min(100, Math.max(0, rawProgress));
      return (
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center relative w-full h-2 bg-muted rounded-sm overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-primary transition-all duration-300 ease-in-out"
              style={{
                width: `${taskProgress}%`,
              }}
            />
          </div>
          <p className="relative z-10 text-sm font-semibold text-foreground">
            {Math.round(taskProgress)}%
          </p>
        </div>
      );
    },
  },
  {
    id: "action",
    size: 20,
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" aria-label="Open project actions">
            <MoreVertical className="text-muted-foreground" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem asChild>
            <Link
              to={`/projects/${row.original.id}`}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Fullscreen aria-hidden="true" />
              View
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer">
            <Edit3 aria-hidden="true" /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer">
            <Archive aria-hidden="true" /> Archive
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="cursor-pointer" variant="destructive">
            <Trash2 className="size-4 text-red-500" aria-hidden="true" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
