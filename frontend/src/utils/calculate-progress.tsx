/**
 * Derives a project's completion percentage from its task rollups.
 *
 * Progress is not sent by the API — it is `completedTasks / totalTasks`,
 * derived wherever it is rendered (the projects table, the project detail
 * header). This keeps that one calculation in a single place.
 *
 * The result is returned unrounded so callers can use the precise value for
 * things like a progress bar's width, and round it themselves for a label:
 * `${Math.round(calculateProgress(done, total))}%`.
 *
 * @param completedTasks - Number of completed tasks. Missing/invalid counts as 0.
 * @param totalTasks - Total number of tasks. A project with no tasks is 0%.
 * @returns A number between 0 and 100.
 */
export const calculateProgress = (
  completedTasks?: number | null,
  totalTasks?: number | null
) => {
  const completed = Number(completedTasks) || 0;
  const total = Number(totalTasks) || 0;

  if (total <= 0) return 0;

  return Math.min(100, Math.max(0, (completed / total) * 100));
};
