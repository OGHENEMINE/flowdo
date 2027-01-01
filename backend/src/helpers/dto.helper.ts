import { Prisma, User } from "@/generated/prisma/client.js";

type userWithWorkSpace = Prisma.UserGetPayload<{
  include: {
    workspaceMembers: {
      include: {
        workspace: true;
      };
    };
  };
}>;

type projectWithMemberCount = Prisma.ProjectGetPayload<{
  select: {
    id: true;
    name: true;
    description: true;
    status: true;
    dueDate: true;
    timeSpent: true;
    workspaceId: true;
    createdAt: true;
    _count: { select: { members: true } };
  };
}>;

// The columns both project responses share. Deriving it from the select above
// rather than restating it means the two DTOs below cannot drift apart on the
// fields they have in common.
type projectBaseFields = Omit<projectWithMemberCount, "_count">;

// One row of the raw aggregate query behind the project list. Every count is
// cast to int in SQL, so they arrive as numbers and not as bigints.
export type projectListRow = projectBaseFields & {
  members: number;
  totalTasks: number;
  completedTasks: number;
};

const projectBaseDTO = (project: projectBaseFields) => ({
  id: project.id,
  name: project.name,
  description: project.description,
  status: project.status,
  dueDate: project.dueDate,
  timeSpent: project.timeSpent,
  workspaceId: project.workspaceId,
  createdAt: project.createdAt,
});

// Create returns no task counts on purpose: a brand new project has none, and
// the client invalidates the list rather than reusing this row, so shipping a
// pair of zeroes would only invite callers to treat the two shapes as one.
export const projectDTO = (project: projectWithMemberCount) => ({
  ...projectBaseDTO(project),
  members: project._count.members,
});

export const projectListDTO = (project: projectListRow) => ({
  ...projectBaseDTO(project),
  members: project.members,
  totalTasks: project.totalTasks,
  completedTasks: project.completedTasks,
});

// What findUnique hands back for a single project. Derived from the base fields
// rather than restated as a ProjectGetPayload, so it tracks the select above.
type projectWithTaskCounts = projectBaseFields & {
  _count: { members: number; tasks: number };
};

// Detail answers with exactly the keys a list row does, so the client can hold
// one project type for both views. The done count arrives as its own argument
// because _count takes a single entry per relation: a filtered tasks count
// cannot sit alongside the total one, so the service counts it separately.
export const projectDetailDTO = (
  project: projectWithTaskCounts,
  completedTasks: number,
) => ({
  ...projectBaseDTO(project),
  members: project._count.members,
  totalTasks: project._count.tasks,
  completedTasks,
});

type taskWithRelations = Prisma.TaskGetPayload<{
  select: {
    id: true;
    title: true;
    description: true;
    status: true;
    priority: true;
    dueDate: true;
    timeSpent: true;
    position: true;
    projectId: true;
    workspaceId: true;
    createdAt: true;
    updatedAt: true;
    assignee: { select: { id: true; firstname: true; lastname: true } };
    project: { select: { id: true; name: true } };
  };
}>;

// projectId is kept even when null rather than omitted: null is the answer to
// "which project" for a workspace-level task, and the client cannot otherwise
// tell that apart from a field the endpoint declined to send. The assignee is
// nested rather than flattened to a name so the client can key off the id —
// two people can share a display name.
export const taskDTO = (task: taskWithRelations) => ({
  id: task.id,
  title: task.title,
  description: task.description,
  status: task.status,
  priority: task.priority,
  dueDate: task.dueDate,
  timeSpent: task.timeSpent,
  position: task.position,
  projectId: task.projectId,
  workspaceId: task.workspaceId,
  createdAt: task.createdAt,
  // Prisma maintains this on every write, so it is the one "when did this last
  // move" the client can show without the app tracking edits itself.
  updatedAt: task.updatedAt,
  assignee: task.assignee,
  // Nested for the same reason the assignee is: the id travels with the name, so
  // the client can link to the project rather than match on a display string.
  // `projectId` above stays — it is what a write sends back — and this is the
  // readable half of the same relation.
  project: task.project,
});

export const registerUserDTO = (user: User) => ({
  id: user.id,
  email: user.email,
  firstname: user.firstname,
  lastname: user.lastname,
  createdAt: user.createdAt,
});

export const loginUserDTO = (user: userWithWorkSpace) => ({
  id: user.id,
  email: user.email,
  firstname: user.firstname,
  lastname: user.lastname,
  workspaces: user.workspaceMembers.map((workspaceMember) => ({
    id: workspaceMember.workspace.id,
    name: workspaceMember.workspace.name,
    isPersonal: workspaceMember.workspace.isPersonal,
  })),
  createdAt: user.createdAt,
});

export const userProfileDTO = (user: userWithWorkSpace) => ({
  id: user.id,
  email: user.email,
  firstname: user.firstname,
  lastname: user.lastname,
  workspaces: user.workspaceMembers.map((workspaceMember) => ({
    id: workspaceMember.workspace.id,
    name: workspaceMember.workspace.name,
    isPersonal: workspaceMember.workspace.isPersonal,
  })),
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});
