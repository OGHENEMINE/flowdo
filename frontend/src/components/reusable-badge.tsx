import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { ClipboardText, PauseCircle, TickCircle } from "iconsax-reactjs";
import type { ReactNode } from "react";

const badgeConfig = {
  active: {
    label: "Active",
    className:
      "border-blue-500/80 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300",
    dotRingClass: "stroke-blue-500/80",
    dotFillClass: "fill-blue-500/80",
  },
  in_progress: {
    label: "In Progress",
    className:
      "border-blue-500/80 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300",
    dotRingClass: "stroke-blue-500/80",
    dotFillClass: "fill-blue-500/80",
  },
  completed: {
    label: "Completed",
    className:
      "border-green-500/80 dark:bg-green-500/10 text-green-700 dark:text-green-300",
    dotRingClass: "stroke-green-500/80",
    dotFillClass: "fill-green-500/80",
  },
  done: {
    label: "Done",
    className:
      "border-green-500/80 dark:bg-green-500/10 text-green-700 dark:text-green-300",
    dotRingClass: "stroke-green-500/80",
    dotFillClass: "fill-green-500/80",
  },
  to_do: {
    label: "To Do",
    className:
      "border-gray-500/80 dark:bg-gray-500/10 text-gray-700 dark:text-gray-300",
    dotRingClass: "stroke-gray-500/80",
    dotFillClass: "fill-gray-500/80",
  },
  archived: {
    label: "Archived",
    className:
      "border-gray-500/80 dark:bg-gray-500/10 text-gray-700 dark:text-gray-300",
    dotRingClass: "stroke-gray-500/80",
    dotFillClass: "fill-gray-500/80",
  },
  on_hold: {
    label: "On Hold",
    className:
      "border-yellow-500/80 dark:bg-yellow-500/10 text-yellow-700 dark:text-yellow-300",
    dotRingClass: "stroke-yellow-500/80",
    dotFillClass: "fill-yellow-500/80",
  },
} as const;

type BadgeStatus = keyof typeof badgeConfig;

const statusIcon: Partial<Record<BadgeStatus, ReactNode>> = {
  to_do: <ClipboardText variant="Bold" aria-hidden="true" />,
  on_hold: <PauseCircle variant="Bold" aria-hidden="true" />,
  completed: <TickCircle variant="Bold" aria-hidden="true" />,
  done: <TickCircle variant="Bold" aria-hidden="true" />,
};

function normalizeStatus(status: string): BadgeStatus {
  // const normalized = status.trim().toLowerCase().replace(/\s+/g, "_");
  const normalized = status.toLowerCase();

  // if (normalized === "onhold") {
  //   return "on_hold";
  // }

  return normalized in badgeConfig ? (normalized as BadgeStatus) : "active";
}

// No `icon` override any more. It existed so the projects table could hand in a
// tick, which is precisely the drift `statusIcon` exists to prevent — a caller
// that can pass its own glyph is a caller that can disagree with every other
// table. The status decides; call sites pass a status.
export function ReusableBadge({
  status,
  badgeClassName,
  dotClassName,
}: {
  status: string;
  badgeClassName?: string;
  dotClassName?: string;
}) {
  const badgeStatus = normalizeStatus(status);
  const { label, className, dotRingClass, dotFillClass } =
    badgeConfig[badgeStatus];

  return (
    <Badge
      variant="outline"
      className={cn(
        "capitalize font-medium [&>svg]:size-4",
        className,
        badgeClassName
      )}
    >
      {statusIcon[badgeStatus] ?? (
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
