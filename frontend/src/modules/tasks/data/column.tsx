import { ReusableBadge } from '@/components/reusable-badge';
import { SortHeader } from '@/components/sort-header';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { DueDateCell } from '@/modules/projects/data/due-date-cell';
import type { Task } from '@/services/task/task.type';
import type { ColumnDef } from '@tanstack/react-table';
import { Maximize3, Trash } from 'iconsax-reactjs';
import { MoreVertical } from 'lucide-react';
import { Link } from 'react-router';

const formatTimeSpent = (seconds: number) => {
  if (!seconds) return null;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours && minutes) return `${hours}h ${minutes}m`;
  if (hours) return `${hours}h`;
  return `${minutes}m`;
};

/**
 * Columns for the workspace-wide tasks table.
 *
 * Deliberately its own definition rather than a reuse of the project detail's
 * `listViewColumns`: this table spans every project, so it carries a Project
 * column that would be dead weight on a page already scoped to one project.
 * The two are meant to look alike, not to be the same array.
 *
 * A factory rather than a constant, because the actions column has to call back
 * into the page that owns the task modal.
 */
export const taskColumns = ({
  onViewTask,
}: {
  onViewTask: (task: Task) => void;
}): ColumnDef<Task>[] => [
  {
    accessorKey: 'title',
    header: ({ column }) => <SortHeader column={column} title="Task" />,
    cell: ({ row }) => {
      return <p className="first-letter:uppercase">{row.original.title}</p>;
    },
  },
  {
    accessorKey: 'project.name',
    header: ({ column }) => <SortHeader column={column} title="Project" />,
    cell: ({ row }) => {
      const project = row.original.project;
      return project ? (
        <Link
          to={`/projects/${project.id}`}
          className="hover:text-primary truncate transition-all duration-100 ease-in-out hover:font-medium hover:underline hover:decoration-dotted hover:underline-offset-2"
          aria-label={`Open project ${project.name}`}
        >
          {project.name}
        </Link>
      ) : (
        <p className="text-muted-foreground">—</p>
      );
    },
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <SortHeader column={column} title="Status" />,
    cell: ({ row }) => (
      <ReusableBadge
        status={row.original.status}
        badgeClassName="rounded-md py-1 pr-2.5"
      />
    ),
  },
  {
    accessorKey: 'priority',
    header: ({ column }) => <SortHeader column={column} title="Priority" />,
    cell: ({ row }) => {
      const priority = row.original.priority;
      if (!priority) return <p className="text-muted-foreground">—</p>;
      return (
        <p
          className={cn('capitalize', {
            'text-red-700 dark:text-red-300': priority === 'urgent',
            'text-orange-700 dark:text-orange-300': priority === 'high',
            'text-yellow-700 dark:text-yellow-300': priority === 'medium',
            'text-green-700 dark:text-green-300': priority === 'low',
          })}
        >
          {priority}
        </p>
      );
    },
  },
  {
    accessorKey: 'dueDate',
    header: ({ column }) => <SortHeader column={column} title="Due date" />,
    cell: ({ row }) => <DueDateCell value={row.original.dueDate} />,
  },
  {
    accessorKey: 'assignee',
    header: ({ column }) => <SortHeader column={column} title="Assignee" />,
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
    accessorKey: 'timeSpent',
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
    id: 'action',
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
            <MoreVertical
              className="text-muted-foreground"
              aria-hidden="true"
            />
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
