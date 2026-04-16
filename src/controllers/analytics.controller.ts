import type { Request, Response } from "express";

import { asyncHandler } from "../common/async-handler";
import { analyticsService } from "../services/analytics.service";

export const analyticsController = {
  getCompanyOverview: asyncHandler(async (req: Request, res: Response) => {
    const result = await analyticsService.getCompanyOverview(req.params.companyId);

    res.status(200).json({
      data: result,
    });
  }),

  getPlatformOverview: asyncHandler(async (_req: Request, res: Response) => {
    const result = await analyticsService.getPlatformOverview();

    res.status(200).json({
      data: result,
    });
  }),

  getBusinessDashboard: asyncHandler(async (req: Request, res: Response) => {
    const result = await analyticsService.getBusinessDashboard(
      req.params.businessId,
    );

    res.status(200).json({
      data: result,
    });
  }),
};
