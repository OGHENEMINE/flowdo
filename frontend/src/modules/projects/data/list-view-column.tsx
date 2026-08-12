import { ReusableBadge } from "@/components/reusable-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Task } from "@/services/task/task.type";
import type { ColumnDef } from "@tanstack/react-table";
import { DueDateCell } from "./due-date-cell";
import { MoreVertical } from "lucide-react";
// Maximize3, not Eye. An eye means *watch / subscribe* in this product category
// (Jira watchers, GitHub watch) and *show-hide* everywhere else; the item opens
// the task's detail view, which is an expand. Same idea the projects table's
// View item already renders with Lucide's Fullscreen.
import { Maximize3, Trash } from "iconsax-reactjs";

// timeSpent is stored as whole seconds. Rendered as h/m so a long-running task
// doesn't read as a five-digit number.
const formatTimeSpent = (seconds: number) => {
  if (!seconds) return null;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours && minutes) return `${hours}h ${minutes}m`;
  if (hours) return `${hours}h`;
  return `${minutes}m`;
};

/**
 * A factory rather than a constant array: the actions column has to call back
 * into the page that owns the task modal, and a module-level array has nowhere
 * to get that from.
 */
export const listViewColumns = ({
  onViewTask,
}: {
  onViewTask: (task: Task) => void;
}): ColumnDef<Task>[] => [
  {
    accessorKey: "title",
    header: "Task",
    cell: ({ row }) => {
      return <p className="first-letter:uppercase">{row.original.title}</p>;
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <ReusableBadge
        status={row.original.status}
        badgeClassName="rounded-md py-1 pr-2.5"
      />
    ),
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => {
      const priority = row.original.priority;
      if (!priority) return <p className="text-muted-foreground">—</p>;
      return (
        <p
          className={cn("capitalize", {
            "text-red-700 dark:text-red-300": priority === "urgent",
            "text-orange-700 dark:text-orange-300": priority === "high",
            "text-yellow-700 dark:text-yellow-300": priority === "medium",
            "text-green-700 dark:text-green-300": priority === "low",
          })}
        >
          {priority}
        </p>
      );
    },
  },
  {
    accessorKey: "dueDate",
    header: "Due Date",
    cell: ({ row }) => <DueDateCell value={row.original.dueDate} />,
  },
  {
    accessorKey: "assignee",
    header: "Assignee",
    cell: ({ row }) => {
      const assignee = row.original.assignee;
      return assignee ? (
        <p>{`${assignee.firstname} ${assignee.lastname}`}</p>
      ) : (
        <p className="text-muted-foreground">Unassigned</p>
      );
    },
  },
  {
    accessorKey: "timeSpent",
    header: () => <p className="text-center">Time tracker</p>,
    cell: ({ row }) => {
      const timeSpent = formatTimeSpent(row.original.timeSpent);
      return timeSpent ? (
        <p>{timeSpent}</p>
      ) : (
        <p className="text-muted-foreground text-center">_</p>
      );
    },
  },
  {
    id: "action",
    size: 20,
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="cursor-pointer"
            aria-label={`Open actions for ${row.original.title}`}
          >
            <MoreVertical className="text-muted-foreground" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            className="cursor-pointer"
            onSelect={() => onViewTask(row.original)}
          >
            <Maximize3 className="size-4" aria-hidden="true" />
            View
          </DropdownMenuItem>

          {/* Separated, because the item under it destroys the row. */}
          <DropdownMenuSeparator />

          {/* Inert for now, and knowingly so: the task API is GET, POST and
              PATCH only — there is no DELETE route to call. Same stub the
              kanban card's menu and the projects table already carry. */}
          <DropdownMenuItem className="cursor-pointer" variant="destructive">
            <Trash className="size-4" aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
