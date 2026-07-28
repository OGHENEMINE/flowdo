import { AppError, UnauthorizedError } from "@/errors/app.error.js";
import jwt, { SignOptions, JwtPayload } from "jsonwebtoken";

interface RefreshTokenPayload extends JwtPayload {
  userId: string;
}

export const generateRefreshToken = (payload: { userId: string }): string => {
  const secret = process.env.JWT_REFRESH_SECRET;
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN;
  if (!secret) throw new AppError("JWT_REFRESH_SECRET is not defined");
  if (!expiresIn) throw new AppError("JWT_REFRESH_EXPIRES_IN is not defined");
  const options: SignOptions = {
    expiresIn: expiresIn as SignOptions["expiresIn"], // ✅ cast to correct type
  };
  return jwt.sign(payload, secret, options);
};

export const generateAccessToken = (payload: { userId: string }): string => {
  const secret = process.env.JWT_ACCESS_SECRET;
  const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN;
  if (!secret) throw new AppError("JWT_ACCESS_SECRET is not defined");
  if (!expiresIn) throw new AppError("JWT_ACCESS_EXPIRES_IN is not defined");
  const options: SignOptions = {
    expiresIn: expiresIn as SignOptions["expiresIn"], // ✅ cast to correct type
  };
  return jwt.sign(payload, secret, options);
};

export const decodeRefreshToken = (token: string): RefreshTokenPayload => {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new AppError();
  const decoded = jwt.verify(token, secret) as RefreshTokenPayload;
  if (!decoded.userId) throw new UnauthorizedError("Invalid token");
  return decoded;
};

export const decodeAccessToken = (token: string): RefreshTokenPayload => {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new AppError();
  const decoded = jwt.verify(token, secret) as RefreshTokenPayload;
  if (!decoded.userId) throw new UnauthorizedError("Invalid token");
  return decoded;
};
