import { DueDateCell } from './due-date-cell';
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
import type { Project } from '@/services/project/project.type';
import { calculateProgress } from '@/utils/calculate-progress';
import type { ColumnDef } from '@tanstack/react-table';
import { Archive, Edit3, Fullscreen, MoreVertical, Trash2 } from 'lucide-react';
import { Link } from 'react-router';

export const projectColumns = (isPersonal: boolean): ColumnDef<Project>[] => [
  {
    accessorKey: 'name',
    header: ({ column }) => <SortHeader column={column} title="Name" />,
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <SortHeader column={column} title="Status" />,
    cell: ({ row }) => {
      return (
        <ReusableBadge
          status={row.original.status || ''}
          badgeClassName="rounded-md! py-1 pr-2.5"
        />
      );
    },
  },
  {
    accessorKey: 'totalTasks',
    header: ({ column }) => <SortHeader column={column} title="Tasks" />,
  },
  {
    accessorKey: 'dueDate',
    header: ({ column }) => <SortHeader column={column} title="Due date" />,
    cell: ({ row }) => (
      <DueDateCell
        value={row.original.dueDate}
        className="text-sm font-medium"
      />
    ),
  },
  ...(!isPersonal
    ? [
        {
          accessorKey: 'members',
          enableSorting: false,
          header: ({ column }) => (
            <SortHeader column={column} title="Members" />
          ),
        } satisfies ColumnDef<Project>,
      ]
    : []),
  {
    id: 'progress',
    header: 'Progress',
    cell: ({ row }) => {
      const taskProgress = calculateProgress(
        row.original?.completedTasks,
        row.original?.totalTasks
      );
      return (
        <div className="flex items-center gap-3">
          <div className="bg-muted relative flex h-2 w-full items-center justify-center overflow-hidden rounded-sm">
            <div
              className="bg-primary absolute top-0 left-0 h-full transition-[width] duration-300 ease-in-out"
              style={{
                width: `${taskProgress}%`,
              }}
            />
          </div>
          <p className="text-foreground relative z-10 text-sm font-semibold">
            {Math.round(taskProgress)}%
          </p>
        </div>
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
            aria-label="Open project actions"
          >
            <MoreVertical
              className="text-muted-foreground"
              aria-hidden="true"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem asChild>
            <Link
              to={`/projects/${row.original.id}`}
              className="flex cursor-pointer items-center gap-2"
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
