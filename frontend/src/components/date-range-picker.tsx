import * as React from "react";
import { addDays, format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "./ui/button";

// onChange is omitted from the div attributes before being redeclared: the DOM
// one is a FormEventHandler, and leaving it in intersects the two into a
// handler that satisfies neither.
type DatePickerWithRangeProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange"
> & {
  /** Supply with `onChange` to drive the picker from outside. */
  value?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  /** Which edge of the trigger the popover lines up with. */
  align?: "start" | "center" | "end";
  /** Months shown side by side. One fits a narrow popover; two ease long ranges. */
  numberOfMonths?: number;
};

export function DatePickerWithRange({
  className,
  value,
  onChange,
  align = "start",
  numberOfMonths = 2,
  ...props
}: DatePickerWithRangeProps) {
  // Uncontrolled by default so the existing call sites keep working; `value`
  // takes over the moment a caller passes one.
  const [internalDate, setInternalDate] = React.useState<DateRange | undefined>(
    {
      from: new Date(2022, 0, 20),
      to: addDays(new Date(2022, 0, 20), 20),
    },
  );

  const isControlled = value !== undefined || onChange !== undefined;
  const date = isControlled ? value : internalDate;

  const handleSelect = (next: DateRange | undefined) => {
    if (!isControlled) setInternalDate(next);
    onChange?.(next);
  };

  return (
    <div className={cn("grid gap-1", className)} {...props}>
      <Popover>
        <PopoverTrigger asChild className="gap-0.5">
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-fit text-muted-foreground border-slate-100/70 dark:border-neutral-800 py-2! justify-start text-left font-medium text-xs",
              !date && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="mr-1 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align={align}>
          <Calendar
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={handleSelect}
            numberOfMonths={numberOfMonths}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
