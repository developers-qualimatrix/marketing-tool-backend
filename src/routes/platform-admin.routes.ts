import { Router } from "express";

import { platformAdminController } from "../controllers/platform-admin.controller";
import {
  authenticate,
  authorizePlatformAdmin,
} from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  invitePlatformAccessSchema,
  platformAdminBusinessParamsSchema,
  platformAdminRoleMappingParamsSchema,
  updateBusinessOnboardingSchema,
  updatePlatformAccessSchema,
} from "../validators/platform-admin.validators";

const platformAdminRouter = Router();

platformAdminRouter.use(authenticate, authorizePlatformAdmin);

platformAdminRouter.get("/onboarding", platformAdminController.listOnboardingQueue);

platformAdminRouter.patch(
  "/businesses/:businessId/onboarding",
  validate({
    params: platformAdminBusinessParamsSchema,
    body: updateBusinessOnboardingSchema,
  }),
  platformAdminController.updateBusinessOnboarding,
);

platformAdminRouter.get("/access", platformAdminController.listAccessAssignments);

platformAdminRouter.post(
  "/access/invites",
  validate({
    body: invitePlatformAccessSchema,
  }),
  platformAdminController.inviteAccessAssignment,
);

platformAdminRouter.patch(
  "/access/:roleMappingId",
  validate({
    params: platformAdminRoleMappingParamsSchema,
    body: updatePlatformAccessSchema,
  }),
  platformAdminController.updateAccessAssignment,
);

export default platformAdminRouter;
