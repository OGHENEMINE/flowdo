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

export const projectDTO = (project: projectWithMemberCount) => ({
  id: project.id,
  name: project.name,
  description: project.description,
  status: project.status,
  dueDate: project.dueDate,
  timeSpent: project.timeSpent,
  members: project._count.members,
  workspaceId: project.workspaceId,
  createdAt: project.createdAt,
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
