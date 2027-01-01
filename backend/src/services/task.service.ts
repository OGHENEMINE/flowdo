import { prisma } from "@/config/db.js";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "@/errors/app.error.js";
import { Prisma } from "@/generated/prisma/client.js";
import type { TaskPriority, TaskStatus } from "@/generated/prisma/enums.js";
import { taskDTO } from "@/helpers/dto.helper.js";
import {
  TASK_VIEW_LIMITS,
  type TaskView,
} from "@/validators/task.validator.js";

const taskSelect = {
  id: true,
  title: true,
  description: true,
  status: true,
  priority: true,
  dueDate: true,
  timeSpent: true,
  position: true,
  projectId: true,
  workspaceId: true,
  createdAt: true,
  updatedAt: true,
  assignee: { select: { id: true, firstname: true, lastname: true } },
  project: { select: { id: true, name: true } },
} satisfies Prisma.TaskSelect;

export type GetTasksInput = {
  userId: string;
  workspaceId: string;
  projectId?: string;
  assigneeId?: string | null;
  view: TaskView;
  status?: TaskStatus;
  search?: string;
  page?: number;
  cursor?: string;
  limit?: number;
};

export const fetchTasksService = async ({
  userId,
  workspaceId,
  projectId,
  assigneeId,
  view,
  status,
  search,
  page,
  cursor,
  limit,
}: GetTasksInput) => {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
    select: { id: true },
  });

  if (!membership) throw new ForbiddenError("No workspace access");

  if (projectId) {
    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
        workspaceId,
      },
      select: { id: true },
    });

    if (!project) throw new NotFoundError("Project not found");

    const projectMembership = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId,
        },
      },
      select: { id: true },
    });

    if (!projectMembership) throw new ForbiddenError("No project access");
  }

  const projectScope: Prisma.TaskWhereInput = projectId
    ? { projectId }
    : {
        OR: [
          { projectId: null },
          { project: { members: { some: { userId } } } },
        ],
      };

  const where: Prisma.TaskWhereInput = {
    workspaceId,
    ...(status ? { status } : {}),
    ...(assigneeId !== undefined ? { assigneeId } : {}),
    ...(search
      ? {
          AND: [
            {
              OR: [
                { title: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
              ],
            },
          ],
        }
      : {}),
    ...projectScope,
  };

  const pageSize = limit ?? TASK_VIEW_LIMITS[view];

  if (view === "kanban") {
    const cursorTask = cursor
      ? await prisma.task.findFirst({
          where: { id: cursor, workspaceId, ...projectScope },
          select: { position: true },
        })
      : null;

    if (cursor && !cursorTask)
      throw new BadRequestError("Cursor no longer exists; reload the board");

    const boardWhere: Prisma.TaskWhereInput = cursorTask
      ? {
          AND: [
            where,
            {
              OR: [
                { position: { lt: cursorTask.position } },
                { position: cursorTask.position, id: { lt: cursor } },
              ],
            },
          ],
        }
      : where;

    const rows = await prisma.task.findMany({
      where: boardWhere,
      select: taskSelect,
      orderBy: [{ position: "desc" }, { id: "desc" }],
      take: pageSize + 1,
    });

    const hasNextPage = rows.length > pageSize;
    const tasks = hasNextPage ? rows.slice(0, pageSize) : rows;
    const total = cursor ? null : await prisma.task.count({ where });

    return {
      tasks: tasks.map(taskDTO),
      pagination: {
        limit: pageSize,
        total,
        nextCursor: hasNextPage ? tasks[tasks.length - 1].id : null,
        hasNextPage,
      },
    };
  }

  const currentPage = page ?? 1;

  const [total, tasks] = await prisma.$transaction([
    prisma.task.count({ where }),
    prisma.task.findMany({
      where,
      select: taskSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    tasks: tasks.map(taskDTO),
    pagination: {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      hasNextPage: currentPage * pageSize < total,
      hasPreviousPage: currentPage > 1,
    },
  };
};

export type CreateTaskInput = {
  userId: string;
  workspaceId: string;
  title: string;
  description?: string;
  projectId?: string;
  assigneeId?: string;
  priority?: TaskPriority;
  dueDate?: Date;
};

export const createTaskService = async ({
  userId,
  workspaceId,
  title,
  description,
  projectId,
  assigneeId,
  priority,
  dueDate,
}: CreateTaskInput) => {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
    select: { id: true },
  });

  if (!membership) throw new ForbiddenError("No workspace access");

  if (projectId) {
    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
        workspaceId,
      },
      select: { id: true },
    });

    if (!project) throw new NotFoundError("Project not found");

    const projectMembership = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId,
        },
      },
      select: { id: true },
    });

    if (!projectMembership) throw new ForbiddenError("No project access");
  }

  if (assigneeId) {
    const assigneeWorkspaceMembership = await prisma.workspaceMember.findUnique(
      {
        where: {
          workspaceId_userId: {
            workspaceId,
            userId: assigneeId,
          },
        },
        select: { id: true },
      },
    );

    if (!assigneeWorkspaceMembership)
      throw new BadRequestError("Assignee is not a member of this workspace");

    if (projectId) {
      const assigneeProjectMembership = await prisma.projectMember.findUnique({
        where: {
          projectId_userId: {
            projectId,
            userId: assigneeId,
          },
        },
        select: { id: true },
      });

      if (!assigneeProjectMembership)
        throw new BadRequestError("Assignee is not a member of this project");
    }
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      projectId,
      assigneeId,
      priority,
      dueDate,
      workspaceId,
      // Seeded from the clock rather than left at the column default, so a
      // brand new task sorts above the existing ones and every card starts with
      // a distinct value — midpoints between two zeroes would all be zero.
      position: Date.now(),
    },
    select: taskSelect,
  });

  return taskDTO(task);
};

