import { getAuthUser } from "@/helpers/request.helper.js";
import {
  loginService,
  logoutService,
  refreshService,
  registerService,
  updateProfileService,
  verifyEmailService,
} from "@/services/index.js";
import { Response, Request } from "express";

export const registerController = async (req: Request, res: Response) => {
  const { firstname, lastname, email, password } = req.body;
  const user = await registerService(email, password, firstname, lastname);
  res.status(201).json({
    status: "success",
    message: "User registered successfully",
    data: user,
  });
};

export const verifyEmailController = async (req: Request, res: Response) => {
  const { token } = req.body;
  await verifyEmailService(token);
  res.status(200).json({
    status: "success",
    message: "Email verified successfully",
  });
};

export const loginController = async (req: Request, res: Response) => {
  const { email, password, rememberMe } = req.body;
  const { refreshToken, accessToken, user } = await loginService(
    email,
    password,
    rememberMe,
  );
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    ...(rememberMe && { maxAge: 7 * 24 * 60 * 60 * 1000 }),
  });
  res.status(200).json({
    status: "success",
    message: "User logged in successfully",
    data: {
      accessToken,
      user,
    },
  });
};

export const logoutController = async (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;
  await logoutService(refreshToken);
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  res
    .status(200)
    .json({ status: "success", message: "User logged out successfully" });
};

export const refreshController = async (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;
  const { newAccessToken, newRefreshToken, user } =
    await refreshService(refreshToken);
  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.status(200).json({
    status: "success",
    message: "User refreshed successfully",
    data: {
      accessToken: newAccessToken,
      user,
    },
  });
};

export const updateProfileController = async (req: Request, res: Response) => {
  const { firstname, lastname } = req.body;
  const { userId } = getAuthUser(req);
  const user = await updateProfileService(userId, firstname, lastname);
  res.status(200).json({
    status: "success",
    message: "User profile updated successfully",
    data: user,
  });
};
