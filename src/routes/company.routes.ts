import { Router } from "express";

import { companyController } from "../controllers/company.controller";
import {
  authenticate,
  authorizeCompanyAccess,
} from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  companyParamsSchema,
  updateCompanySchema,
} from "../validators/company.validators";
import companyAccessRouter from "./company-access.routes";

const companyRouter = Router();

companyRouter.use("/:companyId/access", companyAccessRouter);

companyRouter.get(
  "/:companyId/businesses",
  authenticate,
  validate({ params: companyParamsSchema }),
  authorizeCompanyAccess({ permissions: ["company:read"] }),
  companyController.listBusinesses,
);

companyRouter.get(
  "/:companyId",
  authenticate,
  validate({ params: companyParamsSchema }),
  authorizeCompanyAccess({ permissions: ["company:read"] }),
  companyController.getById,
);

companyRouter.patch(
  "/:companyId",
  authenticate,
  validate({ params: companyParamsSchema, body: updateCompanySchema }),
  authorizeCompanyAccess({ permissions: ["company:update"] }),
  companyController.updateProfile,
);

export default companyRouter;
