import * as React from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * One horizontal gutter for the header and the body, so the title, the action
 * and the content all sit on the same two edges.
 *
 * 16px rather than the 24px shadcn's Card ships with: these widgets sit four to
 * a row on a dashboard, and at a 1024px viewport a card is only ~275px wide —
 * the 16px it buys back is the difference between the capsule row fitting and
 * scrolling.
 */
const CARD_GUTTER = "px-4";

type ReusableCardProps = Omit<React.ComponentProps<typeof Card>, "title"> & {
  /** Header text, at the shared widget scale. Omit for a card with no header. */
  title?: React.ReactNode;
  /**
   * The icon *component*, not an element — `icon={Folder}`, not
   * `icon={<Folder />}`.
   *
   * The card calls it, which is the whole difference: a component is a recipe
   * and React only renders elements, so handing `{icon}` straight to children
   * throws "Objects are not valid as a React child" — forwardRef, which is how
   * both Iconsax and Lucide build their icons, returns a bare
   * `{ $$typeof, render }` object.
   *
   * Taking the component rather than a node also means the card owns the
   * icon's size and colour, so the stat tiles cannot drift apart on either.
   */
  icon?: React.ComponentType<{ className?: string }>;
  /**
   * Top-right slot, opposite the title: the stat tiles' arrow link, the
   * "Add project" button, Task Analytics' whole filter row.
   */
  action?: React.ReactNode;
  /** Card body. */
  children?: React.ReactNode;
  headerClassName?: string;
  titleClassName?: string;
  /** For an action that is a row of controls rather than a single button. */
  actionClassName?: string;
  contentClassName?: string;
};

/**
 * The dashboard's card shell.
 *
 * Every widget was repeating the same chrome — the flat border treatment, the
 * 12px header-to-body gap, the 14px/600 title, and a header that puts an action
 * opposite the title. Repeated by hand they had already started to drift: one
 * card rounded its button `md` and the next `lg`, one header was `flex items-
 * center justify-between` and another left CardHeader's default grid.
 *
 * The title and action are props rather than children so a card cannot forget
 * the shell and hand-roll its own header. Anything more specific stays a
 * className override, which is why each slot has one.
 */
export function ReusableCard({
  title,
  // Capitalised on destructure, and it has to be: JSX reads a lowercase tag as
  // a DOM element, so `<icon />` would emit a literal <icon> and render nothing.
  icon: Icon,
  action,
  children,
  className,
  headerClassName,
  titleClassName,
  actionClassName,
  contentClassName,
  ...props
}: ReusableCardProps) {
  return (
    <Card
      className={cn(
        "h-full gap-3 border-slate-200/70 shadow-none dark:border-neutral-800",
        className,
      )}
      {...props}
    >
      {(title || action || Icon) && (
        // flex, not the grid CardHeader ships with: with one title and one
        // action, justify-between is the whole layout, and the grid's
        // `grid-cols-[1fr_auto]` stretches a title cell nothing is filling.
        <CardHeader
          className={cn(
            "flex justify-between",
            Icon ? "items-start" : "items-center",
            CARD_GUTTER,
            headerClassName,
          )}
        >
          {(title || Icon) && (
            <div className="flex min-w-0 gap-2">
              {Icon && (
                <span
                  aria-hidden="true"
                  className="flex shrink-0 items-start justify-center"
                >
                  <Icon className="size-5 shrink-0 text-primary" />
                </span>
              )}
              {title && (
                <CardTitle
                  className={cn(
                    "text-sm font-semibold tracking-tight text-foreground",
                    titleClassName,
                  )}
                >
                  {title}
                </CardTitle>
              )}
            </div>
          )}
          {action && (
            <CardAction className={actionClassName}>{action}</CardAction>
          )}
        </CardHeader>
      )}
      <CardContent className={cn(CARD_GUTTER, contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}
