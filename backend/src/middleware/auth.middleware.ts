import { UnauthorizedError } from "@/errors/app.error.js";
import { decodeAccessToken } from "@/helpers/token.helper.js";
import { Request, Response, NextFunction } from "express";

export const AuthMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer"))
    throw new UnauthorizedError("Invalid token provided");
  const token = authHeader.split(" ")[1];
  if (!token) throw new UnauthorizedError("Invalid token provided");
  const decodedToken = decodeAccessToken(token);
  req.user = {
    id: decodedToken.userId,
  };
  next();
};
