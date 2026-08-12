import type { Task } from "@/services/task/task.type";

/**
 * The gap left above the first card and below the last one. Large enough that
 * repeated drops to either end keep producing distinct values for a long time.
 */
export const POSITION_STEP = 1000;

/**
 * Where a card dropped at `index` belongs, given the column it is landing in —
 * which must already exclude the card being moved, so it never counts as its
 * own neighbour.
 *
 * The list is ordered by descending position, so the card *above* holds the
 * larger value. Taking the midpoint is what keeps a drop to a single row update
 * rather than renumbering everything below the insert.
 *
 * Positions are free to go negative: only their order matters, never their sign.
 */
/**
 * Which slot a card dropped onto `overId` lands in, as an index into `column`
 * with the dragged card taken out — the array `positionForDrop` expects.
 *
 * `column` is the destination in render order (position descending), and still
 * holds the dragged card when the drop is within its own column.
 *
 * Dropping onto a card takes that card's slot and pushes it down — except when
 * the card is moving *down* its own column, where it has to land below the one
 * it was dropped on, because everything between the two already shifted up to
 * close the gap it left. dnd-kit's own multi-container example reaches the same
 * rule from the pointer's rect; the indices already say it, and they don't
 * depend on where a half-dragged card happened to be measured.
 *
 * Without it a downward drag commits a slot above where the sortable preview
 * showed it, and dropping onto the very next card does nothing at all.
 *
 * Releasing over the column rather than a card — which is how an empty column
 * gets its first card — appends.
 */
export const resolveDropIndex = (
  column: Task[],
  activeId: string,
  overId: string,
): number => {
  const destination = column.filter((task) => task.id !== activeId);
  const overIndex = destination.findIndex((task) => task.id === overId);

  if (overIndex === -1) return destination.length;

  const from = column.findIndex((task) => task.id === activeId);
  const to = column.findIndex((task) => task.id === overId);
  // from === -1 means the card is arriving from another column, so there is no
  // gap behind it and nothing shifted up.
  const movingDown = from !== -1 && from < to;

  return movingDown ? overIndex + 1 : overIndex;
};

export const positionForDrop = (column: Task[], index: number): number => {
  const above = column[index - 1];
  const below = column[index];

  // Empty column: seed from the clock, the same way a newly created task does.
  if (!above && !below) return Date.now();
  if (!above) return below.position + POSITION_STEP;
  if (!below) return above.position - POSITION_STEP;
  return (above.position + below.position) / 2;
};
