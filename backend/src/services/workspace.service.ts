import { prisma } from "@/config/db.js";
import { ForbiddenError } from "@/errors/app.error.js";
import { WorkspaceRole } from "@/generated/prisma/enums.js";

export const getWorkspaceService = async (
  userId: string,
  workspaceId: string,
) => {
  const workspaceInfo = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
    include: {
      workspace: {
        select: {
          id: true,
          name: true,
          description: true,
          isPersonal: true,
          createdAt: true,
          members: {
            select: {
              id: true,
              role: true,
              userId: true,
              createdAt: true,
              user: {
                select: {
                  firstname: true,
                  lastname: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!workspaceInfo) throw new ForbiddenError("No workspace access");
  return workspaceInfo.workspace;
};

export const createWorkspaceService = async (
  userId: string,
  name: string,
  description: string,
  isPersonal: boolean = false,
) => {
  const workspace = await prisma.$transaction(async (tx) => {
    const createdWorkspace = await tx.workSpace.create({
      data: {
        name,
        ownerId: userId,
        description,
        isPersonal,
      },
    });

    await tx.workspaceMember.create({
      data: {
        workspaceId: createdWorkspace.id,
        userId,
        role: WorkspaceRole.owner,
      },
    });

    return tx.workSpace.findUniqueOrThrow({
      where: { id: createdWorkspace.id },
      select: {
        id: true,
        name: true,
        members: {
          select: {
            id: true,
            role: true,
            userId: true,
            createdAt: true,
            user: {
              select: {
                firstname: true,
                lastname: true,
              },
            },
          },
        },
        description: true,
        isPersonal: true,
        createdAt: true,
      },
    });
  });
  return workspace;
};

export const updateWorkspaceService = async (
  userId: string,
  workspaceId: string,
  name: string,
  description: string,
) => {
  const workspace = await prisma.workSpace.update({
    where: {
      id: workspaceId,
      ownerId: userId,
    },
    data: {
      name,
      description,
    },
    select: {
      id: true,
      name: true,
      ownerId: true,
      description: true,
      isPersonal: true,
      createdAt: true,
    },
  });
  return workspace;
};

export const deleteWorkspaceService = async (
  userId: string,
  workspaceId: string,
) => {
  const workspace = await prisma.workSpace.delete({
    where: {
      id: workspaceId,
      ownerId: userId,
    },
    // select: {
    //   id: true,
    //   name: true,
    //   description: true,
    //   isPersonal: true,
    // },
  });
  return workspace;
};
