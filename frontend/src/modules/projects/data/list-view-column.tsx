import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ColumnDef } from "@tanstack/react-table";

const status = {
  on_hold: "On Hold",
  in_progress: "In Progress",
  done: "Done",
  todo: "To Do",
};

const statusBadge = {
  on_hold: "bg-yellow-500/10 border-yellow-500/80 text-yellow-500/80",
  in_progress: "bg-blue-500/10 border-blue-500/80 text-blue-500/80",
  done: "bg-green-500/10 border-green-500/80 text-green-500/80",
  todo: "bg-red-500/10 text-red-500/60 border-red-500/60",
};

export const ListViewColumn: ColumnDef<any>[] = [
  {
    accessorKey: "title",
    header: "Task",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const currentStatus = row.original.status as keyof typeof status;
      return (
        <Badge
          variant="outline"
          className={cn(`capitalize ${statusBadge[currentStatus]}`)}
        >
          {status[currentStatus]}
        </Badge>
      );
    },
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => {
      const priority = row.original.priority;
      return (
        <p
          className={cn("capitalize", {
            "text-red-500": priority === "high",
            "text-yellow-400 dark:text-yellow-500": priority === "medium",
            "text-green-500": priority === "low",
          })}
        >
          {row.original.priority}
        </p>
      );
    },
  },
  {
    accessorKey: "dueDate",
    header: "Due Date",
  },
  {
    accessorKey: "assignee",
    header: "Assignee",
  },
  {
    accessorKey: "time_tracked",
    header: () => <p className="text-center">Time tracker</p>,
    cell: ({ row }) => {
      const timeTracked = row.original.time_tracked;
      return timeTracked ? (
        <p>{timeTracked}</p>
      ) : (
        <p className="text-muted-foreground text-center">_</p>
      );
    },
  },
];
