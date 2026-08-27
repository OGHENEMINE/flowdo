import { Label } from '../ui/label';
import { cn } from '@/lib/utils';
import { Search, XIcon } from 'lucide-react';
import React, {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { useDebounce } from 'use-debounce';

function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): Ref<T> {
  return (value: T) => {
    refs.forEach((ref) => {
      if (typeof ref === 'function') {
        ref(value);
      } else if (ref != null) {
        (ref as React.MutableRefObject<T | null>).current = value;
      }
    });
  };
}

const isApplePlatform = () =>
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);

type ShortcutParts = {
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  key: string;
};

/**
 * Splits a combo like `"mod+shift+k"` into the modifier flags a KeyboardEvent
 * exposes. `mod` is the portable modifier — ⌘ on Apple hardware, Ctrl anywhere
 * else — so one declaration covers both platforms.
 */
const parseShortcut = (combo: string, apple: boolean): ShortcutParts | null => {
  const parts = combo
    .toLowerCase()
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  const key = parts.pop();
  if (!key) return null;

  const parsed: ShortcutParts = {
    ctrl: false,
    meta: false,
    alt: false,
    shift: false,
    key,
  };

  for (const part of parts) {
    switch (part) {
      case 'mod':
        if (apple) parsed.meta = true;
        else parsed.ctrl = true;
        break;
      case 'ctrl':
      case 'control':
        parsed.ctrl = true;
        break;
      case 'meta':
      case 'cmd':
      case 'command':
        parsed.meta = true;
        break;
      case 'alt':
      case 'option':
        parsed.alt = true;
        break;
      case 'shift':
        parsed.shift = true;
        break;
    }
  }

  return parsed;
};

/** The same combo as display tokens — `["⌘", "K"]` vs `["Ctrl", "K"]`. */
const shortcutTokens = (combo: string, apple: boolean): string[] => {
  const parts = combo
    .toLowerCase()
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  const key = parts.pop() ?? '';

  const modifiers = parts.map((part) => {
    switch (part) {
      case 'mod':
      case 'meta':
      case 'cmd':
      case 'command':
        return apple ? '⌘' : 'Ctrl';
      case 'ctrl':
      case 'control':
        return apple ? '⌃' : 'Ctrl';
      case 'alt':
      case 'option':
        return apple ? '⌥' : 'Alt';
      case 'shift':
        return apple ? '⇧' : 'Shift';
      default:
        return part;
    }
  });

  return [
    ...modifiers,
    key.length === 1
      ? key.toUpperCase()
      : key.charAt(0).toUpperCase() + key.slice(1),
  ];
};

interface SearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange'
> {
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
  /**
   * Key combo that focuses the field from anywhere, e.g. `"mod+k"`. Also
   * renders the matching hint unless `shortcutHint` overrides it.
   */
  shortcut?: string;
  /**
   * What the trailing `<kbd>` shows. Defaults to a platform-formatted render of
   * `shortcut`. Pass `false` to bind the combo without advertising it, or pass
   * a node (with no `shortcut`) to show a hint some parent already handles.
   */
  shortcutHint?: ReactNode | false;
  ref?: Ref<HTMLInputElement>;
}

const SearchInput = ({
  value,
  defaultValue,
  onValueChange,
  onChange,
  placeholder = 'Search...',
  showClearButton = true,
  className = '',
  containerClassName = '',
  debounceMs = 300,
  isLoading = false,
  label = 'Search',
  showLabel = false,
  shortcut,
  shortcutHint,
  ref,
  ...props
}: SearchInputProps) => {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(
    defaultValue || ''
  );
  const internalRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const apple = useMemo(() => isApplePlatform(), []);

  const currentValue = isControlled ? value : uncontrolledValue;
  const [debouncedValue] = useDebounce(currentValue, debounceMs);

  useEffect(() => {
    onValueChange?.(debouncedValue);
  }, [debouncedValue, onValueChange]);

  useEffect(() => {
    if (!shortcut) return;
    const combo = parseShortcut(shortcut, apple);
    if (!combo) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Exact match on every modifier, so "mod+k" doesn't also fire for
      // Ctrl+Shift+K or Ctrl+Alt+K.
      if (
        event.key.toLowerCase() !== combo.key ||
        event.ctrlKey !== combo.ctrl ||
        event.metaKey !== combo.meta ||
        event.altKey !== combo.alt ||
        event.shiftKey !== combo.shift
      ) {
        return;
      }
      event.preventDefault();
      internalRef.current?.focus();
      internalRef.current?.select();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcut, apple]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (!isControlled) {
      setUncontrolledValue(newValue);
    }
    onChange?.(e);
  };

  const handleClear = () => {
    if (!isControlled) {
      setUncontrolledValue('');
    }
    onValueChange?.('');
    internalRef.current?.focus();
  };

  const showClear =
    showClearButton && currentValue && currentValue.trim().length > 0;

  const hint =
    shortcutHint === false
      ? null
      : (shortcutHint ??
        (shortcut
          ? shortcutTokens(shortcut, apple).map((token) => (
              <span key={token}>{token}</span>
            ))
          : null));

  return (
    <div
      className={cn(
        'focus-within:ring-primary/30 focus-within:ring-offset-background flex w-full items-center gap-2 rounded-lg border border-slate-100/70 bg-white px-3 py-2 transition-shadow focus-within:ring-2 focus-within:ring-offset-2 dark:border-neutral-800 dark:bg-neutral-800/45',
        containerClassName
      )}
    >
      <Search
        className="text-muted-foreground size-4 flex-shrink-0"
        strokeWidth={1.8}
        aria-hidden="true"
      />
      <Label htmlFor={inputId} className={showLabel ? '' : 'sr-only'}>
        {label}
      </Label>
      <input
        id={inputId}
        ref={mergeRefs(ref, internalRef)}
        type="search"
        value={currentValue}
        onChange={handleChange}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className={`dark:placeholder:text-foreground w-full min-w-0 border-none bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:appearance-none ${className}`}
        {...props}
      />
      {isLoading && (
        <div className="flex-shrink-0">
          <div className="border-muted-foreground/30 border-t-muted-foreground size-4 animate-spin rounded-full border-2" />
        </div>
      )}
      {/* The hint occupies the clear button's slot, so the field's width never
          changes as you type — it just swaps which affordance is showing. */}
      {!showClear && !isLoading && hint && (
        <kbd
          aria-hidden="true"
          className="dark:text-muted-foreground hidden shrink-0 items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500/80 sm:flex dark:bg-neutral-700/60"
        >
          {hint}
        </kbd>
      )}
      {showClear && !isLoading && (
        <button
          type="button"
          className="bg-primary/5 hover:bg-primary/25 focus-visible:ring-primary/40 focus-visible:ring-offset-background inline-flex size-5 flex-shrink-0 cursor-pointer items-center justify-center rounded-full leading-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          onClick={handleClear}
          aria-label="Clear search"
        >
          <XIcon className="text-primary block size-3" strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
};

export default SearchInput;
