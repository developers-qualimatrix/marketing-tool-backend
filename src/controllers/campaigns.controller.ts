import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { campaignService } from "../services/campaign.service";

export const campaignsController = {
  listCampaigns: asyncHandler(async (req: Request, res: Response) => {
    const result = await campaignService.listCampaigns(
      req.params.businessId,
      req.query,
    );

    res.status(200).json({
      data: result,
    });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const result = await campaignService.getById(
      req.params.businessId,
      req.params.campaignId,
    );

    res.status(200).json({
      data: result,
    });
  }),

  createCampaign: asyncHandler(async (req: Request, res: Response) => {
    const result = await campaignService.createCampaign(
      req.params.businessId,
      req.body,
    );

    res.status(201).json({
      data: result,
    });
  }),

  updateCampaign: asyncHandler(async (req: Request, res: Response) => {
    const result = await campaignService.updateCampaign(
      req.params.businessId,
      req.params.campaignId,
      req.body,
    );

    res.status(200).json({
      data: result,
    });
  }),
};
