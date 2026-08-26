import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { SortingState } from '@tanstack/react-table';
import { ArrowDown, ArrowSwapVertical, ArrowUp } from 'iconsax-reactjs';
import { CheckIcon, CircleX } from 'lucide-react';

export interface SortMenuField {
  /** Must match the table column's id, so the two controls drive one state. */
  id: string;
  label: string;
}

export interface SortMenuProps {
  fields: SortMenuField[];
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  className?: string;
}

const active = 'bg-primary/10 font-medium text-primary';

/**
 * The mobile counterpart to SortHeader.
 *
 * The card list has no column headers to click, and repeating a sort button as
 * every card's field label is noise — so the whole control collapses into one
 * toolbar button: pick the field on the left, the direction on the right.
 *
 * Deliberately stateless. The applied sort *is* the selection, so there is no
 * pending state to reconcile: tapping a field re-sorts on it keeping the
 * current direction, and tapping a direction re-sorts the selected field.
 */
export function SortMenu({
  fields,
  sorting,
  onSortingChange,
  className,
}: SortMenuProps) {
  const applied = sorting[0];
  const selectedId = applied?.id ?? fields[0]?.id;
  // The applied sort is spelled out on the closed chip rather than implied by a
  // tint: colour alone can't say *which* field the list is ordered by, and the
  // card list has no column headers to read it off.
  const appliedField = fields.find((field) => field.id === applied?.id);
  const DirectionIcon = applied?.desc ? ArrowDown : ArrowUp;

  return (
    <Popover>
      {/* One chip, two targets. The border and tint live on this wrapper and
          both buttons are transparent, so there is no seam between them — and
          no <button> nested inside another, which clearing on the trigger
          itself would have required. */}
      <div
        data-slot="sort-menu-chip"
        className={cn(
          'inline-flex h-9 items-center rounded-md border text-sm transition-colors',
          applied
            ? 'border-primary bg-primary/10 text-primary'
            : 'border-input text-muted-foreground',
          className
        )}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            data-slot="sort-menu-trigger"
            aria-label={
              applied
                ? `Sorted by ${appliedField?.label}, ${
                    applied.desc ? 'descending' : 'ascending'
                  }. Change sorting`
                : 'Sort projects'
            }
            className={cn(
              'flex h-full cursor-pointer items-center gap-2 rounded-l-md px-3 whitespace-nowrap transition-colors',
              'focus-visible:ring-primary/30 focus-visible:ring-2 focus-visible:outline-none',
              applied ? 'hover:bg-primary/15' : 'hover:bg-muted'
            )}
          >
            {applied ? (
              <>
                {appliedField?.label}
                <DirectionIcon className="size-4 shrink-0" aria-hidden="true" />
              </>
            ) : (
              <>
                <ArrowSwapVertical
                  className="size-4 shrink-0"
                  aria-hidden="true"
                />
                Sort
              </>
            )}
          </button>
        </PopoverTrigger>

        {applied && (
          <>
            <span aria-hidden="true" className="bg-primary/30 h-5 w-px" />
            <button
              type="button"
              data-slot="sort-menu-clear"
              onClick={() => onSortingChange([])}
              aria-label="Clear sorting"
              className="hover:bg-primary/15 focus-visible:ring-primary/30 relative flex h-full cursor-pointer items-center rounded-r-md px-3 transition-colors after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] focus-visible:ring-2 focus-visible:outline-none"
            >
              <CircleX className="size-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <PopoverContent
        align="start"
        className="flex min-h-[13rem] w-[min(calc(100vw-2rem),400px)] flex-col overflow-hidden p-0"
      >
        <div className="divide-border flex flex-1 divide-x">
          <div data-slot="sort-menu-fields" className="w-2/5 p-4">
            {fields.map((field) => (
              <button
                key={field.id}
                type="button"
                data-slot="sort-menu-field"
                aria-pressed={applied?.id === field.id}
                onClick={() =>
                  onSortingChange(
                    applied?.id === field.id
                      ? []
                      : [{ id: field.id, desc: applied?.desc ?? false }]
                  )
                }
                className={cn(
                  'hover:bg-muted text-muted-foreground flex w-full cursor-pointer items-center justify-between rounded-sm px-1.5 py-2 text-left text-xs transition-colors',
                  applied?.id === field.id && active
                )}
              >
                {field.label}
                {applied?.id === field?.id && (
                  <CircleX className="size-4" aria-hidden="true" />
                )}
              </button>
            ))}
          </div>

          <div data-slot="sort-menu-orders" className="relative w-3/5 p-4">
            {[
              { desc: false, label: 'Ascending', Icon: ArrowUp },
              { desc: true, label: 'Descending', Icon: ArrowDown },
            ].map(({ desc, label, Icon }) => (
              <button
                key={label}
                type="button"
                data-slot="sort-menu-order"
                aria-pressed={applied?.desc === desc}
                onClick={() =>
                  selectedId && onSortingChange([{ id: selectedId, desc }])
                }
                className={cn(
                  'hover:bg-muted text-muted-foreground flex w-full cursor-pointer items-center gap-1 rounded-sm px-1.5 py-2 text-left text-xs transition-colors',
                  applied?.desc === desc && active
                )}
              >
                {/* Derived, never self-held: the mark follows the applied
                    sort, so choosing an order drives the box rather than the
                    box keeping a second copy of the state.

                    A span, not <Checkbox>: Radix's root is a <button> and this
                    sits inside one. aria-hidden too — the wrapping button's
                    aria-pressed already announces the state, and a second
                    control here would just be noise to a screen reader. The
                    classes mirror ui/checkbox.tsx so the two stay identical. */}
                <span
                  aria-hidden="true"
                  data-slot="sort-menu-order-box"
                  data-state={
                    applied?.desc === desc ? 'checked' : 'unchecked'
                  }
                  className="border-input data-[state=checked]:border-primary data-[state=checked]:bg-primary grid size-4 shrink-0 place-content-center rounded-[4px] border shadow-xs transition-colors"
                >
                  {applied?.desc === desc && (
                    <CheckIcon className="size-3.5 text-white" />
                  )}
                </span>
                <div className="flex items-center justify-start gap-2">
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  {label}
                </div>
              </button>
            ))}
            <div className="border-border absolute bottom-0 left-0 flex w-full items-center justify-end border-t p-4">
              <PopoverClose asChild>
                <Button variant="outline" className="cursor-pointer">
                  Cancel
                </Button>
              </PopoverClose>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
