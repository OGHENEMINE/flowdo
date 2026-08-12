import { UnauthorizedError } from "@/errors/app.error.js";
import { Request } from "express";

export const getAuthUser = (req: Pick<Request, "user">): { userId: string } => {
  if (!req.user) throw new UnauthorizedError("Unauthorized access");
  return { userId: req.user.id };
};
