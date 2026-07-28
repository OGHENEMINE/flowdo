import { prisma } from "@/config/db.js";
import { ForbiddenError } from "@/errors/app.error.js";
import { Prisma } from "@/generated/prisma/client.js";
import { WorkspaceRole } from "@/generated/prisma/enums.js";
import { projectDTO } from "@/helpers/dto.helper.js";
import type { ProjectSortField } from "@/validators/project.validator.js";

const PROJECT_CREATE_ROLES: WorkspaceRole[] = [
  WorkspaceRole.owner,
  WorkspaceRole.admin,
];

// Single source of truth for the shape projectDTO consumes. Sharing it between
// create and list means the DTO can never drift from one of the queries.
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

export type CreateProjectInput = {
  userId: string;
  workspaceId: string;
  name: string;
  description?: string;
  dueDate?: Date;
};

export type GetProjectsInput = {
  userId: string;
  workspaceId: string;
  page: number;
  limit: number;
  sortBy: ProjectSortField;
  sortOrder: Prisma.SortOrder;
};

const buildProjectOrderBy = (
  sortBy: ProjectSortField,
  sortOrder: Prisma.SortOrder,
): Prisma.ProjectOrderByWithRelationInput[] => {
  // uuid v7 ids are time-ordered, so this is a stable tiebreaker. Without it,
  // rows that tie on the sort field (every project shares status "active") can
  // reshuffle between pages, so offset paging silently skips and duplicates.
  const tiebreaker: Prisma.ProjectOrderByWithRelationInput = { id: "desc" };

  switch (sortBy) {
    case "name":
      return [{ name: sortOrder }, tiebreaker];
    case "status":
      return [{ status: sortOrder }, tiebreaker];
    case "timeSpent":
      return [{ timeSpent: sortOrder }, tiebreaker];
    case "createdAt":
      return [{ createdAt: sortOrder }, tiebreaker];
    case "dueDate":
      // dueDate is nullable, so undated projects sort last in both directions
      // rather than crowding the top of a desc sort.
      return [{ dueDate: { sort: sortOrder, nulls: "last" } }, tiebreaker];
  }
};

export const fetchProjectsService = async ({
  userId,
  workspaceId,
  page,
  limit,
  sortBy,
  sortOrder,
}: GetProjectsInput) => {
  // Same gate as create, except every role may read: membership alone
  // authorizes, and it fails identically whether the workspace is missing or
  // the caller simply is not in it.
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

  // workspaceId is always constrained here, so a caller can never page through
  // projects belonging to a workspace they are not a member of.
  const where: Prisma.ProjectWhereInput = { workspaceId };

  // One transaction so the count and the rows come from the same snapshot,
  // otherwise a concurrent insert makes total disagree with the page contents.
  const [total, projects] = await prisma.$transaction([
    prisma.project.count({ where }),
    prisma.project.findMany({
      where,
      orderBy: buildProjectOrderBy(sortBy, sortOrder),
      skip: (page - 1) * limit,
      take: limit,
      select: projectSelect,
    }),
  ]);

  return {
    projects: projects.map(projectDTO),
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
