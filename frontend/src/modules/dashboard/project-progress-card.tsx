import { Label, PolarRadiusAxis, RadialBar, RadialBarChart } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

export const description = "A donut chart with an active sector";

const chartData = [{ month: "january", desktop: 1260, mobile: 570 }];

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "var(--chart-1)",
  },
  mobile: {
    label: "Mobile",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const ProjectProgressCard = ({ showTeamCollaboration }: { showTeamCollaboration: boolean }) => {
  const totalVisitors = chartData[0].desktop + chartData[0].mobile;

  // When team collaboration is shown the card sits at its natural (compact)
  // height, so the chart stays small. When it's hidden the card stretches to
  // match the Projects card, so the chart grows to fill that extra space.
  const isCompact = showTeamCollaboration;
  const innerRadius = isCompact ? 80 : 130;
  const outerRadius = isCompact ? 160 : 230;

  return (
    <Card className="flex flex-col h-full shadow-none border-slate-200/70 gap-3 dark:border-neutral-800">
      <CardHeader className="items-center">
        <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
          Project Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        <ChartContainer
          config={chartConfig}
          className={cn(
            "mx-auto w-full",
            // Compact: fixed square that drives the card's natural height.
            // Filled: drop the base aspect-ratio and let the chart fill the
            // height the Projects card dictates (min-h-0 stops it forcing the
            // card taller than that).
            isCompact
              ? "aspect-square max-h-30"
              : "aspect-auto h-full min-h-0 max-h-80",
          )}
        >
          <RadialBarChart
            data={chartData}
            cx="50%"
            cy="89%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            startAngle={180}
            endAngle={0}
          >
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) - 16}
                          className="fill-foreground text-2xl font-bold"
                        >
                          {totalVisitors.toLocaleString()}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 4}
                          className="fill-muted-foreground"
                        >
                          Visitors
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </PolarRadiusAxis>
            <RadialBar
              dataKey="desktop"
              stackId="a"
              cornerRadius={5}
              fill="var(--color-desktop)"
              className="stroke-transparent stroke-2"
            />
            <RadialBar
              dataKey="mobile"
              fill="var(--color-mobile)"
              stackId="a"
              cornerRadius={5}
              className="stroke-transparent stroke-2"
            />
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

export default ProjectProgressCard;
