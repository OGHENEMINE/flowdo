import { BulkSelectionToolbar } from '@/components/bulk-selection-toolbar';
import SearchInput from '@/components/form/search-input';
import { ReusableBadge } from '@/components/reusable-badge';
import { ReusableBreadcrumb } from '@/components/reusable-breadcrumb';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
// Restore alongside the commented-out date filter in the toolbar.
// import { DatePickerWithRange } from "@/components/date-range-picker";
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import ViewToggle from '@/modules/projects/view-toggle';
import CreateTaskModal from '@/modules/tasks/modals/create-task';
import { useFetchProjectDetail } from '@/services/project/project.query';
import { calculateProgress } from '@/utils/calculate-progress';
import { useDateFormatter } from '@/utils/format-date';
// ListFilter: restore alongside the commented-out Filter button.
import { Plus } from 'lucide-react';
import { parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs';
import { useState } from 'react';
import { useParams } from 'react-router';

const ProjectHeader = ({
  selectedCount,
  onClearSelection,
}: {
  selectedCount: number;
  onClearSelection: () => void;
}) => {
  const { projectId } = useParams();
  // Selection lives only on the list view; keep the toolbar out of the kanban
  // view, which shares this header.
  const [view] = useQueryState(
    'view',
    parseAsStringLiteral(['kanban', 'list'] as const).withDefault('kanban')
  );
  // Search lives in the URL so both the list and kanban tabs read the same term
  // and it survives a view switch. The box below writes it (debounced by
  // SearchInput); the two views read it and pass it to their task queries.
  const [search, setSearch] = useQueryState(
    'search',
    parseAsString.withDefault('')
  );
  const activeWorkspace = useActiveWorkspace();
  const formatDueDate = useDateFormatter();
  const [createTaskModalOpen, setCreateTaskModalOpen] = useState(false);
  // Gates the commented-out Filter button; restore together.
  // const isPersonal = activeWorkspace?.isPersonal ?? true;
  const { data: projectDetail, isLoading: isDetailLoading } =
    useFetchProjectDetail(activeWorkspace?.id || '', projectId || '');
  const taskProgress = calculateProgress(
    projectDetail?.completedTasks,
    projectDetail?.totalTasks
  );

  return (
    <div className="mb-3">
      {/* Project Header */}
      <div className="text-muted-foreground text-sm">
        {/* The page has no visible <h1> any more: the breadcrumb's current crumb
            already names the project, and printing the same name twice, 6px
            apart, was the redundancy this replaced. A document still needs a
            heading, so one is kept for assistive tech only — it is never
            painted, which is why it carries no text-* size class (page-design
            Rule 1's "an h1 with no size is a bug" is about *visible* titles). */}
        {projectDetail?.name && (
          <h1 className="sr-only">{projectDetail.name}</h1>
        )}

        <div className="flex items-center gap-3">
          <ReusableBreadcrumb
            className="min-w-0"
            crumbs={[
              { label: 'Projects', to: '/projects' },
              {
                label: isDetailLoading ? (
                  <Skeleton className="inline-block h-4 w-40 align-middle" />
                ) : (
                  projectDetail?.name
                ),
                currentPage: true,
              },
            ]}
          />
          {isDetailLoading ? (
            <Skeleton className="h-6.5 w-20 shrink-0 rounded-md" />
          ) : (
            <ReusableBadge
              status={projectDetail?.status || 'active'}
              badgeClassName="shrink-0 rounded-md! pr-2! py-1 [&>svg]:size-4!"
            />
          )}
        </div>

        {isDetailLoading ? (
          <>
            {/* Description placeholder */}
            <Skeleton className="mt-1.5 h-5 w-72 max-w-full" />
            {/* Task/due-date stats placeholder */}
            <Skeleton className="mt-2 h-4 w-80 max-w-full" />
          </>
        ) : (
          <>
            {/* Project Description */}
            {projectDetail?.description && (
              <p className="mt-1.5 line-clamp-2 text-sm">
                {projectDetail.description}
              </p>
            )}
            <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-medium tabular-nums">
              <span>
                <span className="text-foreground font-semibold">
                  {projectDetail?.totalTasks ?? 0}
                </span>{' '}
                Tasks
              </span>
              <span aria-hidden="true">•</span>
              <span>
                <span className="text-foreground font-semibold">
                  {projectDetail?.completedTasks ?? 0}
                </span>{' '}
                Completed
              </span>
              <span aria-hidden="true">•</span>
              <span>
                Due{' '}
                <span className="text-foreground font-semibold">
                  {projectDetail?.dueDate
                    ? formatDueDate(projectDetail.dueDate)
                    : '—'}
                </span>
              </span>
              <span aria-hidden="true">•</span>
              <span>
                <span className="text-foreground font-semibold">
                  {Math.round(taskProgress ?? 0)}%
                </span>{' '}
                Complete
              </span>
            </p>
          </>
        )}
      </div>

      <div className="mt-4 flex w-full items-center justify-between gap-3 max-sm:flex-col max-sm:items-stretch max-sm:gap-3">
        {/* Data-scoping controls */}
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          <SearchInput
            // Remounts per project so the box does not keep a previous project's
            // term when you navigate straight between two of them.
            key={projectId}
            placeholder="Search tasks…"
            containerClassName="w-full sm:w-[300px]"
            defaultValue={search}
            onValueChange={setSearch}
          />

          {view === 'list' && (
            <BulkSelectionToolbar
              selectedCount={selectedCount}
              onClear={onClearSelection}
            />
          )}

          {/* Not wired to the task query yet — restore once filtering exists.
          {!isPersonal && (
            <Button variant="outline" className="flex items-center gap-2">
              <ListFilter className="size-4" aria-hidden="true" />
              Filter
            </Button>
          )}
          */}
        </div>

        {/* View mode + primary action */}
        <div className="flex shrink-0 items-center gap-2 max-sm:justify-between md:gap-3">
          {/* Not wired to the task query yet — restore once date filtering exists.
          <DatePickerWithRange className="text-primary!" />
          */}
          <ViewToggle />
          <Button
            className="cursor-pointer text-white"
            onClick={() => setCreateTaskModalOpen(true)}
          >
            <Plus aria-hidden="true" />
            New task
          </Button>
        </div>
      </div>

      {createTaskModalOpen && (
        <CreateTaskModal
          open={createTaskModalOpen}
          onOpenChange={setCreateTaskModalOpen}
          projectId={projectId}
        />
      )}
    </div>
  );
};

export default ProjectHeader;
