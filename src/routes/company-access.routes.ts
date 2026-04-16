import { Router } from "express";

import { companyAccessController } from "../controllers/company-access.controller";
import {
  authenticate,
  authorizeCompanyAccess,
} from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  companyAccessParamsSchema,
  companyAccessRoleMappingParamsSchema,
  inviteCompanyAccessSchema,
  updateCompanyAccessSchema,
} from "../validators/company-access.validators";

const companyAccessRouter = Router({ mergeParams: true });

companyAccessRouter.get(
  "/",
  authenticate,
  validate({ params: companyAccessParamsSchema }),
  authorizeCompanyAccess({ permissions: ["company:update"] }),
  companyAccessController.listAssignments,
);

companyAccessRouter.post(
  "/invites",
  authenticate,
  validate({
    params: companyAccessParamsSchema,
    body: inviteCompanyAccessSchema,
  }),
  authorizeCompanyAccess({ permissions: ["company:update"] }),
  companyAccessController.inviteAssignments,
);

companyAccessRouter.patch(
  "/role-mappings/:roleMappingId",
  authenticate,
  validate({
    params: companyAccessRoleMappingParamsSchema,
    body: updateCompanyAccessSchema,
  }),
  authorizeCompanyAccess({ permissions: ["company:update"] }),
  companyAccessController.updateAssignment,
);

export default companyAccessRouter;
