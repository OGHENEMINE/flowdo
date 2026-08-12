import { Fragment, type ReactNode } from "react";
import { Link } from "react-router";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";

export type CrumbItem = {
  /** ReactNode, not string, so a crumb can hold a Skeleton while its name loads. */
  label: ReactNode;
  /** In-app route. Omit on the last crumb — a page does not link to itself. */
  to?: string;
  /**
   * Renders the label as plain text rather than a link. A crumb with no `to`
   * is treated the same way: there is nowhere for it to go.
   */
  currentPage?: boolean;
};

/**
 * The app's one breadcrumb. Wraps the shadcn primitives so call sites pass data
 * — an array of crumbs — instead of assembling list/item/link/separator by hand
 * and each arriving at slightly different colours.
 *
 * Links are react-router `Link`s, not bare anchors: an `<a href>` inside an SPA
 * does a full document reload and throws away the query cache.
 */
export function ReusableBreadcrumb({
  crumbs,
  className,
}: {
  crumbs: readonly CrumbItem[];
  className?: string;
}) {
  return (
    <Breadcrumb className={cn("min-w-0", className)}>
      <BreadcrumbList className="min-w-0 flex-nowrap">
        {crumbs.map((crumb, index) => {
          const isCurrent = crumb.currentPage || !crumb.to;
          const isLast = index === crumbs.length - 1;

          return (
            // Index as key: a breadcrumb is a positional trail, so position is
            // the identity. Labels are ReactNode and cannot be keyed on.
            <Fragment key={index}>
              <BreadcrumbItem className={isCurrent ? "min-w-0" : "shrink-0"}>
                {isCurrent ? (
                  <BreadcrumbPage className="min-w-0 truncate text-foreground">
                    {crumb.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    asChild
                    className={cn(
                      "text-muted-foreground hover:text-foreground",
                      "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                    )}
                  >
                    <Link to={crumb.to!}>{crumb.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>

              {/* Between crumbs only — a trailing chevron points at nothing.
                  BreadcrumbSeparator defaults to a right chevron. */}
              {!isLast && <BreadcrumbSeparator className="shrink-0" />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
