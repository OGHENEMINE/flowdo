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
    // Belonging to the workspace is not belonging to the project. Checked before
    // anything reads the project, which is what makes an unknown projectId fail
    // as 403 rather than 404 — the same order fetchProjectService uses.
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

    // Project membership says nothing about which workspace the project sits in,
    // so a real project addressed through the wrong workspaceId lands here
    // instead of quietly returning that project's tasks under this workspace.
    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
        workspaceId,
      },
      select: { id: true },
    });

    if (!project) throw new NotFoundError("Project not found");
  }

  const where: Prisma.TaskWhereInput = {
    workspaceId,
    // Only narrows when the client asked for a column. Kanban sends it once per
    // column; the table leaves it off and pages across all statuses.
    ...(status ? { status } : {}),
    // Narrowing only — never an ordering. "Just my tasks" is the same query with
    // one more equality, so it costs the board nothing and stays identical
    // across both views. A caller may filter by any member's id, not only their
    // own: the gates below already decide which tasks are visible at all, so
    // this cannot widen what a non-member can reach.
    //
    // Compared against undefined, not for truthiness: null is a meaningful value
    // here — the unassigned filter — and a falsy check would silently drop it
    // and answer with every task instead.
    ...(assigneeId !== undefined ? { assigneeId } : {}),
    // Case-insensitive substring over title/description. Nested under AND rather
    // than spread in as another OR: the no-project branch below already puts an
    // OR on this object, and two OR keys would silently drop the first — the same
    // trap the kanban boardWhere guards against. AND joins its entries, so this
    // reads as (title OR description) AND (membership OR). Empty string is no
    // filter, so a blank box adds no predicate.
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
    ...(projectId
      ? // Both ids, not just the project: the pair is what the gate above
        // authorised, and a task carries its own workspaceId independently of
        // its project's.
        { projectId }
      : {
          // No project named, so the list spans the workspace — and workspace
          // membership alone must not surface tasks from projects the caller
          // cannot see. Same rule fetchProjectsService applies to projects,
          // expressed as a filter rather than a refusal. Project-less tasks have
          // no project members to check, so the workspace gate is the only one
          // they can have.
          OR: [
            { projectId: null },
            { project: { members: { some: { userId } } } },
          ],
        }),
  };

  // An explicit ?limit= still wins over either view's default.
  const pageSize = limit ?? TASK_VIEW_LIMITS[view];

  if (view === "kanban") {
    // The cursor stays a task id on the wire, and its position is resolved
    // here. Sending both would push the composite key into the client and make
    // every caller reproduce the ordering rule.
    //
    // Scoped to the workspace so a task the caller cannot see is not usable as
    // an anchor. A cursor that no longer resolves is rejected rather than
    // ignored: silently restarting from the top would re-serve page one forever
    // to a column that is scrolling.
    const cursorTask = cursor
      ? await prisma.task.findFirst({
          where: { id: cursor, workspaceId },
          select: { position: true },
        })
      : null;

    if (cursor && !cursorTask)
      throw new BadRequestError("Cursor no longer exists; reload the board");

    // Keyset, not offset. A board is mutated by ordinary use — dragging a card
    // changes its status, which moves it between columns — so the rows before an
    // offset shift while the column is being scrolled, and OFFSET then re-sends
    // rows already held or steps over rows never seen. Anchoring on the last id
    // instead makes the next page independent of anything inserted or moved
    // above it.
    //
    // id is the anchor because it is uuid v7: unique, time-ordered, and already
    // the primary key. createdAt is TIMESTAMP(3), so ties are ordinary on a bulk
    // insert and it would need a tiebreaker column dragged through the cursor.
    // Ordering by id alone is the same creation order the list view shows.
    // Nested under AND rather than spread in: `where` already carries its own
    // OR for the no-project case, and two OR keys on one object would silently
    // drop the first.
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
      // position is the user's own ordering; id breaks ties, which repeated
      // midpoint drops can produce. Both descending, so a column reads
      // newest-first until someone drags something.
      orderBy: [{ position: "desc" }, { id: "desc" }],
      // One more than asked for: if it comes back, there is another page. That
      // answers hasNextPage without a second COUNT on every scroll.
      take: pageSize + 1,
    });

    const hasNextPage = rows.length > pageSize;
    const tasks = hasNextPage ? rows.slice(0, pageSize) : rows;

    // The column's badge needs a total, but only the first request does: every
    // scroll after that reuses the number the client already holds. Counting on
    // each fetch is the one part of infinite scroll that stays O(n).
    const total = cursor ? null : await prisma.task.count({ where });

    return {
      tasks: tasks.map(taskDTO),
      pagination: {
        limit: pageSize,
        total,
        // Read from the row rather than recomputed, so the anchor is always a
        // row the client actually received.
        nextCursor: hasNextPage ? tasks[tasks.length - 1].id : null,
        hasNextPage,
      },
    };
  }

  // A numbered table pager genuinely needs offsets: "jump to page 7" has no
  // cursor expression, and totalPages has to be known to render the control.
  const currentPage = page ?? 1;

  // One transaction so the count and the rows come from the same snapshot,
  // otherwise a concurrent insert makes total disagree with the page contents.
  //
  // uuid v7 ids are time-ordered, so id is a stable tiebreaker: without it, rows
  // created in the same tick can reshuffle between pages and offset paging then
  // silently skips and duplicates.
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

    const project = await prisma.project.findUnique({
      where: {
        id: projectId,
        workspaceId,
      },
      select: { id: true },
    });

    if (!project) throw new NotFoundError("Project not found");
  }

  if (assigneeId) {
    const assigneeWorkspaceMembership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: assigneeId,
        },
      },
      select: { id: true },
    });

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

  // status rides along on the lookup the permission checks already need, so
  // knowing what the task was before this patch costs no extra round trip.
  const task = await prisma.task.findFirst({
    where: { id: taskId, workspaceId },
    select: { id: true, projectId: true, status: true },
  });

  if (!task) throw new NotFoundError("Task not found");

  // Writing to a project's task needs the same membership reading it does,
  // otherwise a workspace member could drag cards on a board they cannot open.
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

  // Only when an assignee is actually being set. Explicitly compared against
  // null so that clearing the assignee skips the check rather than looking up a
  // membership for nobody.
  if (data.assigneeId) {
    const assigneeWorkspaceMembership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: data.assigneeId,
        },
      },
      select: { id: true },
    });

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

  // completedAt is the one field the client never sends: it is derived here
  // from the status transition, so the analytics read can trust it.
  //
  // The guard is the whole point. Only a real change of status touches the
  // date, which is what keeps renaming a finished task — or moving it between
  // two non-done columns — from reporting it as completed all over again. An
  // absent status, or one equal to what is already stored, leaves the key off
  // `data` entirely, and Prisma reads an absent key as "unchanged".
  const isStatusChanging =
    data.status !== undefined && data.status !== task.status;

  const completedAt = isStatusChanging
    ? data.status === "done"
      ? { completedAt: new Date() }
      : // Leaving done clears it, so a task finished by mistake and dragged
        // back out stops counting towards the day it was dropped on.
        task.status === "done"
        ? { completedAt: null }
        : {}
    : {};

  // The rest of `data` is passed straight through: the validator has already
  // reduced it to known keys, and Prisma reads an absent key as "unchanged"
  // and an explicit null as "set null" — the same two meanings the request
  // carries.
  const updated = await prisma.task.update({
    where: { id: taskId },
    data: { ...data, ...completedAt },
    select: taskSelect,
  });

  return taskDTO(updated);
};
