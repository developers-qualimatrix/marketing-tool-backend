import { Router } from "express";

import { leadsController } from "../controllers/leads.controller";
import {
  authenticate,
  authorizeBusinessAccess,
} from "../middlewares/auth.middleware";
import { csvUploadMiddleware } from "../middlewares/upload.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  csvLeadUploadParamsSchema,
  leadIdParamsSchema,
  leadListQuerySchema,
  leadRouteParamsSchema,
  updateLeadSchema,
} from "../validators/lead.validators";

const leadsRouter = Router();

leadsRouter.get(
  "/:businessId",
  authenticate,
  validate({
    params: leadRouteParamsSchema,
    query: leadListQuerySchema,
  }),
  authorizeBusinessAccess({ permissions: ["lead:view"] }),
  leadsController.listLeads,
);

leadsRouter.post(
  "/:businessId/csv",
  authenticate,
  validate({ params: csvLeadUploadParamsSchema }),
  authorizeBusinessAccess({ permissions: ["lead:import"] }),
  csvUploadMiddleware.single("file"),
  leadsController.uploadCsv,
);

leadsRouter.patch(
  "/:businessId/:leadId",
  authenticate,
  validate({
    params: leadIdParamsSchema,
    body: updateLeadSchema,
  }),
  authorizeBusinessAccess({ permissions: ["lead:update"] }),
  leadsController.updateLead,
);

export default leadsRouter;
