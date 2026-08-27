import { Button } from '../ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../ui/command';
import { Field, FieldLabel } from '../ui/field';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { cn } from '@/lib/utils';
import { Check, ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';

interface Option {
  label: string;
  value: string;
}

interface FormSelectProps {
  label: string;
  options: Option[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  type?: 'mini' | 'full';
  required?: boolean;
  className?: string;
}

const FormSelect = ({
  label,
  options,
  value,
  onValueChange,
  placeholder = 'Select an option',
  type = 'mini',
  required = false,
  className,
}: FormSelectProps) => {
  const [open, setOpen] = useState(false);

  const selectedOption = useMemo(() => {
    return options.find((option) => option.value === value);
  }, [options, value]);

  const renderMini = () => (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className={cn('w-full', className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const renderFull = () => (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'dark:bg-input/30 w-full justify-between bg-transparent font-normal',
            className
          )}
        >
          <span className={cn(!selectedOption && 'text-muted-foreground')}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0"
        align="start"
      >
        <Command>
          <CommandInput placeholder="Search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => {
                    onValueChange(option.value);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === option.value ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );

  return (
    // gap-1! to match form-input, form-textarea and form-date-picker. Without it
    // this fell back to the Field base gap-3, so a select placed beside any other
    // field in a row sat 8px lower than its neighbour.
    <Field className="gap-1!">
      <FieldLabel
        className={cn('relative text-sm font-medium', {
          "-right-2.5 after:absolute after:top-0! after:content-['*']":
            required,
        })}
      >
        {label}
      </FieldLabel>
      {type === 'mini' ? renderMini() : renderFull()}
    </Field>
  );
};

export default FormSelect;
