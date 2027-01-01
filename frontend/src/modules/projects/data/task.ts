import type { TaskStatus } from '@/services/task/task.type';

/**
 * The board's columns, in the order they read left to right.
 *
 * The ids are the backend's TaskStatus values verbatim — they are sent as
 * `?status=` and matched against what each task carries. These used to be a
 * local set ("todo"), which no request could ever have matched.
 */
export const columns: { id: TaskStatus; title: string }[] = [
  { id: 'to_do', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'on_hold', title: 'On Hold' },
  { id: 'done', title: 'Done' },
];

/**
 * A status' display label, read from the board's own column titles so the table,
 * the board and the task modal cannot drift into three names for one status.
 */
export const statusLabel = (status: TaskStatus) =>
  columns.find((column) => column.id === status)?.title ?? status;
