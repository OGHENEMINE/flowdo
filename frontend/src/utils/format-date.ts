import { usePreferenceStore } from "@/stores/preference.store";
import type {
  DateFormatPreference,
  TimeFormatPreference,
} from "@/types/preference.type";
import { format } from "date-fns";
import { useCallback } from "react";

/**
 * How much of the timestamp to show. Split out because the same value is read
 * differently depending on where it sits: a table column has one line to give a
 * due date, while the task detail view has room to say exactly when something
 * happened. `time` exists for a value that is only ever a clock time, like the
 * ends of a calendar slot.
 */
export type DateDisplay = "date" | "time" | "datetime";

type DatePreference = {
  dateFormat: DateFormatPreference;
  timeFormat: TimeFormatPreference;
};

export type FormatDateOptions = {
  /** Defaults to "date" — the common case, and the safe one for a table cell. */
  display?: DateDisplay;
  /** Rendered for null, undefined or an unparseable value. */
  fallback?: string;
  /**
   * Overrides the stored preference. The settings screen previews a format
   * against a value the user has not saved yet, which is the one case that
   * cannot read the store.
   */
  preference?: DatePreference;
};

/**
 * The day is padded only for `ymd`, where the zero is part of the format —
 * ISO-8601 is fixed-width. Spelled-out months take the day as it reads aloud:
 * "Feb 5, 2026", not "Feb 05, 2026". The two implementations this replaced
 * disagreed on exactly this, which is how the same due date rendered
 * "Feb 5, 2026" in a table and "Feb 05, 2026" on the dashboard.
 *
 * Month names come from date-fns' default en-US locale, where `MMM` is always
 * three letters. The hand-rolled version this replaced read them from `Intl`,
 * which abbreviates September to the four-letter "Sept" — so that one month
 * used to be a character wider than the other eleven in a table column. Every
 * other month rendered identically. Pass `locale` to `format` if the app ever
 * ships translations.
 */
const DATE_PATTERNS: Record<DateFormatPreference, string> = {
  ymd: "yyyy-MM-dd",
  dmy: "d MMM yyyy",
  mdy: "MMM d, yyyy",
};

/**
 * 24h pads because a fixed-width clock is the point of it; 12h does not, for
 * the same reason the day does not — "1:00 PM" is how it is written. The
 * meridiem is spaced and capitalised rather than the run-on lowercase "01:00pm"
 * the dashboard used to show.
 */
const TIME_PATTERNS: Record<TimeFormatPreference, string> = {
  "24h": "HH:mm",
  "12h": "h:mm a",
};

/**
 * The one place a date becomes text. Every screen reads the user's chosen date
 * and time format from here rather than hardcoding a pattern, so changing the
 * preference moves the whole app at once — which is what four separate
 * implementations of "MMM d, yyyy" could never do.
 *
 * Takes the raw value the API sends, not a Date: every caller was building one,
 * and `new Date(null)` is the epoch rather than an error, so the guard belongs
 * here too. date-fns throws RangeError on an invalid date and has crashed a
 * table into its error boundary before now; this returns the fallback instead.
 *
 * Reads the store directly so it can be called from anywhere, including the
 * non-component code that builds table columns. In a component prefer
 * `useDateFormatter` — see the note on it.
 */
export const formatDate = (
  value: string | number | Date | null | undefined,
  { display = "date", fallback = "—", preference }: FormatDateOptions = {},
): string => {
  if (value === null || value === undefined || value === "") return fallback;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;

  const { dateFormat, timeFormat } = preference ?? usePreferenceStore.getState();

  if (display === "time") return format(date, TIME_PATTERNS[timeFormat]);

  if (display === "datetime") {
    return format(
      date,
      `${DATE_PATTERNS[dateFormat]} ${TIME_PATTERNS[timeFormat]}`,
    );
  }

  return format(date, DATE_PATTERNS[dateFormat]);
};

/**
 * `formatDate` bound to the current preference, and subscribed to it.
 *
 * Worth the extra hook rather than calling `formatDate` straight from a
 * component: `getState()` reads the store without subscribing, so a component
 * that changed nothing else would keep rendering the old format until something
 * unrelated re-rendered it — and with React Compiler enabled, memoisation makes
 * that more likely, not less. Subscribing means the preference is a real
 * dependency.
 */
export const useDateFormatter = () => {
  const dateFormat = usePreferenceStore((state) => state.dateFormat);
  const timeFormat = usePreferenceStore((state) => state.timeFormat);

  return useCallback(
    (
      value: string | number | Date | null | undefined,
      options?: Omit<FormatDateOptions, "preference">,
    ) =>
      formatDate(value, {
        ...options,
        preference: { dateFormat, timeFormat },
      }),
    [dateFormat, timeFormat],
  );
};
