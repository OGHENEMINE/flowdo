import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";
import type { ReactNode } from "react";

const badgeConfig = {
  active: {
    label: "Active",
    className: "border-blue-500/80 dark:bg-blue-500/10 text-blue-500/80",
    dotRingClass: "stroke-blue-500/80",
    dotFillClass: "fill-blue-500/80",
  },
  completed: {
    label: "Completed",
    className: "border-green-500/80 dark:bg-green-500/10 text-green-500/80",
    dotRingClass: "stroke-green-500/80",
    dotFillClass: "fill-green-500/80",
  },
  archived: {
    label: "Archived",
    className: "border-gray-500/80 dark:bg-gray-500/10 text-gray-500/80",
    dotRingClass: "stroke-gray-500/80",
    dotFillClass: "fill-gray-500/80",
  },
  on_hold: {
    label: "On Hold",
    className: "border-yellow-500/80 dark:bg-yellow-500/10 text-yellow-500/80",
    dotRingClass: "stroke-yellow-500/80",
    dotFillClass: "fill-yellow-500/80",
  },
} as const;

type BadgeStatus = keyof typeof badgeConfig;

function normalizeStatus(status: string): BadgeStatus {
  // const normalized = status.trim().toLowerCase().replace(/\s+/g, "_");
  const normalized = status.toLowerCase();

  // if (normalized === "onhold") {
  //   return "on_hold";
  // }

  return normalized in badgeConfig ? (normalized as BadgeStatus) : "active";
}

export function ReusableBadge({
  status,
  icon,
  badgeClassName,
  dotClassName,
}: {
  status: string;
  icon?: ReactNode;
  badgeClassName?: string;
  dotClassName?: string;
}) {
  const badgeStatus = normalizeStatus(status);
  const { label, className, dotRingClass, dotFillClass } =
    badgeConfig[badgeStatus];

  return (
    <Badge
      variant="outline"
      className={cn("capitalize font-medium", className, badgeClassName)}
    >
      {icon ? (
        icon
      ) : (
        <DotIcon
          dotRingClass={dotRingClass}
          dotClassName={dotClassName}
          dotFillClass={dotFillClass}
        />
      )}
      {label}
    </Badge>
  );
}

export const DotIcon = ({
  dotRingClass,
  dotClassName,
  dotFillClass,
}: {
  dotRingClass?: string;
  dotClassName?: string;
  dotFillClass?: string;
}) => (
  // Drawn as one SVG: the ring and the fill are concentric circles that share
  // the exact same centre (8,8), so the fill can never drift off-centre — at any
  // zoom or device-pixel-ratio — unlike nested boxes/borders which land on
  // fractional pixels and antialias unevenly.
  <span
    aria-hidden="true"
    className={cn("grid size-4 shrink-0 place-items-center", dotClassName)}
  >
    <svg viewBox="0 0 16 16" className="size-full">
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        strokeWidth="1"
        className={dotRingClass}
      />
      <circle cx="8" cy="8" r="4" className={dotFillClass} />
    </svg>
  </span>
);
