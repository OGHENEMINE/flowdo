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

// The shape projectDTO consumes for a single created project. The list endpoint
// deliberately does not share this: it needs task counts aggregated across a
// join, which _count cannot express (Prisma allows only one count per relation,
// so a total and a filtered total of the same relation are impossible together).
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

// Detail answers with the same fields a list row does, so it needs the task
// total next to the member count. The done subtotal cannot join them: _count
// keys by relation, so a filtered tasks entry would collide with this one.
const projectDetailSelect = {
  ...projectSelect,
  _count: { select: { members: true, tasks: true } },
} satisfies Prisma.ProjectSelect;

// Both counts appear twice — once in the SELECT list, once in the progress sort
// expression — so they are defined once here and interpolated. Prisma splices a
// nested Prisma.Sql in as SQL rather than binding it as a parameter.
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
  // NULLIF makes a project with no tasks sort as NULL rather than as 0%: it is
  // unstarted, not least-progressed, and NULLS LAST then keeps it out of the
  // way in both directions — the same treatment undated projects get.
  progress: Prisma.sql`${DONE_TASKS}::numeric / NULLIF(${TOTAL_TASKS}, 0)`,
};

const buildProjectOrderBy = (
  sortBy: ProjectSortField,
  sortOrder: "asc" | "desc",
): Prisma.Sql => {
  // uuid v7 ids are time-ordered, so this is a stable tiebreaker. Without it,
  // rows that tie on the sort field can reshuffle between pages, so offset
  // paging silently skips and duplicates. Progress makes that far more likely
  // than the other fields do, since whole workspaces sit at 0% or 100%.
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

  // Belonging to the workspace is not belonging to the project, so the list is
  // narrowed to the projects the caller is a member of. Detail enforces the same
  // rule by refusing; a list expresses it as a filter instead, answering with
  // what is visible rather than 403-ing over projects it would never name.
  // workspaceId stays constrained alongside it, so a caller can never page
  // through projects belonging to a workspace they are not a member of.
  const where: Prisma.ProjectWhereInput = {
    workspaceId,
    members: { some: { userId } },
    // Mirrors the ILIKE fragment in the raw query below. count and the rows come
    // from two separate statements, so the search predicate has to be applied to
    // both or total stops matching the page it describes. Only one OR key here,
    // so spreading it in is safe — unlike the task where, this object has no
    // other OR. Empty string is no filter.
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  // Case-insensitive substring over name/description, spliced in only when a
  // term was given so an empty search adds no predicate. The pattern is bound,
  // not interpolated, so a term containing % or _ is passed as data — those act
  // as ILIKE wildcards (the same behaviour the task query's `contains` has),
  // never as SQL. Kept in sync with the `where` above by construction.
  const searchFilter = search
    ? Prisma.sql`AND (p."name" ILIKE ${`%${search}%`} OR p."description" ILIKE ${`%${search}%`})`
    : Prisma.empty;

  // Raw SQL rather than findMany because progress is an aggregate the database
  // has to compute before ORDER BY runs. The two LEFT JOINs each multiply rows,
  // so every count is DISTINCT; ::int keeps them out of bigint, which the pg
  // adapter would otherwise hand back. The composed fragment is passed as one
  // argument so the whole statement is parameterised in a single step.
  //
  // Membership is an EXISTS rather than a userId condition on the pm join
  // because pm feeds the member count: narrowing it to the caller would report
  // every project as having exactly one member. EXISTS also adds no rows to
  // GROUP BY. It has to mirror the `where` above — the count and the rows come
  // from separate queries, so if the two rules drift, total stops matching the
  // page it describes.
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

  // One transaction so the count and the rows come from the same snapshot,
  // otherwise a concurrent insert makes total disagree with the page contents.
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
