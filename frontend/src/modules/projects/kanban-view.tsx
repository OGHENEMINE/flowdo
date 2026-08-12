import { useActiveWorkspace } from "@/hooks/use-active-workspace";
import { TASK_ENDPOINT } from "@/services/task/task.endpoint";
import {
  useFetchTaskBoardColumn,
  useUpdateTask,
} from "@/services/task/task.query";
import type { Task, TaskStatus } from "@/services/task/task.type";
import { positionForDrop, resolveDropIndex } from "@/utils/board-position";
import { toastError } from "@/utils/toast-error";
import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { restrictToFirstScrollableAncestor } from "@dnd-kit/modifiers";
import { useQueryClient } from "@tanstack/react-query";
import { ScrollArea } from "@/components/ui/scroll-area";
import { parseAsString, useQueryState } from "nuqs";
import { useMemo, useRef, useState } from "react";
import { useParams } from "react-router";
import { columns } from "./data/task";
import KanbanColumn from "./kanban-column";
import TaskDetailModal from "../tasks/modals/task-detail";

/** A card's dragged-to slot, held locally until the server confirms it. */
type PendingMove = { status: TaskStatus; position: number };

/** Where a card sat before the drag started, so it can be put back. */
type DragOrigin = PendingMove & { id: string };

const KanbanView = () => {
  const { projectId } = useParams();
  const queryClient = useQueryClient();
  const activeWorkspace = useActiveWorkspace();
  const workspaceId = activeWorkspace?.id ?? "";
  // Same URL param the header writes and the list view reads, so a term typed on
  // either view filters the board too. Changing it gives every column query a new
  // key, which restarts the board's cursor paging against the filtered set — no
  // manual page reset needed, unlike the list view's offset pager.
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const scope = { projectId, search: search || undefined };

  const toDo = useFetchTaskBoardColumn(workspaceId, "to_do", scope);
  const inProgress = useFetchTaskBoardColumn(workspaceId, "in_progress", scope);
  const onHold = useFetchTaskBoardColumn(workspaceId, "on_hold", scope);
  const done = useFetchTaskBoardColumn(workspaceId, "done", scope);

  const byStatus = useMemo(
    () =>
      ({
        to_do: toDo,
        in_progress: inProgress,
        on_hold: onHold,
        done,
      }) as const,
    [toDo, inProgress, onHold, done],
  );

  const serverTasks = useMemo(
    () =>
      // Keyed on `.data`, not on the query objects: those take a new identity
      // every time isFetching toggles, which would rebuild this on each fetch
      // transition. React Query's structural sharing keeps `.data` referentially
      // stable across refetches that changed nothing.
      [toDo.data, inProgress.data, onHold.data, done.data].flatMap(
        (data) => data?.pages.flatMap((page) => page.tasks) ?? [],
      ),
    [toDo.data, done.data, inProgress.data, onHold.data],
  );

  // A drag has to move the card before the server has confirmed it. Only that
  // delta is local state — the board itself is derived, so there is nothing to
  // keep in sync and no effect to do the syncing.
  const [pendingMoves, setPendingMoves] = useState<Record<string, PendingMove>>(
    {},
  );

  const tasks = useMemo(() => {
    // Deduped by id: a card can sit in two column caches at once, because the
    // column it left is refetched separately from the one it arrived in and
    // either can land first. Without this the card renders twice mid-move.
    const byId = new Map<string, Task>();
    for (const task of serverTasks) byId.set(task.id, task);

    return [...byId.values()].map((task) => {
      const move = pendingMoves[task.id];
      if (!move) return task;

      // The override lasts exactly as long as the server disagrees, rather than
      // until some moment we have to pick correctly. Dropping it on a timer is
      // what made a card snap back: whichever refetch was cancelled by the next
      // drag left its column holding pre-move rows.
      const confirmed =
        task.status === move.status && task.position === move.position;
      return confirmed ? task : { ...task, ...move };
    });
  }, [serverTasks, pendingMoves]);

  /** Forget a move: the card falls back to whatever the server says. */
  const clearMove = (taskId: string) =>
    setPendingMoves((current) => {
      // Same object when there is nothing to drop, so this cannot cause a render
      // on a drag that never moved anything.
      if (!(taskId in current)) return current;
      const next = { ...current };
      delete next[taskId];
      return next;
    });

  const stageMove = (taskId: string, move: PendingMove) =>
    setPendingMoves((current) => ({ ...current, [taskId]: move }));

  // Held in state, not a ref: the columns take it as the root for their paging
  // observers, and they have to re-run that effect once it actually exists.
  const [boardViewport, setBoardViewport] = useState<HTMLDivElement | null>(
    null,
  );

  // The board owns the open task, not the card that was clicked — same as the
  // list view holds it beside its table. A modal rendered from inside a card
  // sits under that card's dnd-kit listeners in the React tree, and portalled
  // events still propagate up it, so the drag sensor ate Close and Cancel.
  const [openedTask, setOpenedTask] = useState<Task | null>(null);

  const { mutate: patchTask } = useUpdateTask(workspaceId, {
    onMutate: () =>
      queryClient.cancelQueries({
        queryKey: TASK_ENDPOINT.FETCH_TASKS.QUERY_KEY(workspaceId),
      }),
  });

  const groupedTasks = useMemo(
    () =>
      columns.reduce(
        (acc, column) => {
          acc[column.id] = tasks
            .filter((task) => task.status === column.id)
            // Descending, matching the board query's ORDER BY.
            .sort((a, b) => b.position - a.position);
          return acc;
        },
        {} as Record<TaskStatus, Task[]>,
      ),
    [tasks],
  );

  // Captured at drag start, before onDragOver has moved anything: every later
  // decision compares against where the card actually came from, not against a
  // local copy the preview has already edited.
  const dragOrigin = useRef<DragOrigin | null>(null);

  // Every column a burst of drags has touched, and how many of those drags are
  // still unanswered. Each mutation's onMutate cancels the board's in-flight
  // fetches, so a refetch can be killed by the next drag — the set is only
  // emptied once nothing is in flight, which makes the next settle retry it.
  const touchedStatuses = useRef(new Set<TaskStatus>());
  const movesInFlight = useRef(0);

  const restore = (origin: DragOrigin | null) => {
    if (!origin) return;
    // Only the dragged card, rather than resyncing the whole board — another
    // card's move may still be in flight and is not this drag's to undo. Nothing
    // has been persisted at this point, so dropping the move is the undo.
    clearMove(origin.id);
  };

  const resolveColumn = (id: string): TaskStatus | undefined => {
    const column = columns.find((c) => c.id === id);
    if (column) return column.id;
    return tasks.find((task) => task.id === id)?.status;
  };

  /** Where a card would land, given the column state currently on screen. */
  const planDrop = (activeId: string, overId: string) => {
    // `over` is either another card or the column itself, which is what makes
    // dropping into an empty column work.
    const targetStatus = resolveColumn(overId);
    if (!targetStatus) return null;

    const column = groupedTasks[targetStatus] ?? [];
    const index = resolveDropIndex(column, activeId, overId);
    // Excluding the dragged card, so it is never its own neighbour when the
    // midpoint is taken.
    const destination = column.filter((task) => task.id !== activeId);

    return { targetStatus, position: positionForDrop(destination, index) };
  };

  const commitDrop = (activeId: string, overId: string) => {
    const origin = dragOrigin.current;
    if (!origin) return;

    // Released over the card being dragged, having never left its column: the
    // gesture moved nothing. Without this the card is absent from `destination`,
    // so there is no slot to match and it would be appended to the bottom.
    if (activeId === overId && resolveColumn(overId) === origin.status) return;

    const plan = planDrop(activeId, overId);
    if (!plan) return;

    const { targetStatus, position } = plan;
    if (targetStatus === origin.status && position === origin.position) return;

    // Staged rather than written into the rows: those objects come out of the
    // React Query cache, so assigning in place would rewrite cached rows and
    // leave the column counts disagreeing with what is on screen.
    stageMove(activeId, { status: targetStatus, position });
    touchedStatuses.current.add(origin.status).add(targetStatus);
    movesInFlight.current += 1;

    patchTask(
      // Only the two fields a drag actually changes. Everything else stays
      // absent, which the backend reads as "leave alone".
      { taskId: activeId, payload: { status: targetStatus, position } },
      {
        onError: (error) => {
          toastError(error);
          restore(origin);
        },
        onSettled: () => {
          movesInFlight.current -= 1;

          // Every column the burst touched, not the whole board. Invalidating by
          // workspace prefix refetches all four — and every first page also runs
          // a COUNT for the column badge, so those extra queries are for columns
          // no drag could have changed. A reorder within one column collapses to
          // a single refetch.
          const affected = [...touchedStatuses.current];

          // Only forgotten once nothing is in flight. A drag still running is
          // about to cancel the refetch below, and whichever move settles last
          // has to know these columns are still dirty — otherwise the column the
          // card came from keeps its pre-move rows and the card turns up back in
          // it, looking like the move was refused.
          if (movesInFlight.current === 0) touchedStatuses.current.clear();

          affected.forEach((status) =>
            queryClient.invalidateQueries({
              queryKey: TASK_ENDPOINT.FETCH_TASKS.QUERY_KEY(workspaceId, {
                ...scope,
                view: "kanban",
                status,
              }),
            }),
          );
        },
      },
    );
  };

  const onDragStart = (event: DragStartEvent) => {
    const task = tasks.find((item) => item.id === event.active.id);
    dragOrigin.current = task
      ? { id: task.id, status: task.status, position: task.position }
      : null;

    // Overrides the server has caught up with are already inert above, but they
    // are dropped here so the map cannot grow for the life of the board — and so
    // a finished move can never pin a card that has since moved elsewhere.
    setPendingMoves((current) => {
      const unconfirmed = Object.entries(current).filter(([id, move]) => {
        const server = serverTasks.find((row) => row.id === id);
        return (
          !server ||
          server.status !== move.status ||
          server.position !== move.position
        );
      });

      return unconfirmed.length === Object.keys(current).length
        ? current
        : Object.fromEntries(unconfirmed);
    });
  };

  // Cross-column preview only, and local: it runs continuously while the pointer
  // moves, so persisting here would fire a PATCH per frame. onDragEnd commits.
  //
  // Movement *within* a column needs nothing here — SortableContext animates
  // that itself, and onDragEnd reads the final target.
  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeId = String(active.id);
    const activeTask = tasks.find((task) => task.id === activeId);
    if (!activeTask) return;

    const plan = planDrop(activeId, String(over.id));
    if (!plan || plan.targetStatus === activeTask.status) return;

    // The position moves with the status. Carrying the old one across would sort
    // the card by a value that belongs to the column it just left, so the same
    // drop previewed at the top, middle or bottom depending only on where the
    // card used to sit — and then committed somewhere else again.
    stageMove(activeId, { status: plan.targetStatus, position: plan.position });
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    // Dropped outside every column. onDragOver may already have moved the card
    // on screen, so this has to put it back rather than just decline to save.
    if (!over) restore(dragOrigin.current);
    else commitDrop(String(active.id), String(over.id));
    dragOrigin.current = null;
  };

  const onDragCancel = () => {
    restore(dragOrigin.current);
    dragOrigin.current = null;
  };

  return (
    <DndContext
      collisionDetection={closestCorners}
      // Clamps the drag to the board's scrollport — the ScrollArea viewport
      // below is the first scrollable ancestor, so a card stops at the edge of
      // the four columns. Without it dnd-kit happily translates the card past
      // the last column, which widens the scrollport (measured 2073px against a
      // 977px viewport) and leaves the board scrollable sideways over nothing.
      //
      // Not `restrictToParentElement`: a card's parent is its own column, so
      // that would trap it there and break every cross-column drag.
      modifiers={[restrictToFirstScrollableAncestor]}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDragCancel={onDragCancel}
    >
      {/* One scrollport for the whole board rather than one per column. The
          column headers are sticky against it, so all four card lists scroll
          together underneath a fixed row of headers — and a card can run the
          full width of its column, because the scrollbar is out here rather than
          inside each one.

          items-start is deliberately absent: the grid stretches every column to
          the tallest, so the four wells stay equal height instead of ending
          ragged wherever their cards happen to run out. */}
      <ScrollArea
        viewportRef={setBoardViewport}
        className="h-full min-h-0 [&>[data-slot=scroll-area-viewport]>div]:h-full"
      >
        <div className="grid h-full grid-cols-4 gap-4">
          {columns.map((column) => {
            const query = byStatus[column.id];

            return (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={groupedTasks[column.id] ?? []}
                isLoading={query.isLoading}
                // The column's own total, not the loaded length: only the pages
                // scrolled so far are on screen, so counting rows would
                // under-report a deep column. Read from the first page because
                // the backend sends the count once and null on every cursor
                // fetch after it — the client already holds the number.
                total={query.data?.pages[0]?.pagination.total ?? undefined}
                hasNextPage={query.hasNextPage}
                isFetchingNextPage={query.isFetchingNextPage}
                // Stable across renders, so the column's observer is not torn
                // down and rebuilt on every board update.
                onLoadMore={query.fetchNextPage}
                scrollRoot={boardViewport}
                onViewTask={setOpenedTask}
              />
            );
          })}
        </div>
      </ScrollArea>

      {/* Mounted only while a task is open, so its staged edits start from that
          task rather than from whatever was opened before it. */}
      {openedTask && (
        <TaskDetailModal
          open
          onOpenChange={(next) => !next && setOpenedTask(null)}
          task={openedTask}
        />
      )}
    </DndContext>
  );
};

export default KanbanView;
