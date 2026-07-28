import type React from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { CloseCircle, Trash } from "iconsax-reactjs";
import { MoreVertical } from "lucide-react";

/**
 * A single non-destructive bulk action shown in the toolbar's actions
 * dropdown. These are mapped above the always-last destructive "Delete".
 */
export interface BulkSelectionAction {
  /** Text shown in the dropdown item. */
  label: string;
  /** Optional leading icon (e.g. an Iconsax icon element). */
  icon?: React.ReactNode;
  /** Called when the item is selected. */
  onClick: () => void;
  /** When true, the item is rendered disabled. */
  disabled?: boolean;
}

export interface BulkSelectionToolbarProps {
  /** Number of currently selected rows. The toolbar hides when this is 0. */
  selectedCount: number;
  /** Clears the current selection. */
  onClear: () => void;
  /** Extra bulk actions, mapped above the destructive Delete item. */
  actions?: BulkSelectionAction[];
  /** Handler for the built-in destructive Delete item (always last). */
  onDelete?: () => void;
  /** Label for the destructive Delete item. Defaults to "Delete all". */
  deleteLabel?: string;
  /** Visual variant for the Clear button. Defaults to "ghost". */
  clearVariant?: React.ComponentProps<typeof Button>["variant"];
  /** Extra classes for the toolbar container. */
  className?: string;
}

/**
 * Compact bulk-selection toolbar — "N selected · Clear · overflow (⋮)".
 *
 * Presentational and self-contained: it owns no selection state, so it can be
 * dropped anywhere (e.g. inline within a table's filter row). Renders nothing
 * when no rows are selected.
 */
export function BulkSelectionToolbar({
  selectedCount,
  onClear,
  actions = [],
  onDelete,
  deleteLabel = "Delete all",
  clearVariant = "ghost",
  className,
}: BulkSelectionToolbarProps) {
  if (selectedCount <= 0) return null;

  const hasMenu = actions.length > 0 || Boolean(onDelete);

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <span className="text-sm font-medium whitespace-nowrap">
        {`${selectedCount} ${selectedCount === 1 ? "row" : "rows"} selected`}
      </span>
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
      <Button
        type="button"
        variant={clearVariant}
        size="sm"
        onClick={onClear}
        className="gap-1.5 cursor-pointer text-muted-foreground hover:bg-primary/10 hover:text-primary"
      >
        <CloseCircle className="size-4" /> Clear
      </Button>
      {hasMenu && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Bulk actions"
              className="cursor-pointer text-muted-foreground hover:bg-primary/10 hover:text-primary"
            >
              <MoreVertical className="size-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-[250px] p-2" align="center">
            <DropdownMenuLabel className="text-muted-foreground text-sm font-normal">
              Bulk actions
            </DropdownMenuLabel>
            {actions.map((action) => (
              <DropdownMenuItem
                key={action.label}
                disabled={action.disabled}
                onSelect={action.onClick}
              >
                {action.icon}
                {action.label}
              </DropdownMenuItem>
            ))}
            {onDelete && (
              <>
                <DropdownMenuSeparator className="bg-muted" />
                <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                  <Trash className="size-4" />
                  {deleteLabel}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
