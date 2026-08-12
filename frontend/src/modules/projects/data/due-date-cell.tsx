import { cn } from "@/lib/utils";
import { useDateFormatter } from "@/utils/format-date";

/**
 * A nullable due date in the user's chosen date format, shared by the projects
 * table and the tasks table — the two rendered the same value through two
 * different hardcoded patterns before.
 *
 * Its own file, and a named component rather than formatting inline in `cell`,
 * for two reasons the linter is right about: reading the preference is a hook,
 * and a lowercase `cell` function is not something rules-of-hooks can recognise
 * as a component even though TanStack mounts it as one; and a component sitting
 * in a module that exports column factories breaks fast refresh.
 *
 * Null, empty and unparseable values are all `formatDate`'s problem — date-fns
 * threw RangeError on them, and a throw during render takes the whole table
 * down rather than just this cell.
 */
export const DueDateCell = ({
  value,
  className,
}: {
  value: string | null;
  className?: string;
}) => {
  const formatDate = useDateFormatter();

  return (
    <p className={cn(!value && "text-muted-foreground", className)}>
      {formatDate(value)}
    </p>
  );
};
