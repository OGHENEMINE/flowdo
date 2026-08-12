import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
  type VisibilityState,
  type OnChangeFn,
  type RowSelectionState,
} from "@tanstack/react-table";
import React, { useEffect, useMemo, type JSX } from "react";
import Paginator from "./paginator";
import EmptyState from "./empty-state";
import { Portal } from "./react-portal";

const isCompactColumn = (columnId: string) =>
  columnId === "select" || columnId === "action" || columnId === "actions";

const INTERACTIVE_CHILD_SELECTOR =
  'button,a,input,select,textarea,[role="button"],[role="link"]';

function shouldIgnoreRowClick(target: HTMLElement, currentTarget: HTMLElement) {
  const interactiveAncestor = target.closest(INTERACTIVE_CHILD_SELECTOR);
  return interactiveAncestor != null && interactiveAncestor !== currentTarget;
}

/**
 * Selection state handed to a `filterElement` render function so consumers can
 * place their own selection UI (e.g. a bulk-actions toolbar) inline within the
 * filter row while the DataTable keeps owning the selection state.
 */
export interface DataTableSelectionContext<T> {
  /**
   * The selected rows' original data present on the current page. Rows selected
   * on other pages aren't included — the table only holds the current page's
   * data under server-side pagination.
   */
  selectedRows: T[];
  /**
   * Total number of selected rows across all pages. Counted from the selection
   * keys, so it doesn't drop when you page away from your selection and may
   * exceed `selectedRows.length` (which is limited to the current page).
   */
  selectedCount: number;
  /** Clears the current row selection. */
  clearSelection: () => void;
}

export interface DataTableProps<T extends object> {
  data: T[];
  columns: ColumnDef<T>[];
  onRowClick?: (row: T) => void;
  /**
   * Optional filtering UI rendered above the table. Either a node, or a render
   * function receiving the current selection state — use the function form to
   * place selection UI (e.g. a bulk-actions toolbar) inline within the filter
   * row. Filtering itself is assumed to be handled server-side (via API calls).
   */
  filterElement?:
    | React.ReactNode
    | ((selection: DataTableSelectionContext<T>) => React.ReactNode);
  initialSorting?: SortingState;
  initialColumnVisibility?: VisibilityState;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  showPreviousNext?: boolean;
  showPagination?: boolean;
  /**
   * Total number of items across every page, used for the "1 - 10 of 95"
   * range label. Required for server-side pagination, where `data` only holds
   * the current page's rows. Falls back to `data.length` when omitted.
   */
  totalItems?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  isLoading?: boolean;
  /**
   * Custom component to display when the table is in loading state.
   * If not provided, default skeleton loaders will be used.
   */
  loadingComponent?: React.ReactNode;
  emptyStateImage?: string;
  emptyStateTitle?: string;
  emptyStateSubtitle?: string;
  /**
   * Controls whether to use a portal for the paginator.
   * When true, the paginator is rendered outside the table's DOM hierarchy.
   * Default is true for backward compatibility.
   */
  usePortalForPaginator?: boolean;
  /**
   * Bound the table to the height of its parent and scroll the rows *inside*
   * it, instead of growing and letting the whole page scroll. The column header
   * sticks to the top of that scrollport and the paginator stays pinned below
   * it, so both stay on screen however far you scroll.
   *
   * Off by default — most pages want a table that grows. Turning it on requires
   * the parent to have a real height (an `h-full` / `min-h-0` chain up to a
   * fixed-height shell), or `flex-1` resolves to the content height and nothing
   * scrolls.
   */
  fillHeight?: boolean;
  /**
   * Callback function to handle sorting changes.
   * Used for server-side sorting.
   */
  onSortingChange?: (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState),
  ) => void;
  /**
   * When true, a checkbox column is prepended to the table for bulk row
   * selection (with a "select all" checkbox in the header).
   */
  enableRowSelection?: boolean;
  /**
   * Called with the currently selected rows' original data whenever the
   * selection changes. Only relevant when `enableRowSelection` is true.
   */
  onSelectedRowsChange?: (selectedRows: T[]) => void;
  /**
   * Returns a stable unique id for a row. Recommended when row selection is
   * enabled so that selection stays correct after rows are added/removed
   * (e.g. bulk delete). Defaults to the row index when not provided.
   */
  getRowId?: (row: T) => string;
  /**
   * Controlled row-selection state. Omit to let the table own selection
   * internally (the default — existing callers are unchanged). Pass this with
   * `onRowSelectionChange` to lift selection to a parent, e.g. to render bulk
   * selection UI in a sibling outside this table's subtree.
   */
  rowSelection?: RowSelectionState;
  /** Change handler for a controlled `rowSelection`. */
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
}

