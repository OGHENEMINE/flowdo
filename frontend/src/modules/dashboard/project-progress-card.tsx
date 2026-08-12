import {
  Label,
  PolarAngleAxis,
  PolarRadiusAxis,
  RadialBar,
  RadialBarChart,
} from "recharts";
import { ReusableCard } from "@/components/reusable-card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { useElementSize } from "@/hooks/use-element-size";
import { useMemo } from "react";
import {
  buildProjectProgress,
  type ProgressSegmentId,
} from "./project-progress.data";

const chartConfig = {
  completed: { label: "Completed", color: "var(--primary)" },
  ongoing: { label: "Ongoing", color: "var(--hatch-color)" },
} satisfies ChartConfig;

/**
 * A corner radius of "50%" for the caps.
 *
 * 50% is exact rather than approximate: recharts resolves a percentage corner
 * radius against the ring's own thickness and then clamps it to half that
 * (Sector.js — `Math.min(cr, deltaRadius / 2)`). Half the thickness is precisely
 * the radius that turns a flat arc end into a semicircle, so the caps stay fully
 * round at any size — the same shape as the capsule bars on the analytics card.
 */
const CAP_RADIUS = "50%";

/**
 * The gauge's drawn box, in units of its own radius.
 *
 * The arc runs 210° → -30°, so it reaches full radius at the top but stops half
 * a radius below centre at the two open ends: 2R across, 1.5R down. That
 * asymmetry is the whole reason the radii are computed here rather than handed
 * to recharts as percentages — recharts resolves a percentage against
 * `min(width, height) / 2` (PolarUtils.getMaxRadius), the largest *circle* that
 * fits, which on a card taller than it is wide throws away the extra height and
 * leaves the ring smaller than the space it was given.
 */
const ARC_WIDTH_IN_RADII = 2;
const ARC_HEIGHT_IN_RADII = 1.5;

/**
 * Band weight, as a share of the outer radius, with pixel bounds either side.
 *
 * The ratio keeps the ring in proportion as the card grows; the bounds stop it
 * from thinning to a hairline in a narrow column or swelling into a blob on an
 * ultrawide screen, where a constant ratio stops reading as a gauge.
 */
const THICKNESS_RATIO = 0.3;
const MIN_THICKNESS = 14;
const MAX_THICKNESS = 64;

/** Keeps the caps' antialiasing off the svg edge, where it would be clipped. */
const EDGE_PAD = 1;

const gaugeGeometry = (width: number, height: number) => {
  const outer = Math.max(
    0,
    Math.min(width / ARC_WIDTH_IN_RADII, height / ARC_HEIGHT_IN_RADII) -
      EDGE_PAD,
  );
  const thickness = Math.min(
    MAX_THICKNESS,
    Math.max(MIN_THICKNESS, outer * THICKNESS_RATIO),
  );

  return {
    outer,
    inner: Math.max(0, outer - thickness),
    cx: width / 2,
    // Centre the 1.5R-tall arc box in the container, then drop the origin one
    // radius below its top edge — the arc's own centre, not the box's.
    cy: (height - outer * ARC_HEIGHT_IN_RADII) / 2 + outer,
  };
};

/**
 * Geometry for the SVG hatch, mirroring the --hatch-* tokens in index.css.
 *
 * The numbers are duplicated rather than read from the tokens because an SVG
 * <pattern> takes plain numbers for its tile size and rotation — `var()` is not
 * allowed there. Colour and line weight, which are the parts that actually
 * change between light and dark, still come from the tokens via CSS, so the two
 * renderers cannot drift on the thing that matters.
 */
const HATCH_TILE = 5;
const HATCH_PATTERN_ID = "project-progress-hatch";

const ProjectProgressCard = () => {
  const progress = useMemo(() => buildProjectProgress(), []);
  const [chartRef, { width, height }] = useElementSize();
  const gauge = useMemo(() => gaugeGeometry(width, height), [width, height]);

  // RadialBarChart stacks across keys of a single row, so the three segments
  // become three fields rather than three rows.
  const chartData = useMemo(
    () => [
      Object.fromEntries(
        progress.segments.map((segment) => [segment.id, segment.value]),
      ) as Record<ProgressSegmentId, number>,
    ],
    [progress],
  );

  return (
    <ReusableCard
      title="Project Progress"
      contentClassName="flex flex-1 min-h-0 flex-col gap-2"
    >
      {/* The 256px floor is scoped to below md, where the card is auto-height
          and `aspect-auto` leaves the chart with nothing to be tall from. From
          md up the grid row supplies the height, and it is often *shorter* than
          the floor — 238px of content at 1024x768 against 256 + gap + legend —
          so a chart that cannot shrink pushes the legend out through the bottom
          of the card. The ring is width-bound in this column either way, so the
          surplus height was only ever overflow. */}
      <ChartContainer
        ref={chartRef}
        config={chartConfig}
        className="-mx-4 aspect-auto h-full min-h-64 md:min-h-0 w-[calc(100%+2rem)] flex-1"
      >
        <RadialBarChart
          data={chartData}
          cx={gauge.cx}
          cy={gauge.cy}
          innerRadius={gauge.inner}
          outerRadius={gauge.outer}
          barCategoryGap={0}
          startAngle={210}
          endAngle={-30}
        >
          <defs>
            <pattern
              id={HATCH_PATTERN_ID}
              patternUnits="userSpaceOnUse"
              width={HATCH_TILE}
              height={HATCH_TILE}
              patternTransform="rotate(45)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2={HATCH_TILE}
                style={{
                  stroke: "var(--hatch-color)",
                  strokeWidth: "var(--hatch-line)",
                }}
              />
            </pattern>
          </defs>

          <PolarAngleAxis
            type="number"
            domain={[0, progress.total]}
            tick={false}
            axisLine={false}
          />

          <ChartTooltip
            cursor={false}
            shared={false}
            content={<ChartTooltipContent hideLabel />}
          />

          <PolarRadiusAxis
            type="category"
            tick={false}
            tickLine={false}
            axisLine={false}
          >
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) - 6}
                        className="fill-foreground text-3xl font-bold"
                      >
                        {progress.percent}%
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) + 16}
                        className="fill-muted-foreground text-xs"
                      >
                        Completed
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </PolarRadiusAxis>

          {/* Completed first, so the work still outstanding trails it. */}
          <RadialBar
            dataKey="completed"
            stackId="progress"
            cornerRadius={CAP_RADIUS}
            fill="var(--color-completed)"
            className="stroke-transparent stroke-2"
          />

          <RadialBar
            dataKey="ongoing"
            stackId="progress"
            cornerRadius={CAP_RADIUS}
            fill={`url(#${HATCH_PATTERN_ID})`}
            className="stroke-transparent stroke-2"
          />
        </RadialBarChart>
      </ChartContainer>

      <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        {progress.segments.map((segment) => (
          <li
            key={segment.id}
            className="flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <span
              aria-hidden
              className={cn(
                "size-3 shrink-0 rounded-full",
                segment.id === "ongoing" &&
                  "bg-hatch ring-1 ring-inset ring-border",
              )}
              style={
                segment.id === "ongoing"
                  ? undefined
                  : { backgroundColor: chartConfig[segment.id].color }
              }
            />
            {segment.label}
          </li>
        ))}
      </ul>
    </ReusableCard>
  );
};

export default ProjectProgressCard;
