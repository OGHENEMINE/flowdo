import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Task } from "./data/task";
import TasksCard from "./tasks-card";
import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
type Props = {
  tasks: Task[];
  column: {
    id: string;
    title: string;
  };
};
const KanbanColumn = ({ tasks, column }: Props) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });
  return (
    <div
      ref={setNodeRef}
      className={cn("flex flex-col gap-4", {
        "bg-slate-100 dark:bg-neutral-800/45": isOver,
      })}
    >
      <div className="flex items-center justify-between bg-white dark:bg-neutral-800/45 shadow-sm pl-4 pr-1 py-1.5 rounded-md">
        <h2
          className={cn(
            " font-medium flex items-baseline gap-2",
          )}
        >
          <span
            className={cn("size-3 border dark:border-sidebar rounded-full", {
              "bg-red-500/60 ring-1 ring-red-500/60":
                column.title.toLowerCase() === "to do",
              "bg-blue-500/80 ring-1 ring-blue-500/80":
                column.title.toLowerCase() === "in progress",
              "bg-yellow-500/80 ring-1 ring-yellow-500/80":
                column.title.toLowerCase() === "on hold",
              "bg-green-500/80 ring-1 ring-green-500/80":
                column.title.toLowerCase() === "done",
            })}
          />
          {column.title}{" "}
          <span
            className={cn(
              "ml-3 text-base rounded-sm inline-block px-2 h-auto",
              {
                "bg-red-500/10 text-red-500/70":
                  column.title.toLowerCase() === "to do",
                "bg-blue-500/10 text-blue-500/70":
                  column.title.toLowerCase() === "in progress",
                "bg-yellow-400/20 text-yellow-500/70":
                  column.title.toLowerCase() === "on hold",
                "bg-green-600/10 text-green-500/70":
                  column.title.toLowerCase() === "done",
              },
            )}
          >
            {tasks.length}
          </span>
        </h2>
        <Button
          variant="ghost"
          size="icon-sm"
          className="cursor-pointer hover:bg-primary/80! text-muted-foreground hover:text-white"
        >
          <Plus className="size-5" />
        </Button>
      </div>
      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-3">
          {tasks.map((task) => (
            <TasksCard key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
};

export default KanbanColumn;
