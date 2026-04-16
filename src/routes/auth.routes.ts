import { Router } from "express";

import { authController } from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  acceptInviteSchema,
  loginSchema,
  registerSchema,
} from "../validators/auth.validators";

const authRouter = Router();

authRouter.post("/register", validate({ body: registerSchema }), authController.register);
authRouter.post("/login", validate({ body: loginSchema }), authController.login);
authRouter.post(
  "/accept-invite",
  validate({ body: acceptInviteSchema }),
  authController.acceptInvite,
);
authRouter.get("/me", authenticate, authController.me);

export default authRouter;
