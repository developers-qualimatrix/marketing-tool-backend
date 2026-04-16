import { Router } from "express";

import { campaignsController } from "../controllers/campaigns.controller";
import {
  authenticate,
  authorizeBusinessAccess,
} from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  campaignBusinessParamsSchema,
  campaignListQuerySchema,
  campaignParamsSchema,
  createCampaignSchema,
  updateCampaignSchema,
} from "../validators/campaign.validators";

const campaignsRouter = Router();

campaignsRouter.get(
  "/:businessId",
  authenticate,
  validate({
    params: campaignBusinessParamsSchema,
    query: campaignListQuerySchema,
  }),
  authorizeBusinessAccess({ permissions: ["campaign:view"] }),
  campaignsController.listCampaigns,
);

campaignsRouter.post(
  "/:businessId",
  authenticate,
  validate({
    params: campaignBusinessParamsSchema,
    body: createCampaignSchema,
  }),
  authorizeBusinessAccess({ permissions: ["campaign:manage"] }),
  campaignsController.createCampaign,
);

campaignsRouter.get(
  "/:businessId/:campaignId",
  authenticate,
  validate({
    params: campaignParamsSchema,
  }),
  authorizeBusinessAccess({ permissions: ["campaign:view"] }),
  campaignsController.getById,
);

campaignsRouter.patch(
  "/:businessId/:campaignId",
  authenticate,
  validate({
    params: campaignParamsSchema,
    body: updateCampaignSchema,
  }),
  authorizeBusinessAccess({ permissions: ["campaign:manage"] }),
  campaignsController.updateCampaign,
);

export default campaignsRouter;
