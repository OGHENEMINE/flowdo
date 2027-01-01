import {
  loginController,
  logoutController,
  refreshController,
  registerController,
  updateProfileController,
  verifyEmailController,
} from "@/controllers/auth.controller.js";
import { AuthMiddleware } from "@/middleware/auth.middleware.js";
import { validateRequest } from "@/middleware/validation.middleware.js";
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
  verifyEmailSchema,
} from "@/validators/auth.validator.js";
import { Router } from "express";
const authRouter = Router();

authRouter.post(
  "/register",
  validateRequest({ body: registerSchema }),
  registerController,
);

authRouter.post(
  "/verify-email",
  validateRequest({ body: verifyEmailSchema }),
  verifyEmailController,
);

authRouter.post(
  "/login",
  validateRequest({ body: loginSchema }),
  loginController,
);

authRouter.post("/refresh", refreshController);
authRouter.post("/logout", AuthMiddleware, logoutController);
authRouter.put(
  "/me",
  AuthMiddleware,
  validateRequest({ body: updateProfileSchema }),
  updateProfileController,
);

export default authRouter;
