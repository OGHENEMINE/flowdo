import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Column } from "@tanstack/react-table";
import { ArrowDown, ArrowSwapVertical, ArrowUp } from "iconsax-reactjs";
import { createContext, use, type ReactNode } from "react";

/**
 * The three states a sortable column moves through, in click order. "none" is
 * TanStack's `false` — no sort of ours on this column, so the rows sit in
 * whatever order the API sent them.
 */
type SortState = "none" | "asc" | "desc";

const SORT_ICON = {
  none: ArrowSwapVertical,
  asc: ArrowUp,
  desc: ArrowDown,
} as const;

const SORT_TOOLTIP = {
  none: "Sortable",
  asc: "In ascending order",
  desc: "In descending order",
} as const;

const SORT_LABEL = {
  none: "sortable",
  asc: "sorted ascending",
  desc: "sorted descending",
} as const;

const PlainHeaderContext = createContext(false);

/**
 * Renders any SortHeader inside it as plain text.
 *
 * The mobile card list reuses each column's header as that field's label, and a
 * sort button repeated down every card is noise — the toolbar's sort menu is
 * the mobile control. Wrapping is the only way to reach the header from
 * outside: it is rendered through `flexRender`, so the caller can't alter it.
 */
export const PlainHeaders = ({ children }: { children: ReactNode }) => (
  <PlainHeaderContext value={true}>{children}</PlainHeaderContext>
);

export interface SortHeaderProps<TData, TValue> {
  column: Column<TData, TValue>;
  title: string;
  className?: string;
}

/**
 * A table column header that sorts the column it is given.
 *
 * ```tsx
 * { accessorKey: "name", header: ({ column }) => <SortHeader column={column} title="Name" /> }
 * ```
 *
 * Clicking cycles ascending → descending → unsorted, and that third click is
 * the point: it clears this column out of the sorting state entirely rather
 * than flipping back to ascending, so the table returns to the order the rows
 * arrived in instead of stranding you in a sort you can only swap sides of.
 */
export function SortHeader<TData, TValue>({
  column,
  title,
  className,
}: SortHeaderProps<TData, TValue>) {
  const plain = use(PlainHeaderContext);

  if (plain || !column.getCanSort()) {
    return <span className={className}>{title}</span>;
  }

  const sorted = column.getIsSorted();
  const state: SortState = sorted === false ? "none" : sorted;
  const Icon = SORT_ICON[state];

  const toggle = () => {
    if (state === "none") column.toggleSorting(false);
    else if (state === "asc") column.toggleSorting(true);
    else column.clearSorting();
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          data-slot="sort-header"
          data-sort={state}
          onClick={toggle}
          aria-label={`${title}, ${SORT_LABEL[state]}`}
          className={cn(
            "flex cursor-pointer items-center gap-2 rounded-sm transition-colors",
            "hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
            state !== "none" && "text-foreground",
            className,
          )}
        >
          {title}
          <Icon className="size-4 shrink-0" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{SORT_TOOLTIP[state]}</TooltipContent>
    </Tooltip>
  );
}