/**
 * Renders a data table with optional filtering, sorting, and pagination features.
 *
 * @template T - The type of data objects in the table.
 * @param {T[]} data - The array of data objects to display in the table.
 * @param {ColumnDef<T>[]} columns - The column definitions for the table.
 * @param {React.ReactNode} [filterElement] - Optional UI element for filtering data, rendered above the table.
 * @param {SortingState} [initialSorting=[]] - Initial sorting state of the table.
 * @param {VisibilityState} [initialColumnVisibility={}] - Initial visibility state of the table columns.
 * @param {number} currentPage - The current page number for pagination.
 * @param {number} totalPages - The total number of pages available.
 * @param {(page: number) => void} onPageChange - Callback function to handle page changes.
 * @param {boolean} showPreviousNext - Flag to show or hide previous/next buttons in pagination.
 * @param {boolean} showPagination - Flag to show or hide pagination controls.
 * @param {boolean} isLoading - Flag indicating if the table is in a loading state.
 * @param {React.ReactNode} [loadingComponent] - Custom component to display when the table is in loading state.
 * @param {string} [emptyStateImage] - Image URL to display when the table is empty.
 * @param {string} [emptyStateTitle] - Title to display when the table is empty.
 * @param {string} [emptyStateSubtitle] - Subtitle to display when the table is empty.
 * @param {boolean} [usePortalForPaginator=true] - Flag to control whether to use a portal for the paginator.
 * @returns {JSX.Element} The rendered data table component.
 */
