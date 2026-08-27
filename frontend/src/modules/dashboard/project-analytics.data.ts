/**
 * Placeholder data for the Project Analytics card.
 *
 * The real numbers will come from a dashboard analytics endpoint. Everything
 * here is shaped the way that endpoint should answer, so swapping it in means
 * replacing `buildSeries` with a query hook and nothing else.
 *
 * The counts are deterministic, seeded off the bucket's own date rather than
 * Math.random. Two things fall out of that, both wanted: the chart does not
 * reshuffle on every render, and one day reports the same number whichever
 * granularity you look at it through — the Tuesday in the week view is the same
 * Tuesday inside a custom range.
 */

export const GRANULARITIES = ['day', 'week', 'month', 'custom'] as const;

export type Granularity = (typeof GRANULARITIES)[number];

export const GRANULARITY_LABELS: Record<Granularity, string> = {
  day: 'Day',
  week: 'Week',
  month: 'Month',
  custom: 'Custom',
};

export type AnalyticsBucket = {
  /** Stable identity for React keys and the chart's x-axis. */
  key: string;
  /** Terse axis label — "9 AM", "M", "Wk 2". */
  label: string;
  /** Spelled out, for tooltips and screen readers. */
  fullLabel: string;
  count: number;
  /** A bucket the clock has not reached. No data can exist for it yet. */
  isFuture: boolean;
  /** The bucket containing now, which the chart emphasises. */
  isCurrent: boolean;
};

export type AnalyticsSeries = {
  buckets: AnalyticsBucket[];
  /**
   * How the buckets should be drawn. Hours are a continuous trend and read as a
   * line; days and weeks are discrete comparisons and read as bars. This is the
   * chart-type decision made once, in the data, rather than in three branches
   * of the component.
   */
  shape: 'line' | 'bars';
  total: number;
  /** Names the window under the total, e.g. "this week". */
  caption: string;
};

export type AnalyticsRange = { from?: Date; to?: Date };

// mulberry32 — small, fast, and good enough for placeholder numbers. Seeded per
// bucket so the value is a pure function of the date.
const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const seededCount = (seed: number, max: number) => {
  const random = mulberry32(seed);
  // The first draw from a freshly seeded generator tracks the seed too closely,
  // so consecutive days would trend upward instead of varying. Discard it.
  random();
  return Math.floor(random() * (max + 1));
};

const startOfDay = (date: Date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const addDays = (date: Date, days: number) => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
};

const dayKey = (date: Date) =>
  date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();

/** Whole days between two midnights, inclusive of both ends. */
const daysBetween = (from: Date, to: Date) =>
  Math.round(
    (startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000
  ) + 1;

const WEEKDAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const hourLabel = (hour: number) => {
  const period = hour < 12 ? 'AM' : 'PM';
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve} ${period}`;
};

const fullDayLabel = (date: Date) =>
  date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

/** 24 hourly buckets for one date. Completions cluster in working hours. */
const hourlyBuckets = (date: Date, now: Date): AnalyticsBucket[] => {
  const base = dayKey(date);
  const isToday = startOfDay(date).getTime() === startOfDay(now).getTime();

  return Array.from({ length: 24 }, (_, hour) => {
    // Nobody closes tickets at 4am. Taper the ceiling outside 8am–8pm so the
    // line has a believable shape instead of uniform noise.
    const inWorkingHours = hour >= 8 && hour <= 20;
    const ceiling = inWorkingHours ? 6 : 1;
    const isFuture = isToday
      ? hour > now.getHours()
      : startOfDay(date) > startOfDay(now);

    return {
      key: `${base}-${hour}`,
      label: hourLabel(hour),
      fullLabel: `${fullDayLabel(date)}, ${hourLabel(hour)}`,
      count: isFuture ? 0 : seededCount(base * 100 + hour, ceiling),
      isFuture,
      isCurrent: isToday && hour === now.getHours(),
    };
  });
};

/** One bucket per day across an inclusive date span. */
const dailyBuckets = (
  from: Date,
  to: Date,
  now: Date,
  { initialsOnly }: { initialsOnly: boolean }
): AnalyticsBucket[] => {
  const today = startOfDay(now).getTime();
  const span = daysBetween(from, to);

  return Array.from({ length: span }, (_, index) => {
    const date = addDays(startOfDay(from), index);
    const time = date.getTime();
    const isFuture = time > today;

    return {
      key: String(dayKey(date)),
      label: initialsOnly
        ? WEEKDAY_INITIALS[date.getDay()]
        : `${date.getDate()}`,
      fullLabel: fullDayLabel(date),
      count: isFuture ? 0 : seededCount(dayKey(date), 8),
      isFuture,
      isCurrent: time === today,
    };
  });
};

/**
 * One bucket per calendar week across a span, each holding the sum of its days.
 * Used for the month view and for custom ranges too long to read day by day.
 */
const weeklyBuckets = (from: Date, to: Date, now: Date): AnalyticsBucket[] => {
  const days = dailyBuckets(from, to, now, { initialsOnly: false });
  const weeks: AnalyticsBucket[] = [];

  for (let index = 0; index < days.length; index += 7) {
    const chunk = days.slice(index, index + 7);
    const start = addDays(startOfDay(from), index);
    const end = addDays(start, chunk.length - 1);
    const weekNumber = weeks.length + 1;

    weeks.push({
      key: `wk-${dayKey(start)}`,
      label: `W${weekNumber}`,
      fullLabel: `Week ${weekNumber} · ${start.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })} – ${end.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })}`,
      count: chunk.reduce((sum, day) => sum + day.count, 0),
      // A week counts as future only when none of it has happened yet.
      isFuture: chunk.every((day) => day.isFuture),
      isCurrent: chunk.some((day) => day.isCurrent),
    });
  }

  return weeks;
};

const withTotals = (
  buckets: AnalyticsBucket[],
  shape: AnalyticsSeries['shape'],
  caption: string
): AnalyticsSeries => ({
  buckets,
  shape,
  total: buckets.reduce((sum, bucket) => sum + bucket.count, 0),
  caption,
});

/**
 * The window each granularity covers, and how it should be drawn.
 *
 * `custom` picks its own shape from how much was selected: one day is a trend
 * through that day, a few weeks compare days, and anything longer collapses to
 * weeks rather than rendering a hundred unreadable bars.
 */
export const buildSeries = (
  granularity: Granularity,
  range: AnalyticsRange,
  now: Date = new Date()
): AnalyticsSeries => {
  if (granularity === 'day') {
    return withTotals(hourlyBuckets(now, now), 'line', 'today');
  }

  if (granularity === 'week') {
    const start = addDays(startOfDay(now), -now.getDay());
    return withTotals(
      dailyBuckets(start, addDays(start, 6), now, { initialsOnly: true }),
      'bars',
      'this week'
    );
  }

  if (granularity === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return withTotals(weeklyBuckets(start, end, now), 'bars', 'this month');
  }

  const from = range.from ? startOfDay(range.from) : startOfDay(now);
  // A single click in the range picker sets `from` and leaves `to` empty, which
  // reads as "just that day" rather than as an incomplete selection.
  const to = range.to ? startOfDay(range.to) : from;
  const span = daysBetween(from, to);

  if (span <= 1) {
    return withTotals(hourlyBuckets(from, now), 'line', fullDayLabel(from));
  }

  const caption = `${from.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })} – ${to.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;

  if (span <= 31) {
    return withTotals(
      dailyBuckets(from, to, now, { initialsOnly: span <= 7 }),
      'bars',
      caption
    );
  }

  return withTotals(weeklyBuckets(from, to, now), 'bars', caption);
};
