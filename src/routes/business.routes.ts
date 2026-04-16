import { Router } from "express";

import { businessController } from "../controllers/business.controller";
import {
  authenticate,
  authorizeBusinessAccess,
} from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  businessParamsSchema,
  updateBusinessSchema,
} from "../validators/business.validators";
import teamRouter from "./team.routes";

const businessRouter = Router();

businessRouter.use("/:businessId/team", authenticate, teamRouter);

businessRouter.get(
  "/:businessId",
  authenticate,
  validate({ params: businessParamsSchema }),
  authorizeBusinessAccess({ permissions: ["business:read"] }),
  businessController.getById,
);

businessRouter.patch(
  "/:businessId",
  authenticate,
  validate({ params: businessParamsSchema, body: updateBusinessSchema }),
  authorizeBusinessAccess({ permissions: ["business:update"] }),
  businessController.updateProfile,
);

export default businessRouter;
