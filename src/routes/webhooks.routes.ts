import { Router } from "express";

import { webhooksController } from "../controllers/webhooks.controller";
import { validate } from "../middlewares/validate.middleware";
import {
  leadCapturePayloadSchema,
  leadRouteParamsSchema,
} from "../validators/lead.validators";

const webhooksRouter = Router();

webhooksRouter.post(
  "/leads/:businessId",
  validate({
    params: leadRouteParamsSchema,
    body: leadCapturePayloadSchema,
  }),
  webhooksController.enqueueLeadWebhook,
);

export default webhooksRouter;
