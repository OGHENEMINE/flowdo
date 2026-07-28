import { useMemo, useState } from "react";
import { columns, fakeTasks, type Task } from "./data/task";
import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import KanbanColumn from "./kanban-column";
import { arrayMove } from "@dnd-kit/sortable";

const KanbanView = () => {
  const [tasks, setTasks] = useState(fakeTasks);
  const groupedTasks = useMemo(() => {
    return columns.reduce(
      (acc, column) => {
        //TODO: update the task here to a valid api data later
        acc[column.id] =
          tasks
            ?.filter((task) => task.status === column.id)
            .sort((a, b) => a.order - b.order) || [];
        return acc;
      },
      {} as Record<string, Task[]>,
    );
  }, [tasks]);

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    const activeTask = tasks.find((task) => task.id === active.id);
    const overTask = tasks.find((task) => task.id === over.id);

    if (!activeTask || !overTask) return;

    const activeColumn = activeTask.status;
    const overColumn = overTask.status;

    if (activeColumn === overColumn) {
      setTasks((tasks) => {
        const originalTaskIndex = tasks.findIndex(
          (task) => task.id === active.id,
        );
        const newTaskIndex = tasks.findIndex((task) => task.id === over.id);
        return arrayMove(tasks, originalTaskIndex, newTaskIndex);
      });
    } else {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((task) => task.id === active.id);
        tasks[activeIndex].status = overColumn;
        return arrayMove(tasks, activeIndex, activeIndex);
      });
    }
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    const activeTask = tasks.find((task) => task.id === active.id);
    const overTask = tasks.find((task) => task.id === over.id);

    if (!activeTask || !overTask) return;

    const activeColumn = activeTask.status;
    const overColumn = overTask.status;

    if (activeColumn === overColumn) return;

    setTasks((tasks) => {
      const activeIndex = tasks.findIndex((task) => task.id === active.id);
      tasks[activeIndex].status = overColumn;
      return arrayMove(tasks, activeIndex, activeIndex);
    });
  };

  return (
    <DndContext
      collisionDetection={closestCorners}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
    >
      <div className="h-full grid grid-cols-4 gap-4">
        {columns.map((column) => (
          <KanbanColumn
            key={column.id}
            column={column}
            tasks={groupedTasks[column.id]}
          />
        ))}
      </div>
    </DndContext>
  );
};

export default KanbanView;
