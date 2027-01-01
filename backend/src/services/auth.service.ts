import { prisma } from "@/config/db.js";
import logger from "@/config/logger.js";
import {
  AppError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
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
  decodeEmailVerificationToken,
  hashToken,
  userProfileDTO,
} from "@/helpers/index.js";
import { sendVerificationEmail } from "@/services/email.service.js";

const MAX_ACTIVE_SESSIONS = 5;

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

  try {
    await sendVerificationEmail(user);
  } catch (error) {
    logger.error(
      { userId: user.id, error },
      "Failed to send verification email",
    );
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
  if (!user.emailVerified)
    throw new ForbiddenError("Email must be verified before logging in");
  const refreshToken = generateRefreshToken({ userId: user.id });
  const accessToken = generateAccessToken({ userId: user.id });

  // Expired rows are dead keys, so drop them before counting — otherwise they
  // would evict a live session to make room for the one we are about to mint.
  await prisma.refreshToken.deleteMany({
    where: { userId: user.id, expiresAt: { lt: new Date() } },
  });

  // Make room for this login. uuid(7) ids embed a timestamp in their leading
  // bits, so ascending id order is oldest-session-first.
  const activeSessions = await prisma.refreshToken.count({
    where: { userId: user.id },
  });
  if (activeSessions >= MAX_ACTIVE_SESSIONS) {
    const evictedSessions = await prisma.refreshToken.findMany({
      where: { userId: user.id },
      orderBy: { id: "asc" },
      take: activeSessions - MAX_ACTIVE_SESSIONS + 1,
      select: { id: true },
    });
    await prisma.refreshToken.deleteMany({
      where: { id: { in: evictedSessions.map((session) => session.id) } },
    });
  }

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

export const verifyEmailService = async (token: string) => {
  let decoded;
  try {
    decoded = decodeEmailVerificationToken(token);
  } catch {
    throw new UnauthorizedError("Invalid or expired verification token");
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
  });
  if (!user) throw new NotFoundError("User not found");
  if (user.emailVerified) return;

  const storedToken = await prisma.emailVerificationToken.findUnique({
    where: { userId: user.id },
  });
  if (!storedToken || storedToken.token !== hashToken(token))
    throw new UnauthorizedError("Invalid or expired verification token");

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true },
    }),
    prisma.emailVerificationToken.delete({ where: { userId: user.id } }),
  ]);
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