export type UpdateTaskInput = {
  userId: string;
  workspaceId: string;
  taskId: string;
  // Absent means "leave alone"; null means "clear". The two are distinguishable
  // here because the validator preserves that difference.
  data: {
    title?: string;
    description?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority | null;
    assigneeId?: string | null;
    dueDate?: Date | null;
    position?: number;
    timeSpent?: number;
  };
};

export const updateTaskService = async ({
  userId,
  workspaceId,
  taskId,
  data,
}: UpdateTaskInput) => {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
    select: { id: true },
  });

  if (!membership) throw new ForbiddenError("No workspace access");

  const task = await prisma.task.findFirst({
    where: { id: taskId, workspaceId },
    select: { id: true, projectId: true, status: true },
  });

  if (!task) throw new NotFoundError("Task not found");

  if (task.projectId) {
    const projectMembership = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId: task.projectId,
          userId,
        },
      },
      select: { id: true },
    });

    if (!projectMembership) throw new ForbiddenError("No project access");
  }

  if (data.assigneeId) {
    const assigneeWorkspaceMembership = await prisma.workspaceMember.findUnique(
      {
        where: {
          workspaceId_userId: {
            workspaceId,
            userId: data.assigneeId,
          },
        },
        select: { id: true },
      },
    );

    if (!assigneeWorkspaceMembership)
      throw new BadRequestError("Assignee is not a member of this workspace");

    if (task.projectId) {
      const assigneeProjectMembership = await prisma.projectMember.findUnique({
        where: {
          projectId_userId: {
            projectId: task.projectId,
            userId: data.assigneeId,
          },
        },
        select: { id: true },
      });

      if (!assigneeProjectMembership)
        throw new BadRequestError("Assignee is not a member of this project");
    }
  }

  const isStatusChanging =
    data.status !== undefined && data.status !== task.status;

  const completedAt = isStatusChanging
    ? data.status === "done"
      ? { completedAt: new Date() }
      : task.status === "done"
        ? { completedAt: null }
        : {}
    : {};

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: { ...data, ...completedAt },
    select: taskSelect,
  });

  return taskDTO(updated);
};
