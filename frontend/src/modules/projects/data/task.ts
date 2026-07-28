export const fakeTasks: Task[] = [
  // TODO
  {
    id: "task-1",
    title: "Set up project structure",
    description: "Initialize folders, routing, and layout structure.",
    status: "todo",
    order: 0,
    priority: "medium",
    assignee: "John Doe",
    dueDate: "2026-02-12",
  },
  {
    id: "task-2",
    title: "Design Kanban UI layout",
    description: "Create responsive board layout for desktop and tablet.",
    status: "todo",
    order: 1,
    priority: "high",
    assignee: "John Doe",
    dueDate: "2026-02-14",
  },

  // IN PROGRESS
  {
    id: "task-3",
    title: "Implement drag and drop",
    description: "Integrate dnd-kit with column sorting logic.",
    status: "in_progress",
    order: 0,
    priority: "high",
    assignee: "John Doe",
    dueDate: "2026-02-15",
  },
  {
    id: "task-4",
    title: "Create task modal",
    description: "Modal for creating and editing tasks.",
    status: "in_progress",
    order: 1,
    priority: "medium",
    assignee: "John Doe",
    dueDate: "2026-02-18",
  },

  // ON HOLD
  {
    id: "task-5",
    title: "Add notifications system",
    description: "Research real-time updates using websockets.",
    status: "on_hold",
    order: 0,
    priority: "low",
    assignee: "John Doe",
    dueDate: "2026-02-25",
  },

  // DONE
  {
    id: "task-6",
    title: "Create authentication flow",
    description: "Login, register, and protected routes implemented.",
    status: "done",
    order: 0,
    priority: "high",
    assignee: "John Doe",
    dueDate: "2026-02-05",
  },
  {
    id: "task-7",
    title: "Set up dark mode theme",
    description: "Add theme toggle and persist user preference.",
    status: "done",
    order: 1,
    priority: "medium",
    assignee: "John Doe",
    dueDate: "2026-02-06",
  },
];

export const columns = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "on_hold", title: "On Hold" },
  { id: "done", title: "Done" },
]


export type TaskStatus = 
  | "todo"
  | "in_progress"
  | "on_hold"
  | "done";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  order: number;
  priority?: "low" | "medium" | "high";
  assignee?: string;
  dueDate?: string;
}
