import {
  buildSeries,
  GRANULARITIES,
  GRANULARITY_LABELS,
  type AnalyticsBucket,
  type Granularity,
} from './project-analytics.data';
import { DatePickerWithRange } from '@/components/date-range-picker';
import { ReusableCard } from '@/components/reusable-card';
import { Button } from '@/components/ui/button';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useElementSize } from '@/hooks/use-element-size';
import { cn } from '@/lib/utils';
import { ArrowDown2, Calendar as CalendarIcon } from 'iconsax-reactjs';
import { useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';

const chartConfig = {
  count: {
    label: 'Completed',
    color: 'var(--primary)',
  },
} satisfies ChartConfig;

/**
 * Capsule and gutter bounds, in px.
 *
 * A bar narrower than MIN stops reading as a bar; wider than MAX and four
 * weekly bars on a wide card become slabs. The gutters have their own floor so
 * that two bars never fuse into one shape.
 */
const CAPSULE_MIN = 18;
const CAPSULE_MAX = 64;
const GAP_MIN = 6;
const GAP_MAX = 16;

/**
 * Divide the row between the bars and the gutters between them.
 *
 * This has to be arithmetic rather than CSS because the width a row needs
 * depends on how many buckets are in it, and that is only known at runtime — a
 * week is 7, a month about 5, a custom range whatever it is. `min-width` plus a
 * fixed gap can only encode one of those, so the row used to demand
 * 7 x 32px + 6 x 16px = 320px whatever it was actually given, and quietly handed
 * the difference to `overflow-x-auto`: at a 1024px viewport the row is 304px, so
 * the last capsule was clipped by exactly 16px with no scrollbar to say so.
 *
 * Both shrink at close to the same rate — each is near-linear in the row's
 * width — but a bar stays worth several gutters at every size, so a narrow card
 * never leaves a row that is mostly whitespace. Once the bars would go under
 * their floor the row genuinely does not fit, and the scroller is the honest
 * answer.
 */
const capsuleLayout = (rowWidth: number, count: number) => {
  if (rowWidth <= 0 || count === 0) {
    return { width: CAPSULE_MAX, gap: GAP_MAX };
  }

  const gap = Math.min(GAP_MAX, Math.max(GAP_MIN, rowWidth * 0.03));
  const width = (rowWidth - gap * (count - 1)) / count;

  return width < CAPSULE_MIN
    ? { width: CAPSULE_MIN, gap: GAP_MIN }
    : { width: Math.min(CAPSULE_MAX, width), gap };
};

type CapsuleProps = {
  bucket: AnalyticsBucket;
  /** The busiest bucket on screen, which defines a full-height bar. */
  peak: number;
  /** Width the row worked out for it, in px. */
  width: number;
};

const Capsule = ({ bucket, peak, width }: CapsuleProps) => {
  // Nothing to draw: either the bucket has not happened, or nothing landed in
  // it. Both render full height and hatched — a bar scaled to zero would just
  // disappear, and an empty slot says less than an empty container does.
  const isEmpty = bucket.count === 0;

  // Floored so a single completion against a busy peak is still a visible bar
  // rather than a sliver indistinguishable from nothing.
  const heightPercent = isEmpty
    ? 100
    : Math.max(14, Math.round((bucket.count / peak) * 100));

  // The true share, not the floored height: the floor exists so a one-task day
  // is still clickable, and reading colour off it would paint that day as if it
  // were a seventh of the peak when it may be a fiftieth.
  const isBelowHalf = !isEmpty && bucket.count / peak < 0.5;

  const reading = bucket.isFuture
    ? 'no data yet'
    : `${bucket.count} ${bucket.count === 1 ? 'task' : 'tasks'} completed`;

  return (
    // Width comes from the row, which divides itself between the bars it has.
    // shrink-0 so flex cannot then take back what the row just allocated; any
    // width left over past the cap goes to the gutters, via justify-between.
    <div
      className="flex h-full shrink-0 flex-col items-center gap-2"
      style={{ width }}
    >
      <div className="flex w-full flex-1 items-end">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              // A real button, because height is the only visual carrier of the
              // number and that is no use to a screen reader or a keyboard.
              aria-label={`${bucket.fullLabel}: ${reading}`}
              className={cn(
                'w-full rounded-full transition-[background-color,opacity] hover:opacity-90',
                'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
                // Three steps of one colour, all mixed from --primary in
                // index.css, so the chart follows the chosen accent instead of
                // carrying a palette of its own.
                isEmpty
                  ? 'bg-hatch'
                  : bucket.isCurrent
                    ? // Today advances rather than changes hue: mixed toward
                      // --foreground, which is dark on a light card and light on
                      // a dark one, so "more emphatic" survives both themes
                      // without a second hardcoded colour.
                      'bg-bar-strong'
                    : isBelowHalf
                      ? // Under half the peak recedes toward --card. Height
                        // already says this; colour repeating it is what makes a
                        // quiet week legible at a glance rather than needing the
                        // bars to be compared one by one.
                        'bg-bar-soft'
                      : 'bg-primary'
              )}
              style={{ height: `${heightPercent}%` }}
            />
          </TooltipTrigger>
          <TooltipContent>
            <p className="font-medium">{bucket.fullLabel}</p>
            <p className="tabular-nums">
              {bucket.isFuture ? 'No data yet' : reading}
            </p>
          </TooltipContent>
        </Tooltip>
      </div>
      <span
        aria-hidden
        className={cn(
          'text-xs',
          bucket.isCurrent
            ? 'text-foreground font-semibold'
            : 'text-muted-foreground'
        )}
      >
        {bucket.label}
      </span>
    </div>
  );
};

const TaskAnalytics = () => {
  const [granularity, setGranularity] = useState<Granularity>('week');
  const [range, setRange] = useState<DateRange | undefined>();

  // One clock reading per mount. Recomputing it inline would rebuild the series
  // on every render and re-seed the placeholder counts mid-interaction.
  const now = useMemo(() => new Date(), []);

  const series = useMemo(
    () => buildSeries(granularity, { from: range?.from, to: range?.to }, now),
    [granularity, range?.from, range?.to, now]
  );

  const peak = useMemo(
    () => Math.max(1, ...series.buckets.map((bucket) => bucket.count)),
    [series]
  );

  // The row divides its own width between the bars, so the bucket count and the
  // measured width are both inputs — neither is knowable to CSS alone.
  const [rowRef, { width: rowWidth }] = useElementSize();
  const layout = useMemo(
    () => capsuleLayout(rowWidth, series.buckets.length),
    [rowWidth, series.buckets.length]
  );

  // Hours that have not happened carry no value, so they are plotted as null
  // rather than 0. Recharts breaks the line at a null, which stops the rest of
  // the day reading as a flat run of "nothing was completed".
  const lineData = useMemo(
    () =>
      series.buckets.map((bucket) => ({
        ...bucket,
        count: bucket.isFuture ? null : bucket.count,
      })),
    [series]
  );

  return (
    <ReusableCard
      title="Task Analytics"
      contentClassName="flex min-h-0 flex-1 flex-col"
      // A row of controls rather than a single button: the range picker only
      // appears for a custom range, so the action has to wrap rather than
      // assume one child.
      actionClassName="flex flex-wrap items-center justify-end gap-3"
      action={
        <>
          {granularity === 'custom' && (
            <DatePickerWithRange
              value={range}
              onChange={setRange}
              align="end"
              numberOfMonths={1}
            />
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                aria-label={`Change time range. Currently ${GRANULARITY_LABELS[granularity]}.`}
                className="h-8 gap-1.5 rounded-lg border-slate-200/70 px-2.5 text-xs font-medium dark:border-neutral-800"
              >
                <CalendarIcon className="size-3.5" aria-hidden="true" />
                {GRANULARITY_LABELS[granularity]}
                <ArrowDown2
                  className="size-3.5 opacity-60"
                  aria-hidden="true"
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-32">
              <DropdownMenuRadioGroup
                value={granularity}
                onValueChange={(value) => setGranularity(value as Granularity)}
              >
                {GRANULARITIES.map((option) => (
                  <DropdownMenuRadioItem
                    key={option}
                    value={option}
                    className="text-xs"
                  >
                    {GRANULARITY_LABELS[option]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <p className="text-muted-foreground text-xs tabular-nums">
            <span className="text-foreground font-semibold">
              {series.total}
            </span>{' '}
            {series.caption}
          </p>
        </>
      }
    >
      {series.buckets.length === 0 ? (
        <p className="text-muted-foreground flex flex-1 items-center justify-center text-sm">
          No activity in this range.
        </p>
      ) : series.shape === 'line' ? (
        // Hours are a continuous trend, so they read as a line. It also uses
        // the card's width far better than 24 capsules would.
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-full min-h-40 w-full"
        >
          <AreaChart
            data={lineData}
            margin={{ left: 4, right: 4, top: 8, bottom: 0 }}
          >
            <defs>
              <linearGradient id="analytics-fill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-count)"
                  stopOpacity={0.35}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-count)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>
            {/* Horizontal only, and low contrast: the grid orients the eye
                without competing with the data. */}
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              // Drops labels rather than letting them collide at narrow
              // widths; 24 hours never all fit.
              minTickGap={28}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent labelKey="fullLabel" />}
            />
            <Area
              dataKey="count"
              type="monotone"
              stroke="var(--color-count)"
              strokeWidth={2}
              fill="url(#analytics-fill)"
              // Left false so the gap at the end of the day stays a gap.
              connectNulls={false}
            />
          </AreaChart>
        </ChartContainer>
      ) : (
        <TooltipProvider delayDuration={100}>
          {/* Bars are sized from this row's measured width, so a handful of
              weekly bars spread across the card while a month of daily ones
              keep a usable width and hand the overflow to the scroller. */}
          <div
            ref={rowRef}
            className="flex min-h-40 flex-1 items-end justify-between overflow-x-auto pb-1"
            style={{ gap: layout.gap }}
          >
            {series.buckets.map((bucket) => (
              <Capsule
                key={bucket.key}
                bucket={bucket}
                peak={peak}
                width={layout.width}
              />
            ))}
          </div>
        </TooltipProvider>
      )}
    </ReusableCard>
  );
};

export default TaskAnalytics;