export function DataTable<T extends object>({
  data,
  columns,
  filterElement,
  initialSorting = [],
  initialColumnVisibility = {},
  currentPage,
  totalPages,
  onPageChange,
  showPreviousNext,
  showPagination,
  totalItems,
  pageSize = 10,
  pageSizeOptions = [5, 10, 20, 50, 100],
  onPageSizeChange,
  isLoading,
  loadingComponent,
  emptyStateImage,
  emptyStateTitle,
  emptyStateSubtitle,
  usePortalForPaginator = true,
  fillHeight = false,
  onSortingChange,
  onRowClick,
  enableRowSelection = false,
  onSelectedRowsChange,
  getRowId,
  rowSelection: controlledRowSelection,
  onRowSelectionChange: controlledOnRowSelectionChange,
}: DataTableProps<T>): JSX.Element {
  const [sorting, setSorting] = React.useState<SortingState>(initialSorting);
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>(initialColumnVisibility);
  const [internalRowSelection, setInternalRowSelection] =
    React.useState<RowSelectionState>({});
  // Controllable: when a parent passes `rowSelection` it owns the state (so it
  // can drive selection UI outside this table); otherwise the table owns it.
  const rowSelection = controlledRowSelection ?? internalRowSelection;
  const handleRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    const next = typeof updater === "function" ? updater(rowSelection) : updater;
    if (controlledRowSelection === undefined) setInternalRowSelection(next);
    controlledOnRowSelectionChange?.(next);
  };

  // Handle sorting changes
  const handleSortingChange = (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState),
  ) => {
    // Handle both direct values and updater functions
    const newSorting =
      typeof updaterOrValue === "function"
        ? updaterOrValue(sorting)
        : updaterOrValue;

    setSorting(newSorting);
    if (onSortingChange) {
      onSortingChange(newSorting);
    }
  };

  // Prepend a checkbox column for bulk selection when enabled.
  const tableColumns = useMemo<ColumnDef<T>[]>(() => {
    if (!enableRowSelection) return columns;

    const selectionColumn: ColumnDef<T> = {
      id: "select",
      enableSorting: false,
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all rows"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          onClick={(e) => e.stopPropagation()}
          aria-label="Select row"
        />
      ),
    };

    return [selectionColumn, ...columns];
  }, [enableRowSelection, columns]);

  const table = useReactTable({
    data,
    columns: tableColumns,
    enableRowSelection,
    getRowId,
    // Pagination is owned by the caller (server-side): `data` is already just
    // the current page's rows, so the table must render it without slicing.
    manualPagination: true,
    onSortingChange: handleSortingChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: handleRowSelectionChange,

    state: {
      sorting,
      columnVisibility,
      rowSelection,
    },
  });

  const selectedRows = enableRowSelection
    ? table.getSelectedRowModel().rows.map((row) => row.original)
    : [];

  // Counted from the selection keys, not the current page's row model, so it
  // reflects the whole selection and doesn't drop to 0 when you page away from
  // the rows you selected.
  const selectedCount = enableRowSelection
    ? Object.values(rowSelection).filter(Boolean).length
    : 0;

  // Clears the internal row selection.
  const clearSelection = () => {
    table.resetRowSelection();
  };

  // Report selected rows' original data to the parent whenever the selection
  // or the underlying data changes (e.g. rows removed by a bulk action).
  useEffect(() => {
    if (!enableRowSelection || !onSelectedRowsChange) return;
    onSelectedRowsChange(
      table.getSelectedRowModel().rows.map((row) => row.original),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowSelection, enableRowSelection, data]);

  // "1 - 20 of 95". The end counts the rows actually rendered rather than
  // assuming `page * pageSize`, so a short page reports honestly: page 5 of 95
  // items at 20/page reads "81 - 95 of 95", not "81 - 100 of 95".
  const resolvedTotalItems = totalItems ?? data.length;
  const page = currentPage ?? 1;
  const hasRows = data.length > 0;
  const rangeStart = hasRows ? (page - 1) * pageSize + 1 : 0;
  const rangeEnd = hasRows
    ? Math.min(rangeStart + data.length - 1, resolvedTotalItems)
    : 0;

  // Defined once and rendered either into the `#paginator` portal or inline,
  // so the two placements can't drift apart.
  const paginationFooter = (
    <div
      className={cn(
        "relative flex items-center justify-between space-x-4 py-4",
        !usePortalForPaginator && "mt-2",
        // Pinned below the scrollport rather than scrolling away with the rows.
        fillHeight && "shrink-0",
      )}
    >
      <div className="text-muted-foreground hidden flex-1 text-sm whitespace-nowrap md:flex">
        {rangeStart} - {rangeEnd} of {resolvedTotalItems}
      </div>
      <Paginator
        currentPage={currentPage!}
        totalPages={totalPages!}
        onPageChange={onPageChange!}
        showPreviousNext={showPreviousNext!}
      />
      {onPageSizeChange && (
        <div className="text-muted-foreground hidden items-center gap-2 text-sm whitespace-nowrap md:flex">
          Rows per page:
          <Select
            value={pageSize.toString()}
            onValueChange={(value) => onPageSizeChange(Number(value))}
          >
            <SelectTrigger className="h-8 w-fit">
              <SelectValue placeholder="Rows per page" />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((option) => (
                <SelectItem key={option} value={option.toString()}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );

  return (
    <div
      className={cn(
        "w-full",
        // min-h-0 matters as much as h-full: a flex child's default min-height
        // is its content, so without it the table sizes to its rows and pushes
        // the page into a scrollbar instead of scrolling inside itself.
        fillHeight && "flex h-full min-h-0 flex-col",
      )}
    >
      {filterElement && (
        <div className={cn("mb-4", fillHeight && "shrink-0")}>
          {typeof filterElement === "function"
            ? filterElement({
                selectedRows,
                selectedCount,
                clearSelection,
              })
            : filterElement}
        </div>
      )}
      {/* The scrollport when fillHeight is on: it takes the leftover height and
          the rows scroll within it, leaving the filter row above and the
          paginator below it fixed. */}
      <div
        data-slot="table-scrollport"
        className={cn(
          "rounded-md",
          fillHeight && [
            "min-h-0 flex-1 overflow-auto",
            // Table renders its own `overflow-x-auto` container, which would
            // otherwise be the nearest scroll ancestor — the sticky header would
            // stick to *that* and scroll out of view with it. Flattening it
            // makes this element the only scrollport, so the header sticks here.
            // Horizontal overflow still works; it just happens one level up.
            "**:data-[slot=table-container]:overflow-visible",
          ],
        )}
      >
        {/* Desktop Table */}
        <div className="hidden md:block">
          <Table>
            <TableHeader
              className={cn(
                "[&_tr]:border-none!",
                // Sticks to the top of the scrollport above. The head cells
                // already carry an opaque bg-muted, which is what stops rows
                // showing through as they pass underneath.
                fillHeight && "sticky top-0 z-10",
              )}
            >
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      className={cn(
                        "h-11 bg-muted font-normal! text-muted-foreground first:rounded-l-md last:rounded-r-md first:pl-4 last:pr-4",
                        // Compact utility columns should only take the width
                        // required by their content instead of expanding.
                        isCompactColumn(header.column.id) && "w-0 whitespace-nowrap",
                      )}
                      key={header.id}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                loadingComponent ? (
                  loadingComponent
                ) : (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow
                      key={index}
                      className="border-b border-border/60 hover:bg-transparent"
                    >
                      {tableColumns.map((_, cellIndex) => (
                        <TableCell
                          key={cellIndex}
                          className="py-3 first:pl-4 last:pr-4"
                        >
                          <Skeleton className="h-5 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    onClick={
                      onRowClick
                        ? (e) => {
                            const target = e.target as HTMLElement;
                            if (
                              shouldIgnoreRowClick(
                                target,
                                e.currentTarget as HTMLElement,
                              )
                            )
                              return;
                            onRowClick(row.original);
                          }
                        : undefined
                    }
                    // No role/tabIndex/aria-label here on purpose. They used to
                    // make every clickable row a role="button" named "Open row",
                    // which costs a screen reader the whole table: rows stop
                    // being rows, cells lose their column headers, and five
                    // different rows announce the same name.
                    //
                    // Clicking the row stays a pointer convenience. The keyboard
                    // and assistive-tech path is the actions menu inside the
                    // row, which is a real button with a name of its own.
                    className={cn(
                      "border-b border-border/60 transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      onRowClick && "cursor-pointer",
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          "py-3 first:pl-4 last:pr-4",
                          isCompactColumn(cell.column.id) && "w-0 whitespace-nowrap",
                        )}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent!">
                  <TableCell
                    colSpan={tableColumns.length}
                    className="text-center"
                  >
                    <div className="flex h-full w-full items-center justify-center">
                      <EmptyState
                        animationData={emptyStateImage}
                        title={emptyStateTitle}
                        subtitle={emptyStateSubtitle}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile Card View */}
        <div className="space-y-4 md:hidden">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="rounded-md border p-4">
                <Skeleton className="mb-2 h-6 w-1/2" />
                <Skeleton className="mb-1 h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ))
          ) : table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => {
              const cells = row.getVisibleCells();
              const actionCell = cells.find(
                (cell) =>
                  cell.column.id === "action" || cell.column.id === "actions",
              );
              const dataCells = cells.filter((cell) => cell !== actionCell);

              return (
                <div
                  key={row.id}
                  className={cn(
                    "bg-card rounded-md border p-4 shadow-sm transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    onRowClick && "hover:cursor-pointer",
                  )}
                  onClick={
                    onRowClick
                      ? (e) => {
                          const target = e.target as HTMLElement;
                          if (
                            shouldIgnoreRowClick(
                              target,
                              e.currentTarget as HTMLElement,
                            )
                          )
                            return;
                          onRowClick(row.original);
                        }
                      : undefined
                  }
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          if (e.key !== "Enter" && e.key !== " ") return;
                          e.preventDefault();
                          onRowClick(row.original);
                        }
                      : undefined
                  }
                  role={onRowClick ? "button" : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-label={onRowClick ? "Open row" : undefined}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                >
                  <div className="flex flex-col gap-2">
                    {dataCells.map((cell) => {
                      // Get the corresponding header for this cell
                      const header = table
                        .getHeaderGroups()[0]
                        ?.headers.find((h) => h.column.id === cell.column.id);

                      return (
                        <div
                          key={cell.id}
                          className="flex items-center justify-between gap-4"
                        >
                          <span className="text-muted-foreground text-xs font-semibold">
                            {header && !header.isPlaceholder
                              ? flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )
                              : cell.column.id}
                          </span>
                          <div className="text-right">
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {actionCell && (
                    <div className="mt-3 flex justify-center border-t pt-3">
                      {flexRender(
                        actionCell.column.columnDef.cell,
                        actionCell.getContext(),
                      )}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="flex h-40 items-center justify-center">
              <EmptyState
                animationData={emptyStateImage}
                title={emptyStateTitle}
                subtitle={emptyStateSubtitle}
              />
            </div>
          )}
        </div>
      </div>

      {showPagination &&
        (usePortalForPaginator ? (
          <Portal wrapperId="paginator">{paginationFooter}</Portal>
        ) : (
          paginationFooter
        ))}
    </div>
  );
}
