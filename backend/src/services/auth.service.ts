import { prisma } from "@/config/db.js";
import {
  AppError,
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from "@/errors/app.error.js";
import { WorkspaceRole } from "@/generated/prisma/enums.js";
import {
  compareHash,
  hashString,
  generateRefreshToken,
  generateAccessToken,
  registerUserDTO,
  loginUserDTO,
  decodeRefreshToken,
  hashToken,
  userProfileDTO,
} from "@/helpers/index.js";

export const registerService = async (
  email: string,
  password: string,
  firstname: string,
  lastname: string,
) => {
  const emailExists = await prisma.user.findUnique({ where: { email: email } });
  if (emailExists) throw new ConflictError("Email address already exists");
  const hashedPassword = await hashString(password);
  const user = await prisma.$transaction(async (tx) => {
    const registeredUser = await tx.user.create({
      data: {
        email,
        password: hashedPassword,
        firstname,
        lastname,
      },
    });

    const workSpace = await tx.workSpace.create({
      data: {
        name: "Personal",
        isPersonal: true,
        ownerId: registeredUser.id,
      },
    });

    await tx.workspaceMember.create({
      data: {
        workspaceId: workSpace.id,
        userId: registeredUser.id,
        role: WorkspaceRole.owner,
      },
    });

    return registeredUser;
  });
  if (!user) {
    throw new AppError("User registration failed. Try again");
  }
  return registerUserDTO(user);
};

export const loginService = async (
  email: string,
  password: string,
  rememberMe: boolean,
) => {
  const user = await prisma.user.findUnique({
    where: { email: email },
    include: {
      workspaceMembers: {
        include: {
          workspace: true,
        },
      },
    },
  });
  if (!user) throw new BadRequestError("Invalid user credentials");
  const isPasswordValid = await compareHash(password, user.password);
  if (!isPasswordValid) throw new BadRequestError("Invalid user credentials");
  const refreshToken = generateRefreshToken({ userId: user.id });
  const accessToken = generateAccessToken({ userId: user.id });
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: hashToken(refreshToken),
      rememberMe,
      expiresAt: rememberMe
        ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        : new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });
  return {
    refreshToken,
    accessToken,
    user: loginUserDTO(user),
  };
};

export const refreshService = async (refreshToken: string) => {
  if (!refreshToken) throw new UnauthorizedError("No refresh token found");
  const decodedToken = decodeRefreshToken(refreshToken);
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: hashToken(refreshToken) },
    include: {
      user: {
        include: {
          workspaceMembers: {
            include: {
              workspace: true,
            },
          },
        },
      },
    },
  });
  if (!storedToken || storedToken.userId !== decodedToken.userId)
    throw new UnauthorizedError("Invalid refresh token");
  if (storedToken.expiresAt < new Date()) {
    await prisma.refreshToken.delete({ where: { id: storedToken.id } });
    throw new UnauthorizedError("Refresh token expired");
  }
  const newRefreshToken = generateRefreshToken({ userId: storedToken.userId });
  const newAccessToken = generateAccessToken({ userId: storedToken.userId });
  await prisma.refreshToken.update({
    where: { id: storedToken.id },
    data: { token: hashToken(newRefreshToken) },
  });
  return {
    newRefreshToken,
    newAccessToken,
    user: loginUserDTO(storedToken.user),
  };
};

export const logoutService = async (refreshToken: string) => {
  if (!refreshToken) throw new UnauthorizedError("No refresh token found");
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: hashToken(refreshToken) },
  });
  if (!storedToken) throw new UnauthorizedError("Invalid refresh token");
  await prisma.refreshToken.deleteMany({
    where: {
      userId: storedToken.userId,
      OR: [{ id: storedToken.id }, { expiresAt: { lt: new Date() } }],
    },
  });
};

export const updateProfileService = async (
  userId: string,
  firstname: string,
  lastname: string,
) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      firstname,
      lastname,
    },
    include: {
      workspaceMembers: {
        include: {
          workspace: true,
        },
      },
    },
  });
  if (!user) throw new NotFoundError("User not found");
  return userProfileDTO(user);
};
