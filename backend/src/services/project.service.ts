import { prisma } from "@/config/db.js";
import { ForbiddenError, NotFoundError } from "@/errors/app.error.js";
import { Prisma } from "@/generated/prisma/client.js";
import { TaskStatus, WorkspaceRole } from "@/generated/prisma/enums.js";
import {
  projectDetailDTO,
  projectDTO,
  projectListDTO,
  type projectListRow,
} from "@/helpers/dto.helper.js";
import type { ProjectSortField } from "@/validators/project.validator.js";

const PROJECT_CREATE_ROLES: WorkspaceRole[] = [
  WorkspaceRole.owner,
  WorkspaceRole.admin,
];

const projectSelect = {
  id: true,
  name: true,
  description: true,
  status: true,
  dueDate: true,
  timeSpent: true,
  workspaceId: true,
  createdAt: true,
  _count: { select: { members: true } },
} satisfies Prisma.ProjectSelect;

const projectDetailSelect = {
  ...projectSelect,
  _count: { select: { members: true, tasks: true } },
} satisfies Prisma.ProjectSelect;

const TOTAL_TASKS = Prisma.sql`COUNT(DISTINCT t."id")`;
const DONE_TASKS = Prisma.sql`COUNT(DISTINCT t."id") FILTER (WHERE t."status" = 'done'::"TaskStatus")`;

export type CreateProjectInput = {
  userId: string;
  workspaceId: string;
  name: string;
  description?: string;
  dueDate?: Date;
};

export type GetProjectInput = {
  userId: string;
  workspaceId: string;
  projectId: string;
};

export type GetProjectsInput = {
  userId: string;
  workspaceId: string;
  search?: string;
  page: number;
  limit: number;
  sortBy: ProjectSortField;
  sortOrder: "asc" | "desc";
};

const PROJECT_SORT_COLUMNS: Record<ProjectSortField, Prisma.Sql> = {
  name: Prisma.sql`p."name"`,
  status: Prisma.sql`p."status"`,
  timeSpent: Prisma.sql`p."timeSpent"`,
  createdAt: Prisma.sql`p."createdAt"`,
  dueDate: Prisma.sql`p."dueDate"`,
  totalTasks: TOTAL_TASKS,
  progress: Prisma.sql`${DONE_TASKS}::numeric / NULLIF(${TOTAL_TASKS}, 0)`,
};

const buildProjectOrderBy = (
  sortBy: ProjectSortField,
  sortOrder: "asc" | "desc",
): Prisma.Sql => {
  const direction = sortOrder === "asc" ? Prisma.sql`ASC` : Prisma.sql`DESC`;
  return Prisma.sql`ORDER BY ${PROJECT_SORT_COLUMNS[sortBy]} ${direction} NULLS LAST, p."id" DESC`;
};

export const fetchProjectsService = async ({
  userId,
  workspaceId,
  search,
  page,
  limit,
  sortBy,
  sortOrder,
}: GetProjectsInput) => {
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

  const where: Prisma.ProjectWhereInput = {
    workspaceId,
    members: { some: { userId } },
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const searchFilter = search
    ? Prisma.sql`AND (p."name" ILIKE ${`%${search}%`} OR p."description" ILIKE ${`%${search}%`})`
    : Prisma.empty;

  const listProjects = Prisma.sql`
    SELECT
      p."id",
      p."name",
      p."description",
      p."status",
      p."dueDate",
      p."timeSpent",
      p."workspaceId",
      p."createdAt",
      COUNT(DISTINCT pm."id")::int AS "members",
      ${TOTAL_TASKS}::int AS "totalTasks",
      ${DONE_TASKS}::int AS "completedTasks"
    FROM "Project" p
    LEFT JOIN "ProjectMember" pm ON pm."projectId" = p."id"
    LEFT JOIN "Task" t ON t."projectId" = p."id"
    WHERE p."workspaceId" = ${workspaceId}
      AND EXISTS (
        SELECT 1
        FROM "ProjectMember" caller
        WHERE caller."projectId" = p."id"
          AND caller."userId" = ${userId}
      )
      ${searchFilter}
    GROUP BY p."id"
    ${buildProjectOrderBy(sortBy, sortOrder)}
    LIMIT ${limit} OFFSET ${(page - 1) * limit}
  `;

  const [total, projects] = await prisma.$transaction([
    prisma.project.count({ where }),
    prisma.$queryRaw<projectListRow[]>(listProjects),
  ]);

  return {
    projects: projects.map(projectListDTO),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};

export const fetchProjectService = async ({
  userId,
  projectId,
  workspaceId,
}: GetProjectInput) => {
  // Same outer gate as the list: any workspace role may read, and it fails
  // identically whether the workspace is missing or the caller is not in it.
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

  // Belonging to the workspace is not belonging to the project. Checking this
  // before anything reads the project is what makes an unknown projectId fail
  // as 403 rather than 404: the response never confirms which ids are real.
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

  // Two queries because _count holds one entry per relation, so the task total
  // and the done subtotal cannot be asked for together. One transaction so both
  // come from the same snapshot: a task finishing between them would otherwise
  // let completedTasks exceed totalTasks and push progress past 100%.
  const [project, completedTasks] = await prisma.$transaction([
    prisma.project.findUnique({
      where: {
        id: projectId,
        workspaceId,
      },
      select: projectDetailSelect,
    }),
    prisma.task.count({
      where: { projectId, status: TaskStatus.done },
    }),
  ]);

  // Project membership says nothing about which workspace the project sits in,
  // so a real project addressed through the wrong workspaceId lands here.
  if (!project) throw new NotFoundError("Project not found");

  return projectDetailDTO(project, completedTasks);
};

export const createProjectService = async ({
  userId,
  workspaceId,
  name,
  description,
  dueDate,
}: CreateProjectInput) => {
  // One lookup proves the workspace exists, that the caller belongs to it, and
  // what their role is. Failing the same way for "no such workspace" and "not a
  // member" keeps the endpoint from leaking which workspace IDs are real.
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
    select: {
      role: true,
      workspace: {
        select: {
          ownerId: true,
        },
      },
    },
  });

  if (!membership) throw new ForbiddenError("No workspace access");

  if (!PROJECT_CREATE_ROLES.includes(membership.role))
    throw new ForbiddenError(
      "Only a workspace owner or admin can create a project",
    );

  // The creator and the workspace owner both join the project. The Set collapses
  // them when the creator is the owner, which would otherwise trip the
  // @@unique([projectId, userId]) constraint on ProjectMember.
  const memberIds = [...new Set([userId, membership.workspace.ownerId])];

  // Nested write: Prisma rolls back the project if any member insert fails, so
  // a project can never be persisted without its members.
  const project = await prisma.project.create({
    data: {
      name,
      description,
      dueDate,
      workspaceId,
      members: {
        create: memberIds.map((memberId) => ({ userId: memberId })),
      },
    },
    select: projectSelect,
  });

  return projectDTO(project);
};
