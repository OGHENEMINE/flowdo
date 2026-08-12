import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Task } from "@/services/task/task.type";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
// Maximize3, not Eye. An eye means *watch / subscribe* in this product category
// (Jira watchers, GitHub watch) and *show-hide* everywhere else; the item opens
// the task's detail view, which is an expand.
import { Maximize3, Trash } from "iconsax-reactjs";
// Iconsax has no vertical three-dot glyph — `More` is horizontal and `More2` is
// triangular — so this is one of the few places Lucide is the right answer. It
// is also what both existing actions menus already use.
import { MoreVertical } from "lucide-react";

/**
 * `onViewTask` rather than a modal owned by the card. The modal used to be
 * rendered here, and React replays events from a portal up the *React* tree, not
 * the DOM tree — so every click inside the dialog arrived at this card's dnd-kit
 * listeners, and Close and Cancel were swallowed by the drag sensor. The board
 * owns it now, exactly as the list view's table does.
 */
const TasksCard = ({
  task,
  onViewTask,
}: {
  task: Task;
  onViewTask: (task: Task) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const assignee = task.assignee;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      // Named explicitly, after dnd-kit's attributes: the card is a role="button"
      // and would otherwise take its name from its contents — which now include
      // the actions button's own label, so the card announced the task title
      // twice.
      aria-label={task.title}
      className={cn(
        "rounded-sm border shadow-sm border-border bg-card p-3 text-sm text-card-foreground",
        "flex flex-col gap-3",
        "cursor-grab active:cursor-grabbing",
        "transition-colors duration-150 hover:border-primary/40",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
      )}
    >
      <div className="flex items-start gap-2">
        <p
          title={task.title}
          className="line-clamp-4 min-w-0 flex-1 wrap-break-word first-letter:uppercase"
        >
          {task.title}
        </p>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Open actions for ${task.title}`}
              onPointerDown={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
              className="-my-1 size-7 shrink-0 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <MoreVertical className="size-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="center"
            className="w-24 rounded-none"
            onPointerDown={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <DropdownMenuItem
              className="cursor-pointer"
              onSelect={() => onViewTask(task)}
            >
              <Maximize3 className="size-4" aria-hidden="true" />
              View
            </DropdownMenuItem>

            <DropdownMenuSeparator />
           
            <DropdownMenuItem className="cursor-pointer" variant="destructive">
              <Trash className="size-4" aria-hidden="true" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* The meta row: who owns this, and whatever else lands here later — due
          date, priority, labels. mt-auto pins it to the bottom whether the
          title ran to one line or four, without taking it out of flow; an
          absolutely positioned row is what this card used to have, and it sat
          on top of any title long enough to wrap.

          h-7 rather than letting it collapse: the row is empty on an
          unassigned task, and an explicit 28px — the avatar's own height — is
          what keeps that card the same height as an assigned one. That parity
          used to be bought with a min-h on the card, which had to be
          re-derived by hand every time the padding changed. */}
      <div className="mt-auto flex h-7 items-center justify-end">
        {assignee && (
          <UserAvatar
            firstname={assignee.firstname}
            lastname={assignee.lastname}
            className="size-7"
          />
        )}
      </div>
    </div>
  );
};

export default TasksCard;
