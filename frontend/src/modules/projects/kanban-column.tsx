import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Task, TaskStatus } from "@/services/task/task.type";
import TasksCard from "./tasks-card";
import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Add } from "iconsax-reactjs";
import CreateTaskModal from "@/modules/tasks/modals/create-task";
import { useEffect, useState } from "react";
import { useParams } from "react-router";

/**
 * Keyed by status id, not by the display label. The colours used to be selected
 * with `column.title.toLowerCase() === "to do"`, so renaming a column in the UI
 * silently dropped its colour everywhere.
 *
 * Count text is -700/-300 rather than the -500/70 it was: measured against the
 * board, every count failed WCAG AA — On Hold read 1.59:1 in light mode, which
 * is effectively invisible. The tint stays on the pill, where it is decoration
 * rather than something to read.
 */
const COLUMN_ACCENT: Record<TaskStatus, { dot: string; count: string }> = {
  // Gray rather than the red this used to be: red is the app's urgent/overdue
  // signal (see the priority column), and spending it on the resting state that
  // holds the most cards both overstates "not started yet" and blunts red where
  // it does mean something. Matches ReusableBadge's `to_do`.
  to_do: {
    dot: "bg-gray-500",
    count: "bg-gray-500/10 text-gray-700 dark:text-gray-300",
  },
  in_progress: {
    dot: "bg-blue-500",
    count: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  // -800 rather than the -700 the other two use: amber and green are the
  // lightest hues at any given step, and both measured just under the 4.5:1
  // floor at -700 (4.45 and 4.38) over their own tint.
  on_hold: {
    dot: "bg-amber-500",
    count: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  done: {
    dot: "bg-green-600",
    count: "bg-green-600/10 text-green-800 dark:text-green-300",
  },
};

/**
 * Per column, not one shared string: an empty state should say why *this* place
 * is empty and what to do about it. To Do is the only column a task can be
 * created in, so it is the only one that points at the button; the rest explain
 * that they fill by dragging.
 */
const EMPTY_COPY: Record<TaskStatus, string> = {
  to_do: "No tasks yet. Add one to get started.",
  in_progress: "Nothing in progress. Drag a task here to pick it up.",
  on_hold: "Nothing on hold. Drag a task here to park it.",
  done: "Nothing finished yet. Drag a task here when it’s done.",
};

type Props = {
  tasks: Task[];
  column: {
    id: TaskStatus;
    title: string;
  };
  isLoading?: boolean;
  /** The column's server-side total, which can exceed the loaded page. */
  total?: number;
  /** Whether the column has a further page of cards to pull. */
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onLoadMore?: () => void;
  /**
   * The board's single scrollport. Every column pages against the same one now
   * that the four scroll together, so the root is owned above and passed down.
   */
  scrollRoot?: HTMLElement | null;
  /**
   * Passed through to the cards. The detail modal is owned by the board, not by
   * a card — see the note in tasks-card.tsx.
   */
  onViewTask: (task: Task) => void;
};
const KanbanColumn = ({
  tasks,
  column,
  isLoading,
  total,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  scrollRoot,
  onViewTask,
}: Props) => {
  const { projectId } = useParams();
  const [createTaskModalOpen, setCreateTaskModalOpen] = useState(false);
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });
  // To Do only: CreateTaskPayload carries no status, so the API creates every
  // task as to_do. An add button under any other column would drop the card in
  // a different column than the one it was clicked under.
  const canAddHere = column.id === "to_do";
  const accent = COLUMN_ACCENT[column.id];

  // State, not a ref, so attaching the observer is driven by the node actually
  // mounting rather than by getting the render order right.
  //
  // With a ref this silently stopped working: the board keeps its own copy of
  // the tasks, so there is a render where the query has resolved (isLoading
  // false) but that copy is still empty — the column shows its empty state, the
  // list is unmounted, and the ref reads null. The list mounts on the *next*
  // render, which changes none of the effect's dependencies, so the observer was
  // never created and the column would not page. A callback ref re-runs the
  // effect when the node arrives.
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sentinel || !scrollRoot || !hasNextPage || !onLoadMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) onLoadMore();
      },
      { root: scrollRoot, rootMargin: "120px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [sentinel, scrollRoot, hasNextPage, isFetchingNextPage, onLoadMore]);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col rounded-lg p-2",
        "bg-board-column",
        "transition-colors duration-150",
        isOver && "bg-primary/5 ring-2 ring-inset ring-primary/40",
      )}
    >
      <div className="sticky top-0 z-10 -m-2 mb-0 flex h-10 items-center justify-between gap-2 rounded-t-lg bg-board-column p-2 pb-1">
        <h2 className="flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground">
          <span
            className={cn("size-2.5 shrink-0 rounded-full", accent.dot)}
            aria-hidden="true"
          />
          <span className="min-w-0 truncate">{column.title}</span>
        </h2>

        <div className="flex shrink-0 items-center gap-1">
          <p
            className={cn(
              "rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
              accent.count,
            )}
          >
            {total ?? tasks.length}
            <span className="sr-only"> tasks</span>
          </p>

          {canAddHere && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Add task"
              onClick={() => setCreateTaskModalOpen(true)}
              className="size-7 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <Add className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="mt-3 flex flex-col gap-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-md" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="mt-3 flex flex-1 flex-col items-center justify-start gap-3 rounded-md border border-dashed border-border px-3 py-6">
          <p className="text-pretty text-center text-xs leading-relaxed text-muted-foreground">
            {EMPTY_COPY[column.id]}
          </p>

          {canAddHere && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCreateTaskModalOpen(true)}
              className="cursor-pointer"
            >
              <Add className="size-4" aria-hidden="true" />
              Add your first task
            </Button>
          )}
        </div>
      ) : (
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="mt-3 flex flex-col gap-1">
            {tasks.map((task) => (
              <TasksCard key={task.id} task={task} onViewTask={onViewTask} />
            ))}

            {hasNextPage && (
              <div ref={setSentinel} aria-hidden="true">
                {isFetchingNextPage && (
                  <Skeleton className="h-14 w-full rounded-md" />
                )}
              </div>
            )}
          </div>
        </SortableContext>
      )}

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

export default KanbanColumn;
