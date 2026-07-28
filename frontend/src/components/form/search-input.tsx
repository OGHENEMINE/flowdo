import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";
import React, {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type Ref,
} from "react";
import { useDebounce } from "use-debounce";

import { Label } from "../ui/label";

function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): Ref<T> {
  return (value: T) => {
    refs.forEach((ref) => {
      if (typeof ref === "function") {
        ref(value);
      } else if (ref != null) {
        (ref as React.MutableRefObject<T | null>).current = value;
      }
    });
  };
}

interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  showClearButton?: boolean;
  containerClassName?: string;
  debounceMs?: number;
  isLoading?: boolean;
  label?: string;
  showLabel?: boolean;
  ref?: Ref<HTMLInputElement>;
}

const SearchInput = ({
  value,
  defaultValue,
  onValueChange,
  onChange,
  placeholder = "Search...",
  showClearButton = true,
  className = "",
  containerClassName = "",
  debounceMs = 300,
  isLoading = false,
  label = "Search",
  showLabel = false,
  ref,
  ...props
}: SearchInputProps) => {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(
    defaultValue || "",
  );
  const internalRef = useRef<HTMLInputElement>(null);

  const currentValue = isControlled ? value : uncontrolledValue;
  const [debouncedValue] = useDebounce(currentValue, debounceMs);

  useEffect(() => {
    onValueChange?.(debouncedValue);
  }, [debouncedValue, onValueChange]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (!isControlled) {
      setUncontrolledValue(newValue);
    }
    onChange?.(e);
  };

  const handleClear = () => {
    if (!isControlled) {
      setUncontrolledValue("");
    }
    onValueChange?.("");
    internalRef.current?.focus();
  };

  const showClear =
    showClearButton && currentValue && currentValue.trim().length > 0;

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full bg-white dark:bg-neutral-800/45 px-3 py-2 w-full border border-slate-100/70 dark:border-neutral-800",
        containerClassName,
      )}
    >
      <Search className="size-4 text-muted-foreground flex-shrink-0" />
      <Label className={showLabel ? "" : "sr-only"}>{label}</Label>
      <input
        ref={mergeRefs(ref, internalRef)}
        type="text"
        value={currentValue}
        onChange={handleChange}
        placeholder={placeholder}
        className={`w-full border-none bg-transparent dark:placeholder:text-foreground text-sm outline-none ${className}`}
        {...props}
      />
      {isLoading && (
        <div className="flex-shrink-0">
          <div className="size-4 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
        </div>
      )}
      {showClear && !isLoading && (
        <button
          type="button"
          className="cursor-pointer flex-shrink-0 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-full p-0.5 transition-colors"
          onClick={handleClear}
          aria-label="Clear search"
        >
          <X className="size-4 text-muted-foreground" />
        </button>
      )}
    </div>
  );
};

export default SearchInput;
