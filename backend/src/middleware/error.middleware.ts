import logger from "@/config/logger.js";
import { NextFunction, Request, Response } from "express";
import { AppError, NotFoundError } from "../errors/app.error.js";
import jwt from "jsonwebtoken";

export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => next(new NotFoundError(`Route ${req.path} not found`));

export const GlobalErrorHandler = (
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.headersSent) return next(error);

  if (error instanceof jwt.TokenExpiredError)
    return res.status(401).json({ status: "fail", message: "Token expired" });

  if (error instanceof jwt.JsonWebTokenError)
    return res.status(401).json({ status: "fail", message: "Invalid token" });

  const isAppError = error instanceof AppError;
  const statusCode = isAppError ? error.statusCode : 500;
  const message = isAppError ? error.message : "Internal server error";
  const stack = isAppError ? error.stack : undefined;

  logger.error(
    { err: error, path: req.path, method: req.method },
    "Request failed",
  );

  res.status(statusCode).json({
    status: statusCode >= 500 ? "error" : "fail",
    message,
    ...(process.env.NODE_ENV !== "production" && { stack }),
  });
};
