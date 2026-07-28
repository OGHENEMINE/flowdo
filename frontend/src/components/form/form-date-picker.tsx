import { useState, type ReactNode } from "react";
import { type FieldError as RHFError } from "react-hook-form";
import { format } from "date-fns";
import type { Matcher } from "react-day-picker";
import { Calendar as CalendarIcon } from "iconsax-reactjs";

import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Calendar } from "../ui/calendar";
import { Field, FieldError, FieldLabel } from "../ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

interface FormDatePickerProps {
  label?: string;
  value?: Date;
  onChange: (date: Date | undefined) => void;
  icon?: ReactNode;
  showIcon?: boolean;
  placeholder?: string;
  /** date-fns format string used to render the selected date. */
  dateFormat?: string;
  required?: boolean;
  disabled?: boolean;
  error?: RHFError;
  id?: string;
  className?: string;
  /** dates before this are not selectable. */
  minDate?: Date;
  /** dates after this are not selectable. */
  maxDate?: Date;
}

const FormDatePicker = ({
  label,
  value,
  onChange,
  icon,
  showIcon = true,
  placeholder = "Pick a date",
  dateFormat = "LLL dd, y",
  required = false,
  disabled = false,
  error,
  id,
  className,
  minDate,
  maxDate,
}: FormDatePickerProps) => {
  const [open, setOpen] = useState(false);
  const isInvalid = !!error;

  const disabledDates: Matcher[] = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ];

  return (
    <Field className="gap-1!" data-invalid={isInvalid}>
      {label && (
        <FieldLabel
          htmlFor={id}
          className={cn("text-sm font-medium relative w-fit!", {
            "after:absolute after:content-['*'] after:-top-1 after:-right-2 after:text-red-500":
              required,
          })}
        >
          {label}
        </FieldLabel>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={isInvalid}
            className={cn(
              "w-full justify-start text-left font-normal bg-transparent dark:bg-input/30",
              !value && "text-muted-foreground",
              isInvalid && "border-destructive!",
              className,
            )}
          >
            {showIcon &&
              (icon ? (
                icon
              ) : (
                // -translate-y-px optically centres the bottom-weighted calendar
                // glyph against the text (both boxes are already centered).
                <CalendarIcon className="size-4 shrink-0 -translate-y-px" />
              ))}
            {value ? format(value, dateFormat) : <span>{placeholder}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value}
            onSelect={(date) => {
              onChange(date);
              setOpen(false);
            }}
            defaultMonth={value ?? minDate ?? maxDate}
            disabled={disabledDates.length ? disabledDates : undefined}
            startMonth={minDate}
            endMonth={maxDate}
            autoFocus
          />
        </PopoverContent>
      </Popover>

      {isInvalid && <FieldError errors={[error]} />}
    </Field>
  );
};

export default FormDatePicker;
