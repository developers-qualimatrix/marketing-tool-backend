import { Router } from "express";

import { analyticsController } from "../controllers/analytics.controller";
import {
  authenticate,
  authorizeBusinessAccess,
  authorizeCompanyAccess,
  authorizePlatformAdmin,
} from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  analyticsBusinessParamsSchema,
  analyticsCompanyParamsSchema,
} from "../validators/analytics.validators";

const analyticsRouter = Router();

analyticsRouter.get(
  "/platform/overview",
  authenticate,
  authorizePlatformAdmin,
  analyticsController.getPlatformOverview,
);

analyticsRouter.get(
  "/company/:companyId/overview",
  authenticate,
  validate({
    params: analyticsCompanyParamsSchema,
  }),
  authorizeCompanyAccess({ permissions: ["analytics:view"] }),
  analyticsController.getCompanyOverview,
);

analyticsRouter.get(
  "/:businessId/dashboard",
  authenticate,
  validate({
    params: analyticsBusinessParamsSchema,
  }),
  authorizeBusinessAccess({ permissions: ["analytics:view"] }),
  analyticsController.getBusinessDashboard,
);

export default analyticsRouter;
