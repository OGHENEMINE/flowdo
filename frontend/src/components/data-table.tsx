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
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";
import React, { useEffect, useMemo, type JSX } from "react";
import Paginator from "./paginator";
import EmptyState from "./empty-state";
import { Portal } from "./react-portal";

/**
 * Selection state handed to a `filterElement` render function so consumers can
 * place their own selection UI (e.g. a bulk-actions toolbar) inline within the
 * filter row while the DataTable keeps owning the selection state.
 */
export interface DataTableSelectionContext<T> {
  /** The currently selected rows' original data. */
  selectedRows: T[];
  /** Convenience count of selected rows. */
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
  pageSize = 10,
  pageSizeOptions = [5, 10, 20, 50, 100],
  onPageSizeChange,
  isLoading,
  loadingComponent,
  emptyStateImage,
  emptyStateTitle,
  emptyStateSubtitle,
  usePortalForPaginator = true,
  onSortingChange,
  onRowClick,
  enableRowSelection = false,
  onSelectedRowsChange,
  getRowId,
}: DataTableProps<T>): JSX.Element {
  const [sorting, setSorting] = React.useState<SortingState>(initialSorting);
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>(initialColumnVisibility);
  const [rowSelection, setRowSelection] = React.useState({});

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
    onSortingChange: handleSortingChange,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,

    state: {
      sorting,
      columnVisibility,
      rowSelection,
    },
  });

  const selectedRows = enableRowSelection
    ? table.getSelectedRowModel().rows.map((row) => row.original)
    : [];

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

  return (
    <div className="w-full">
      {filterElement && (
        <div className="mb-4">
          {typeof filterElement === "function"
            ? filterElement({
                selectedRows,
                selectedCount: selectedRows.length,
                clearSelection,
              })
            : filterElement}
        </div>
      )}
      <div className={`rounded-md`}>
        {/* Desktop Table */}
        <div className="hidden md:block">
          <Table>
            <TableHeader className="[&_tr]:border-none!">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      className={cn(
                        "h-11 bg-muted font-normal! text-muted-foreground first:rounded-l-md last:rounded-r-md first:pl-4 last:pr-4",
                        // Shrink the selection column to just fit the checkbox
                        // (plus its padding) instead of taking an equal share.
                        header.column.id === "select" && "w-0",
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
                    onClick={() => onRowClick?.(row.original)}
                    className={cn(
                      "border-b border-border/60 transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
                      onRowClick && "cursor-pointer",
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          "py-3 first:pl-4 last:pr-4",
                          cell.column.id === "select" && "w-0",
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
                    "bg-card rounded-md border p-4 shadow-sm transition-colors hover:bg-muted/60",
                    onRowClick && "hover:cursor-pointer",
                  )}
                  onClick={() => onRowClick?.(row.original)}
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
          <Portal wrapperId="paginator">
            <div className="relative flex items-center justify-center space-x-4 py-4">
              {/*<div className="text-muted-foreground absolute left-0 flex-1 text-sm">*/}
              {/*  Page {currentPage} of {totalPages}*/}
              {/*</div>*/}
              <Paginator
                currentPage={currentPage!}
                totalPages={totalPages!}
                onPageChange={onPageChange!}
                showPreviousNext={showPreviousNext!}
              />
              {onPageSizeChange && (
                <div className="flex items-center gap-2">
                  <Select
                    value={pageSize.toString()}
                    onValueChange={(value) => onPageSizeChange(Number(value))}
                  >
                    <SelectTrigger className="h-8 w-[100px]">
                      <SelectValue placeholder="Rows per page" />
                    </SelectTrigger>
                    <SelectContent>
                      {pageSizeOptions.map((option) => (
                        <SelectItem key={option} value={option.toString()}>
                          {option} rows
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </Portal>
        ) : (
          <div className="mt-2 relative flex items-center justify-between space-x-4 py-4">
            <div className="text-muted-foreground left-0 hidden flex-1 text-sm whitespace-nowrap md:flex">
              Page {currentPage} of {totalPages}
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
        ))}
    </div>
  );
}
